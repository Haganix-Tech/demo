export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      orders: {
        Row: {
          payment_method: string
          address_line1: string;
          address_line2: string;
          city: string;
          created_at: string;
          customer_email: string;
          customer_name: string;
          customer_phone: string;
          delivery_notes: string;
          id: string;
          mrp_total: number;
          order_number: string;
          payment_status: "not_configured" | "pending" | "paid" | "failed" | "refunded";
          postal_code: string;
          savings_total: number;
          state: string;
          status:
            "pending_review" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
          subtotal: number;
          user_id: string;
        };
        Insert: {
          address_line1: string;
          address_line2?: string;
          city: string;
          created_at?: string;
          customer_email: string;
          customer_name: string;
          customer_phone: string;
          delivery_notes?: string;
          id?: string;
          mrp_total: number;
          order_number?: string;
          payment_status?: "not_configured" | "pending" | "paid" | "failed" | "refunded";
          postal_code: string;
          savings_total: number;
          state: string;
          status?:
            "pending_review" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
          subtotal: number;
          user_id: string;
        };
        Update: {
          address_line1?: string;
          address_line2?: string;
          city?: string;
          created_at?: string;
          customer_email?: string;
          customer_name?: string;
          customer_phone?: string;
          delivery_notes?: string;
          id?: string;
          mrp_total?: number;
          order_number?: string;
          payment_status?: "not_configured" | "pending" | "paid" | "failed" | "refunded";
          postal_code?: string;
          savings_total?: number;
          state?: string;
          status?:
            "pending_review" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
          subtotal?: number;
          user_id?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          mrp: number;
          order_id: string;
          product_id: string | null;
          product_name_snapshot: string;
          quantity: number;
          sku_snapshot: string;
          unit_price: number;
        };
        Insert: {
          id?: string;
          mrp: number;
          order_id: string;
          product_id?: string | null;
          product_name_snapshot: string;
          quantity: number;
          sku_snapshot: string;
          unit_price: number;
        };
        Update: {
          id?: string;
          mrp?: number;
          order_id?: string;
          product_id?: string | null;
          product_name_snapshot?: string;
          quantity?: number;
          sku_snapshot?: string;
          unit_price?: number;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      banners: {
        Row: {
          created_at: string;
          cta_href: string;
          cta_label: string;
          display_order: number;
          id: string;
          image_url: string;
          is_active: boolean;
          placement: string;
          subtitle: string;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          cta_href?: string;
          cta_label?: string;
          display_order?: number;
          id?: string;
          image_url: string;
          is_active?: boolean;
          placement?: string;
          subtitle?: string;
          title: string;
        };
        Update: {
          created_at?: string;
          cta_href?: string;
          cta_label?: string;
          display_order?: number;
          id?: string;
          image_url?: string;
          is_active?: boolean;
          placement?: string;
          subtitle?: string;
          title?: string;
        };
        Relationships: [];
      };
      brands: {
        Row: {
          category_id: string | null;
          created_at: string;
          description: string;
          display_order: number;
          id: string;
          is_active: boolean;
          name: string;
          slug: string;
        };
        ComputedFields: never;
        Insert: {
          category_id?: string | null;
          created_at?: string;
          description?: string;
          display_order?: number;
          id?: string;
          is_active?: boolean;
          name: string;
          slug: string;
        };
        Update: {
          category_id?: string | null;
          created_at?: string;
          description?: string;
          display_order?: number;
          id?: string;
          is_active?: boolean;
          name?: string;
          slug?: string;
        };
        Relationships: [
          {
            foreignKeyName: "brands_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      categories: {
        Row: {
          created_at: string;
          description: string;
          display_order: number;
          id: string;
          image_url: string;
          is_active: boolean;
          name: string;
          slug: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description?: string;
          display_order?: number;
          id?: string;
          image_url?: string;
          is_active?: boolean;
          name: string;
          slug: string;
        };
        Update: {
          created_at?: string;
          description?: string;
          display_order?: number;
          id?: string;
          image_url?: string;
          is_active?: boolean;
          name?: string;
          slug?: string;
        };
        Relationships: [];
      };
      legal_entities: {
        Row: {
          created_at: string;
          gstin: string | null;
          id: string;
          is_active: boolean;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          gstin?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
        };
        Update: {
          created_at?: string;
          gstin?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
        };
        Relationships: [];
      };
      product_images: {
        Row: {
          alt_text: string;
          created_at: string;
          display_order: number;
          id: string;
          image_url: string;
          product_id: string;
        };
        ComputedFields: never;
        Insert: {
          alt_text?: string;
          created_at?: string;
          display_order?: number;
          id?: string;
          image_url: string;
          product_id: string;
        };
        Update: {
          alt_text?: string;
          created_at?: string;
          display_order?: number;
          id?: string;
          image_url?: string;
          product_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          brand_id: string;
          category_id: string;
          created_at: string;
          description: string;
          entity_id: string;
          id: string;
          is_active: boolean;
          is_bestseller: boolean;
          is_featured: boolean;
          is_new_arrival: boolean;
          is_sample: boolean;
          is_trending: boolean;
          mrp: number;
          name: string;
          selling_price: number;
          sku: string;
          slug: string;
          specifications: NonNullable<Json>;
          stock_quantity: number;
          warranty_info: string;
        };
        ComputedFields: never;
        Insert: {
          brand_id: string;
          category_id: string;
          created_at?: string;
          description?: string;
          entity_id: string;
          id?: string;
          is_active?: boolean;
          is_bestseller?: boolean;
          is_featured?: boolean;
          is_new_arrival?: boolean;
          is_sample?: boolean;
          is_trending?: boolean;
          mrp: number;
          name: string;
          selling_price: number;
          sku: string;
          slug: string;
          specifications?: NonNullable<Json>;
          stock_quantity?: number;
          warranty_info?: string;
        };
        Update: {
          brand_id?: string;
          category_id?: string;
          created_at?: string;
          description?: string;
          entity_id?: string;
          id?: string;
          is_active?: boolean;
          is_bestseller?: boolean;
          is_featured?: boolean;
          is_new_arrival?: boolean;
          is_sample?: boolean;
          is_trending?: boolean;
          mrp?: number;
          name?: string;
          selling_price?: number;
          sku?: string;
          slug?: string;
          specifications?: NonNullable<Json>;
          stock_quantity?: number;
          warranty_info?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey";
            columns: ["brand_id"];
            isOneToOne: false;
            referencedRelation: "brands";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "products_entity_id_fkey";
            columns: ["entity_id"];
            isOneToOne: false;
            referencedRelation: "legal_entities";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          full_name: string;
          id: string;
          phone: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          full_name?: string;
          id: string;
          phone?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          full_name?: string;
          id?: string;
          phone?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          created_at: string;
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
      place_customer_order: {
        Args: {
          _address_line1: string;
          _address_line2: string;
          _city: string;
          _customer_email: string;
          _customer_name: string;
          _customer_phone: string;
          _delivery_notes: string;
          _items: Json;
          _postal_code: string;
          _state: string;
        };
        Returns: {
          order_id: string;
          order_number: string;
          mrp_total: number;
          savings_total: number;
          subtotal: number;
        }[];
      };
    };
    Enums: {
      app_role: "admin" | "delivery_staff" | "customer" | "owner";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "delivery_staff", "customer", "owner"],
    },
  },
} as const;
