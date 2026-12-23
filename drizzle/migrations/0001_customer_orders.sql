CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE DEFAULT (
    'GJ-' || upper(substr(replace(gen_random_uuid()::TEXT, '-', ''), 1, 12))
  ),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  customer_name TEXT NOT NULL CHECK (length(btrim(customer_name)) BETWEEN 2 AND 80),
  customer_email TEXT NOT NULL CHECK (customer_email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  customer_phone TEXT NOT NULL,
  address_line1 TEXT NOT NULL CHECK (length(btrim(address_line1)) BETWEEN 5 AND 200),
  address_line2 TEXT NOT NULL DEFAULT '' CHECK (length(address_line2) <= 200),
  city TEXT NOT NULL CHECK (length(btrim(city)) BETWEEN 2 AND 80),
  state TEXT NOT NULL CHECK (length(btrim(state)) BETWEEN 2 AND 80),
  postal_code TEXT NOT NULL CHECK (postal_code ~ '^[1-9][0-9]{5}$'),
  delivery_notes TEXT NOT NULL DEFAULT '' CHECK (length(delivery_notes) <= 500),
  mrp_total BIGINT NOT NULL CHECK (mrp_total >= 0),
  savings_total BIGINT NOT NULL CHECK (savings_total >= 0),
  subtotal BIGINT NOT NULL CHECK (subtotal >= 0),
  status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (status IN ('pending_review', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  payment_status TEXT NOT NULL DEFAULT 'not_configured'
    CHECK (payment_status IN ('not_configured', 'pending', 'paid', 'failed', 'refunded')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (mrp_total - subtotal = savings_total)
);

CREATE TABLE public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  sku_snapshot TEXT NOT NULL,
  product_name_snapshot TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price BIGINT NOT NULL CHECK (unit_price >= 0),
  mrp BIGINT NOT NULL CHECK (mrp >= unit_price)
);

CREATE INDEX idx_orders_user_created ON public.orders(user_id, created_at DESC);
CREATE INDEX idx_orders_created ON public.orders(created_at DESC);
CREATE INDEX idx_order_items_order ON public.order_items(order_id);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.orders, public.order_items TO authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.orders, public.order_items FROM anon, authenticated;

CREATE POLICY "Customers and admins can read orders"
  ON public.orders FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id
    OR public.has_role(auth.uid(), 'admin')
  );

CREATE POLICY "Customers and admins can read order items"
  ON public.order_items FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.orders
      WHERE orders.id = order_items.order_id
        AND (
          orders.user_id = auth.uid()
          OR public.has_role(auth.uid(), 'admin')
        )
    )
  );

CREATE OR REPLACE FUNCTION public.place_customer_order(
  _items JSONB,
  _customer_name TEXT,
  _customer_email TEXT,
  _customer_phone TEXT,
  _address_line1 TEXT,
  _address_line2 TEXT,
  _city TEXT,
  _state TEXT,
  _postal_code TEXT,
  _delivery_notes TEXT
)
RETURNS TABLE (
  order_id UUID,
  order_number TEXT,
  mrp_total BIGINT,
  savings_total BIGINT,
  subtotal BIGINT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_customer_name TEXT := btrim(_customer_name);
  v_customer_email TEXT := lower(btrim(_customer_email));
  v_customer_phone TEXT := btrim(_customer_phone);
  v_address_line1 TEXT := btrim(_address_line1);
  v_address_line2 TEXT := btrim(coalesce(_address_line2, ''));
  v_city TEXT := btrim(_city);
  v_state TEXT := btrim(_state);
  v_postal_code TEXT := btrim(_postal_code);
  v_delivery_notes TEXT := btrim(coalesce(_delivery_notes, ''));
  v_item JSONB;
  v_product_id UUID;
  v_quantity INTEGER;
  v_product public.products%ROWTYPE;
  v_seen UUID[] := ARRAY[]::UUID[];
  v_order_id UUID;
  v_order_number TEXT;
  v_mrp_total BIGINT := 0;
  v_subtotal BIGINT := 0;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Sign in before placing an order.';
  END IF;

  IF _items IS NULL OR jsonb_typeof(_items) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Your cart must contain between 1 and 30 products.';
  END IF;
  IF jsonb_array_length(_items) < 1 OR jsonb_array_length(_items) > 30 THEN
    RAISE EXCEPTION 'Your cart must contain between 1 and 30 products.';
  END IF;
  IF length(v_customer_name) NOT BETWEEN 2 AND 80 THEN
    RAISE EXCEPTION 'Enter a name between 2 and 80 characters.';
  END IF;
  IF v_customer_email !~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' THEN
    RAISE EXCEPTION 'Enter a valid email address.';
  END IF;
  IF length(regexp_replace(v_customer_phone, '[^0-9]', '', 'g')) NOT IN (10, 12)
    OR (
      length(regexp_replace(v_customer_phone, '[^0-9]', '', 'g')) = 10
      AND left(regexp_replace(v_customer_phone, '[^0-9]', '', 'g'), 1) NOT BETWEEN '6' AND '9'
    )
    OR (
      length(regexp_replace(v_customer_phone, '[^0-9]', '', 'g')) = 12
      AND (
        left(regexp_replace(v_customer_phone, '[^0-9]', '', 'g'), 2) <> '91'
        OR substring(regexp_replace(v_customer_phone, '[^0-9]', '', 'g') FROM 3 FOR 1) NOT BETWEEN '6' AND '9'
      )
    ) THEN
    RAISE EXCEPTION 'Enter a valid Indian mobile number.';
  END IF;
  IF length(v_address_line1) NOT BETWEEN 5 AND 200
    OR length(v_address_line2) > 200
    OR length(v_city) NOT BETWEEN 2 AND 80
    OR length(v_state) NOT BETWEEN 2 AND 80
    OR v_postal_code !~ '^[1-9][0-9]{5}$'
    OR length(v_delivery_notes) > 500 THEN
    RAISE EXCEPTION 'Check your delivery address and try again.';
  END IF;

  FOR v_item IN
    SELECT value
    FROM jsonb_array_elements(_items) AS requested(value)
    ORDER BY value ->> 'product_id'
  LOOP
    IF jsonb_typeof(v_item -> 'product_id') IS DISTINCT FROM 'string'
      OR jsonb_typeof(v_item -> 'quantity') IS DISTINCT FROM 'number' THEN
      RAISE EXCEPTION 'A cart item is invalid.';
    END IF;

    BEGIN
      v_product_id := (v_item ->> 'product_id')::UUID;
      v_quantity := (v_item ->> 'quantity')::INTEGER;
    EXCEPTION
      WHEN invalid_text_representation OR numeric_value_out_of_range THEN
        RAISE EXCEPTION 'A cart item is invalid.';
    END;

    IF v_quantity < 1 OR v_product_id = ANY(v_seen) THEN
      RAISE EXCEPTION 'Cart quantities must be positive and products must be unique.';
    END IF;
    v_seen := array_append(v_seen, v_product_id);

    SELECT *
    INTO v_product
    FROM public.products
    WHERE id = v_product_id
    FOR SHARE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'A product in your cart is no longer available.';
    END IF;
    IF NOT v_product.is_active OR v_product.is_sample THEN
      RAISE EXCEPTION 'A product in your cart is not available for ordering.';
    END IF;
    IF v_product.stock_quantity < v_quantity THEN
      RAISE EXCEPTION 'There is not enough stock for %.', v_product.name;
    END IF;

    v_mrp_total := v_mrp_total + (v_product.mrp::BIGINT * v_quantity);
    v_subtotal := v_subtotal + (v_product.selling_price::BIGINT * v_quantity);
  END LOOP;

  INSERT INTO public.orders (
    user_id,
    customer_name,
    customer_email,
    customer_phone,
    address_line1,
    address_line2,
    city,
    state,
    postal_code,
    delivery_notes,
    mrp_total,
    savings_total,
    subtotal,
    status,
    payment_status
  )
  VALUES (
    v_user_id,
    v_customer_name,
    v_customer_email,
    regexp_replace(v_customer_phone, '[^0-9]', '', 'g'),
    v_address_line1,
    v_address_line2,
    v_city,
    v_state,
    v_postal_code,
    v_delivery_notes,
    v_mrp_total,
    v_mrp_total - v_subtotal,
    v_subtotal,
    'pending_review',
    'not_configured'
  )
  RETURNING id, orders.order_number INTO v_order_id, v_order_number;

  FOR v_item IN
    SELECT value
    FROM jsonb_array_elements(_items) AS requested(value)
    ORDER BY value ->> 'product_id'
  LOOP
    v_product_id := (v_item ->> 'product_id')::UUID;
    v_quantity := (v_item ->> 'quantity')::INTEGER;

    SELECT *
    INTO v_product
    FROM public.products
    WHERE id = v_product_id;

    INSERT INTO public.order_items (
      order_id,
      product_id,
      sku_snapshot,
      product_name_snapshot,
      quantity,
      unit_price,
      mrp
    )
    VALUES (
      v_order_id,
      v_product.id,
      v_product.sku,
      v_product.name,
      v_quantity,
      v_product.selling_price,
      v_product.mrp
    );
  END LOOP;

  RETURN QUERY
  SELECT v_order_id, v_order_number, v_mrp_total, v_mrp_total - v_subtotal, v_subtotal;
END;
$$;

REVOKE ALL ON FUNCTION public.place_customer_order(
  JSONB, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT
) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.place_customer_order(
  JSONB, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT
) TO authenticated;
