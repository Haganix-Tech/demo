-- Run once in the Supabase SQL editor, after the files in drizzle/migrations. Safe to re-run.
begin;

alter table public.orders add column if not exists payment_method text not null default 'cod'
  check (payment_method in ('cod','online'));

create or replace function public.place_demo_order(
  _items jsonb, _customer_name text, _customer_email text, _customer_phone text,
  _address_line1 text, _address_line2 text, _city text, _state text,
  _postal_code text, _delivery_notes text, _payment_method text, _payment_success boolean
) returns table (order_id uuid, order_number text, mrp_total bigint, savings_total bigint, subtotal bigint)
language plpgsql security definer set search_path = public, pg_temp as $$
declare r record;
begin
  if _payment_method is null or _payment_method not in ('cod','online') then
    raise exception 'Choose a payment method.';
  end if;
  select * into r from public.place_customer_order(_items, _customer_name, _customer_email,
    _customer_phone, _address_line1, _address_line2, _city, _state, _postal_code, _delivery_notes);
  update public.orders o set
    payment_method = _payment_method,
    payment_status = case when _payment_method = 'cod' then 'pending'
                          when _payment_success then 'paid' else 'failed' end,
    status = case when _payment_method = 'online' and not coalesce(_payment_success, false)
                  then 'cancelled' else o.status end
  where o.id = r.order_id;
  return query select r.order_id, r.order_number, r.mrp_total, r.savings_total, r.subtotal;
end $$;

create or replace function public.admin_set_order_status(_order_id uuid, _status text)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin') then
    raise exception 'Administrator approval is required.';
  end if;
  if _status is null or _status not in ('pending_review','confirmed','shipped','delivered','cancelled') then
    raise exception 'Invalid status.';
  end if;
  update public.orders set status = _status,
    payment_status = case when _status = 'delivered' and payment_method = 'cod'
                          then 'paid' else payment_status end
  where id = _order_id;
end $$;

revoke all on function public.place_demo_order(jsonb,text,text,text,text,text,text,text,text,text,text,boolean) from public, anon;
grant execute on function public.place_demo_order(jsonb,text,text,text,text,text,text,text,text,text,text,boolean) to authenticated;
revoke all on function public.admin_set_order_status(uuid,text) from public, anon;
grant execute on function public.admin_set_order_status(uuid,text) to authenticated;
revoke execute on function public.place_customer_order(jsonb,text,text,text,text,text,text,text,text,text) from authenticated;

-- Demo only: seeded sample products cannot be ordered until unflagged.
update public.products set is_sample = false where is_sample;

-- First create admin@gajanana.demo / admin123 in Authentication > Users (auto confirm).
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where email = 'admin@gajanana.demo'
on conflict do nothing;

commit;
