export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AppRole = "owner" | "admin" | "manager" | "staff" | "customer";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready_for_pickup"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";
export type PaymentStatus =
  | "pending"
  | "authorized"
  | "paid"
  | "failed"
  | "refunded"
  | "cancelled";
export type PaymentMethod =
  | "pix"
  | "credit_card"
  | "debit_card"
  | "cash"
  | "voucher"
  | "wallet";
export type CouponDiscountType = "percentage" | "fixed" | "delivery_free";
export type OrderChannel = "web" | "admin" | "whatsapp" | "instagram" | "marketplace" | "pos";

type Timestamp = string;
type UUID = string;

export interface Database {
  public: {
    Tables: {
      stores: {
        Row: {
          id: UUID;
          slug: string;
          name: string;
          legal_name: string | null;
          contact_email: string | null;
          contact_phone: string | null;
          timezone: string;
          currency_code: string;
          bootstrap_admin_email: string | null;
          is_active: boolean;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          slug: string;
          name: string;
          legal_name?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          timezone?: string;
          currency_code?: string;
          bootstrap_admin_email?: string | null;
          is_active?: boolean;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["stores"]["Insert"]>;
        Relationships: [];
      };
      profiles: {
        Row: {
          id: UUID;
          store_id: UUID | null;
          role: AppRole;
          full_name: string | null;
          email: string | null;
          avatar_url: string | null;
          phone: string | null;
          is_active: boolean;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id: UUID;
          store_id?: UUID | null;
          role?: AppRole;
          full_name?: string | null;
          email?: string | null;
          avatar_url?: string | null;
          phone?: string | null;
          is_active?: boolean;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      categories: {
        Row: {
          id: UUID;
          store_id: UUID;
          slug: string;
          name: string;
          description: string | null;
          display_order: number;
          is_active: boolean;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          store_id: UUID;
          slug: string;
          name: string;
          description?: string | null;
          display_order?: number;
          is_active?: boolean;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["categories"]["Insert"]>;
        Relationships: [];
      };
      products: {
        Row: {
          id: UUID;
          store_id: UUID;
          category_id: UUID | null;
          slug: string;
          name: string;
          short_description: string | null;
          description: string | null;
          image_url: string | null;
          base_price: number;
          prep_time_minutes: number | null;
          display_order: number;
          is_featured: boolean;
          is_active: boolean;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          store_id: UUID;
          category_id?: UUID | null;
          slug: string;
          name: string;
          short_description?: string | null;
          description?: string | null;
          image_url?: string | null;
          base_price: number;
          prep_time_minutes?: number | null;
          display_order?: number;
          is_featured?: boolean;
          is_active?: boolean;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["products"]["Insert"]>;
        Relationships: [];
      };
      product_addons: {
        Row: {
          id: UUID;
          store_id: UUID;
          product_id: UUID;
          name: string;
          description: string | null;
          price: number;
          is_required: boolean;
          max_quantity: number;
          display_order: number;
          is_active: boolean;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          store_id: UUID;
          product_id: UUID;
          name: string;
          description?: string | null;
          price?: number;
          is_required?: boolean;
          max_quantity?: number;
          display_order?: number;
          is_active?: boolean;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["product_addons"]["Insert"]>;
        Relationships: [];
      };
      customers: {
        Row: {
          id: UUID;
          store_id: UUID;
          full_name: string;
          email: string | null;
          phone: string | null;
          document: string | null;
          notes: string | null;
          is_active: boolean;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          store_id: UUID;
          full_name: string;
          email?: string | null;
          phone?: string | null;
          document?: string | null;
          notes?: string | null;
          is_active?: boolean;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["customers"]["Insert"]>;
        Relationships: [];
      };
      addresses: {
        Row: {
          id: UUID;
          store_id: UUID;
          customer_id: UUID;
          label: string | null;
          recipient_name: string | null;
          phone: string | null;
          street: string;
          number: string | null;
          complement: string | null;
          neighborhood: string | null;
          city: string;
          state: string;
          postal_code: string;
          latitude: number | null;
          longitude: number | null;
          is_default: boolean;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          store_id: UUID;
          customer_id: UUID;
          label?: string | null;
          recipient_name?: string | null;
          phone?: string | null;
          street: string;
          number?: string | null;
          complement?: string | null;
          neighborhood?: string | null;
          city: string;
          state: string;
          postal_code: string;
          latitude?: number | null;
          longitude?: number | null;
          is_default?: boolean;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["addresses"]["Insert"]>;
        Relationships: [];
      };
      orders: {
        Row: {
          id: UUID;
          store_id: UUID;
          customer_id: UUID | null;
          address_id: UUID | null;
          coupon_id: UUID | null;
          code: string;
          channel: OrderChannel;
          status: OrderStatus;
          notes: string | null;
          subtotal_amount: number;
          discount_amount: number;
          delivery_fee_amount: number;
          total_amount: number;
          placed_at: Timestamp;
          confirmed_at: Timestamp | null;
          fulfilled_at: Timestamp | null;
          cancelled_at: Timestamp | null;
          printed_at: Timestamp | null;
          last_printed_at: Timestamp | null;
          reprint_count: number;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          store_id: UUID;
          customer_id?: UUID | null;
          address_id?: UUID | null;
          coupon_id?: UUID | null;
          code: string;
          channel?: OrderChannel;
          status?: OrderStatus;
          notes?: string | null;
          subtotal_amount?: number;
          discount_amount?: number;
          delivery_fee_amount?: number;
          total_amount?: number;
          placed_at?: Timestamp;
          confirmed_at?: Timestamp | null;
          fulfilled_at?: Timestamp | null;
          cancelled_at?: Timestamp | null;
          printed_at?: Timestamp | null;
          last_printed_at?: Timestamp | null;
          reprint_count?: number;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["orders"]["Insert"]>;
        Relationships: [];
      };
      order_print_logs: {
        Row: {
          id: UUID;
          store_id: UUID;
          order_id: UUID;
          source: string;
          status: string;
          printer_name: string | null;
          printer_id: string | null;
          bridge_id: string | null;
          message: string | null;
          metadata: Json;
          printed_at: Timestamp | null;
          created_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          store_id: UUID;
          order_id: UUID;
          source: string;
          status: string;
          printer_name?: string | null;
          printer_id?: string | null;
          bridge_id?: string | null;
          message?: string | null;
          metadata?: Json;
          printed_at?: Timestamp | null;
          created_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["order_print_logs"]["Insert"]>;
        Relationships: [];
      };
      print_bridges: {
        Row: {
          id: UUID;
          store_id: UUID;
          bridge_id: string;
          reported_status: string;
          printer_name: string | null;
          auto_print_enabled: boolean;
          app_version: string | null;
          machine_name: string | null;
          last_error: string | null;
          connection_message: string | null;
          last_seen_at: Timestamp;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          store_id: UUID;
          bridge_id: string;
          reported_status?: string;
          printer_name?: string | null;
          auto_print_enabled?: boolean;
          app_version?: string | null;
          machine_name?: string | null;
          last_error?: string | null;
          connection_message?: string | null;
          last_seen_at?: Timestamp;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["print_bridges"]["Insert"]>;
        Relationships: [];
      };
      order_items: {
        Row: {
          id: UUID;
          store_id: UUID;
          order_id: UUID;
          product_id: UUID | null;
          product_name: string;
          quantity: number;
          unit_price: number;
          total_price: number;
          notes: string | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          store_id: UUID;
          order_id: UUID;
          product_id?: UUID | null;
          product_name: string;
          quantity?: number;
          unit_price?: number;
          total_price?: number;
          notes?: string | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["order_items"]["Insert"]>;
        Relationships: [];
      };
      order_status_history: {
        Row: {
          id: UUID;
          store_id: UUID;
          order_id: UUID;
          status: OrderStatus;
          note: string | null;
          changed_by_profile_id: UUID | null;
          created_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          store_id: UUID;
          order_id: UUID;
          status: OrderStatus;
          note?: string | null;
          changed_by_profile_id?: UUID | null;
          created_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["order_status_history"]["Insert"]>;
        Relationships: [];
      };
      store_settings: {
          Row: {
            id: UUID;
            store_id: UUID;
            minimum_order_amount: number;
            estimated_prep_time_minutes: number;
            base_delivery_fee: number;
            delivery_radius_km: number;
            supports_pickup: boolean;
            supports_delivery: boolean;
            currency_code: string;
            whatsapp_number: string | null;
            checkout_note: string | null;
            business_hours: string | null;
            display_name: string | null;
            message_signature: string | null;
            default_support_message: string | null;
            default_delivery_message: string | null;
            institutional_message: string | null;
            is_open: boolean;
            logo_url: string | null;
            favicon_url: string | null;
            created_at: Timestamp;
            updated_at: Timestamp;
          };
          Insert: {
            id?: UUID;
            store_id: UUID;
            minimum_order_amount?: number;
            estimated_prep_time_minutes?: number;
            base_delivery_fee?: number;
            delivery_radius_km?: number;
            supports_pickup?: boolean;
            supports_delivery?: boolean;
            currency_code?: string;
            whatsapp_number?: string | null;
            checkout_note?: string | null;
            business_hours?: string | null;
            display_name?: string | null;
            message_signature?: string | null;
            default_support_message?: string | null;
            default_delivery_message?: string | null;
            institutional_message?: string | null;
            is_open?: boolean;
            logo_url?: string | null;
            favicon_url?: string | null;
            created_at?: Timestamp;
            updated_at?: Timestamp;
          };
        Update: Partial<Database["public"]["Tables"]["store_settings"]["Insert"]>;
        Relationships: [];
      };
      store_payment_settings: {
        Row: {
          id: UUID;
          store_id: UUID;
          provider: string;
          pix_enabled: boolean;
          credential_mode: string;
          public_key: string | null;
          access_token_encrypted: string | null;
          access_token_last4: string | null;
          last_validated_at: Timestamp | null;
          last_validation_status: string | null;
          last_validation_message: string | null;
          last_webhook_validated_at: Timestamp | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          store_id: UUID;
          provider?: string;
          pix_enabled?: boolean;
          credential_mode?: string;
          public_key?: string | null;
          access_token_encrypted?: string | null;
          access_token_last4?: string | null;
          last_validated_at?: Timestamp | null;
          last_validation_status?: string | null;
          last_validation_message?: string | null;
          last_webhook_validated_at?: Timestamp | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["store_payment_settings"]["Insert"]>;
        Relationships: [];
      };
      delivery_zones: {
        Row: {
          id: UUID;
          store_id: UUID;
          name: string;
          fee_amount: number;
          minimum_order_amount: number;
          radius_km: number | null;
          estimated_delivery_minutes: number;
          is_active: boolean;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          store_id: UUID;
          name: string;
          fee_amount?: number;
          minimum_order_amount?: number;
          radius_km?: number | null;
          estimated_delivery_minutes?: number;
          is_active?: boolean;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["delivery_zones"]["Insert"]>;
        Relationships: [];
      };
      coupons: {
        Row: {
          id: UUID;
          store_id: UUID;
          code: string;
          title: string;
          description: string | null;
          discount_type: CouponDiscountType;
          discount_value: number;
          minimum_order_amount: number;
          max_discount_amount: number | null;
          usage_limit: number | null;
          starts_at: Timestamp | null;
          ends_at: Timestamp | null;
          is_active: boolean;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          store_id: UUID;
          code: string;
          title: string;
          description?: string | null;
          discount_type: CouponDiscountType;
          discount_value?: number;
          minimum_order_amount?: number;
          max_discount_amount?: number | null;
          usage_limit?: number | null;
          starts_at?: Timestamp | null;
          ends_at?: Timestamp | null;
          is_active?: boolean;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["coupons"]["Insert"]>;
        Relationships: [];
      };
      payments: {
        Row: {
          id: UUID;
          store_id: UUID;
          order_id: UUID;
          provider: string | null;
          provider_reference: string | null;
          external_reference: string | null;
          method: PaymentMethod;
          status: PaymentStatus;
          status_detail: string | null;
          amount: number;
          currency_code: string;
          qr_code: string | null;
          qr_code_base64: string | null;
          ticket_url: string | null;
          expires_at: Timestamp | null;
          paid_at: Timestamp | null;
          raw_payload: Json | null;
          webhook_last_payload: Json | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: UUID;
          store_id: UUID;
          order_id: UUID;
          provider?: string | null;
          provider_reference?: string | null;
          external_reference?: string | null;
          method: PaymentMethod;
          status?: PaymentStatus;
          status_detail?: string | null;
          amount?: number;
          currency_code?: string;
          qr_code?: string | null;
          qr_code_base64?: string | null;
          ticket_url?: string | null;
          expires_at?: Timestamp | null;
          paid_at?: Timestamp | null;
          raw_payload?: Json | null;
          webhook_last_payload?: Json | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["payments"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      current_store_id: {
        Args: Record<PropertyKey, never>;
        Returns: UUID | null;
      };
      is_workspace_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: {
      app_role: AppRole;
      order_status: OrderStatus;
      payment_status: PaymentStatus;
      payment_method: PaymentMethod;
      coupon_discount_type: CouponDiscountType;
      order_channel: OrderChannel;
    };
    CompositeTypes: Record<string, never>;
  };
}
