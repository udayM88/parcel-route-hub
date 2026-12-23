export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      admin_users: {
        Row: {
          created_at: string
          created_by: string | null
          email: string
          id: string
          is_active: boolean
          role: Database["public"]["Enums"]["admin_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          email: string
          id?: string
          is_active?: boolean
          role?: Database["public"]["Enums"]["admin_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          email?: string
          id?: string
          is_active?: boolean
          role?: Database["public"]["Enums"]["admin_role"]
          user_id?: string
        }
        Relationships: []
      }
      b2b_booking_pricing_snapshots: {
        Row: {
          booking_id: string
          box_allocations: NonNullable<Json>
          business_account_id: string
          created_at: string
          quote_id: string
          snapshot: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          box_allocations: NonNullable<Json>
          business_account_id: string
          created_at?: string
          quote_id: string
          snapshot: NonNullable<Json>
        }
        Update: {
          booking_id?: string
          box_allocations?: NonNullable<Json>
          business_account_id?: string
          created_at?: string
          quote_id?: string
          snapshot?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "b2b_booking_pricing_snapshots_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "b2b_booking_pricing_snapshots_business_account_id_fkey"
            columns: ["business_account_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "b2b_booking_pricing_snapshots_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: true
            referencedRelation: "b2b_quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      b2b_courier_pricing_rules: {
        Row: {
          billing_increment_g: number
          created_at: string
          effective_from: string
          effective_until: string | null
          enabled: boolean
          evidence: string
          freight_gst_bps: number
          freight_tax_treatment: string
          id: string
          minimum_weight_g: number
          package_rule: string
          partner_code: string
          service_code: string
          updated_at: string
          volumetric_divisor: number
        }
        ComputedFields: never
        Insert: {
          billing_increment_g: number
          created_at?: string
          effective_from?: string
          effective_until?: string | null
          enabled?: boolean
          evidence: string
          freight_gst_bps?: number
          freight_tax_treatment: string
          id?: string
          minimum_weight_g: number
          package_rule?: string
          partner_code: string
          service_code?: string
          updated_at?: string
          volumetric_divisor: number
        }
        Update: {
          billing_increment_g?: number
          created_at?: string
          effective_from?: string
          effective_until?: string | null
          enabled?: boolean
          evidence?: string
          freight_gst_bps?: number
          freight_tax_treatment?: string
          id?: string
          minimum_weight_g?: number
          package_rule?: string
          partner_code?: string
          service_code?: string
          updated_at?: string
          volumetric_divisor?: number
        }
        Relationships: []
      }
      b2b_customer_rate_cards: {
        Row: {
          approved_by: string | null
          booking_fee_paise: number
          business_account_id: string
          created_at: string
          created_by: string | null
          effective_from: string
          effective_until: string | null
          enabled: boolean
          id: string
          kind: string
          name: string
          slabs: NonNullable<Json>
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          booking_fee_paise: number
          business_account_id: string
          created_at?: string
          created_by?: string | null
          effective_from: string
          effective_until?: string | null
          enabled?: boolean
          id?: string
          kind?: string
          name: string
          slabs: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Update: {
          approved_by?: string | null
          booking_fee_paise?: number
          business_account_id?: string
          created_at?: string
          created_by?: string | null
          effective_from?: string
          effective_until?: string | null
          enabled?: boolean
          id?: string
          kind?: string
          name?: string
          slabs?: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "b2b_customer_rate_cards_business_account_id_fkey"
            columns: ["business_account_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      b2b_monthly_tiers: {
        Row: {
          business_account_id: string
          completed_shipments: number
          created_at: string
          id: string
          missing_completion_evidence: number
          month: string
          tier: number
          updated_at: string
          version_id: string
        }
        ComputedFields: never
        Insert: {
          business_account_id: string
          completed_shipments: number
          created_at?: string
          id?: string
          missing_completion_evidence?: number
          month: string
          tier: number
          updated_at?: string
          version_id: string
        }
        Update: {
          business_account_id?: string
          completed_shipments?: number
          created_at?: string
          id?: string
          missing_completion_evidence?: number
          month?: string
          tier?: number
          updated_at?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "b2b_monthly_tiers_business_account_id_fkey"
            columns: ["business_account_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "b2b_monthly_tiers_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "b2b_pricing_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      b2b_pricing_audit_logs: {
        Row: {
          action: string
          actor_user_id: string | null
          after_value: Json | null
          before_value: Json | null
          created_at: string
          id: string
          resource_id: string
          resource_type: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_user_id?: string | null
          after_value?: Json | null
          before_value?: Json | null
          created_at?: string
          id?: string
          resource_id: string
          resource_type: string
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          after_value?: Json | null
          before_value?: Json | null
          created_at?: string
          id?: string
          resource_id?: string
          resource_type?: string
        }
        Relationships: []
      }
      b2b_pricing_slabs: {
        Row: {
          created_at: string
          fee_per_500g_paise: number
          id: string
          tier_id: string
          updated_at: string
          upper_weight_g: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fee_per_500g_paise: number
          id?: string
          tier_id: string
          updated_at?: string
          upper_weight_g: number
        }
        Update: {
          created_at?: string
          fee_per_500g_paise?: number
          id?: string
          tier_id?: string
          updated_at?: string
          upper_weight_g?: number
        }
        Relationships: [
          {
            foreignKeyName: "b2b_pricing_slabs_tier_id_fkey"
            columns: ["tier_id"]
            isOneToOne: false
            referencedRelation: "b2b_pricing_tiers"
            referencedColumns: ["id"]
          },
        ]
      }
      b2b_pricing_tiers: {
        Row: {
          booking_fee_paise: number | null
          created_at: string
          enabled: boolean
          id: string
          max_shipments: number | null
          min_shipments: number
          name: string
          tier: number
          updated_at: string
          version_id: string
        }
        ComputedFields: never
        Insert: {
          booking_fee_paise?: number | null
          created_at?: string
          enabled?: boolean
          id?: string
          max_shipments?: number | null
          min_shipments: number
          name: string
          tier: number
          updated_at?: string
          version_id: string
        }
        Update: {
          booking_fee_paise?: number | null
          created_at?: string
          enabled?: boolean
          id?: string
          max_shipments?: number | null
          min_shipments?: number
          name?: string
          tier?: number
          updated_at?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "b2b_pricing_tiers_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "b2b_pricing_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      b2b_pricing_versions: {
        Row: {
          approved_by: string | null
          created_at: string
          created_by: string | null
          effective_from: string
          effective_until: string | null
          enabled: boolean
          id: string
          name: string
          service_gst_bps: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          effective_from?: string
          effective_until?: string | null
          enabled?: boolean
          id?: string
          name: string
          service_gst_bps?: number
          status?: string
          updated_at?: string
        }
        Update: {
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          effective_from?: string
          effective_until?: string | null
          enabled?: boolean
          id?: string
          name?: string
          service_gst_bps?: number
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      b2b_quotes: {
        Row: {
          booking_id: string | null
          business_account_id: string
          created_at: string
          environment: string
          expires_at: string
          id: string
          request: NonNullable<Json>
          request_fingerprint: string
          snapshot: NonNullable<Json>
          updated_at: string
          version_id: string
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          business_account_id: string
          created_at?: string
          environment: string
          expires_at: string
          id?: string
          request: NonNullable<Json>
          request_fingerprint: string
          snapshot: NonNullable<Json>
          updated_at?: string
          version_id: string
        }
        Update: {
          booking_id?: string | null
          business_account_id?: string
          created_at?: string
          environment?: string
          expires_at?: string
          id?: string
          request?: NonNullable<Json>
          request_fingerprint?: string
          snapshot?: NonNullable<Json>
          updated_at?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "b2b_quotes_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "b2b_quotes_business_account_id_fkey"
            columns: ["business_account_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "b2b_quotes_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "b2b_pricing_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      b2b_tier_overrides: {
        Row: {
          business_account_id: string
          created_at: string
          created_by: string | null
          effective_from: string
          effective_until: string | null
          id: string
          reason: string
          tier: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_account_id: string
          created_at?: string
          created_by?: string | null
          effective_from: string
          effective_until?: string | null
          id?: string
          reason: string
          tier: number
          updated_at?: string
        }
        Update: {
          business_account_id?: string
          created_at?: string
          created_by?: string | null
          effective_from?: string
          effective_until?: string | null
          id?: string
          reason?: string
          tier?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "b2b_tier_overrides_business_account_id_fkey"
            columns: ["business_account_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_balance_payments: {
        Row: {
          amount_due: number
          book_after_payment: boolean
          booking_id: string
          collection_mode: string
          created_at: string
          created_by_admin_email: string | null
          created_by_admin_id: string | null
          id: string
          new_amount: number
          new_courier_name: string | null
          paid_at: string | null
          payment_id: string | null
          previous_amount: number
          previous_courier_name: string | null
          razorpay_order_id: string | null
          razorpay_payment_link_id: string | null
          razorpay_payment_link_url: string | null
          reason: string | null
          status: string
          updated_at: string
          user_id: string
          waive_reason: string | null
          waived_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount_due?: number
          book_after_payment?: boolean
          booking_id: string
          collection_mode?: string
          created_at?: string
          created_by_admin_email?: string | null
          created_by_admin_id?: string | null
          id?: string
          new_amount?: number
          new_courier_name?: string | null
          paid_at?: string | null
          payment_id?: string | null
          previous_amount?: number
          previous_courier_name?: string | null
          razorpay_order_id?: string | null
          razorpay_payment_link_id?: string | null
          razorpay_payment_link_url?: string | null
          reason?: string | null
          status?: string
          updated_at?: string
          user_id: string
          waive_reason?: string | null
          waived_by?: string | null
        }
        Update: {
          amount_due?: number
          book_after_payment?: boolean
          booking_id?: string
          collection_mode?: string
          created_at?: string
          created_by_admin_email?: string | null
          created_by_admin_id?: string | null
          id?: string
          new_amount?: number
          new_courier_name?: string | null
          paid_at?: string | null
          payment_id?: string | null
          previous_amount?: number
          previous_courier_name?: string | null
          razorpay_order_id?: string | null
          razorpay_payment_link_id?: string | null
          razorpay_payment_link_url?: string | null
          reason?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          waive_reason?: string | null
          waived_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "booking_balance_payments_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_boxes: {
        Row: {
          booking_id: string
          box_index: number
          chargeable_weight_kg: number | null
          courier_rate: number | null
          created_at: string
          error_message: string | null
          height_cm: number | null
          id: string
          label_url: string | null
          length_cm: number | null
          partner_order_id: string | null
          price: number | null
          status: string
          tracking_id: string | null
          updated_at: string
          weight_kg: number
          width_cm: number | null
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          box_index: number
          chargeable_weight_kg?: number | null
          courier_rate?: number | null
          created_at?: string
          error_message?: string | null
          height_cm?: number | null
          id?: string
          label_url?: string | null
          length_cm?: number | null
          partner_order_id?: string | null
          price?: number | null
          status?: string
          tracking_id?: string | null
          updated_at?: string
          weight_kg: number
          width_cm?: number | null
        }
        Update: {
          booking_id?: string
          box_index?: number
          chargeable_weight_kg?: number | null
          courier_rate?: number | null
          created_at?: string
          error_message?: string | null
          height_cm?: number | null
          id?: string
          label_url?: string | null
          length_cm?: number | null
          partner_order_id?: string | null
          price?: number | null
          status?: string
          tracking_id?: string | null
          updated_at?: string
          weight_kg?: number
          width_cm?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "booking_boxes_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_progress: {
        Row: {
          booking_id: string | null
          completed: boolean
          id: string
          last_step: number
          last_step_name: string
          session_id: string
          started_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          completed?: boolean
          id?: string
          last_step: number
          last_step_name: string
          session_id: string
          started_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          booking_id?: string | null
          completed?: boolean
          id?: string
          last_step?: number
          last_step_name?: string
          session_id?: string
          started_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      bookings: {
        Row: {
          account_type: string
          admin_email_sent_at: string | null
          b2b_quote_id: string | null
          base_fare: number | null
          booking_source: string | null
          box_count: number
          business_account_id: string | null
          cancellation_fee: number | null
          cancellation_fee_gst: number | null
          cancellation_stage: string | null
          chargeable_weight_g: number | null
          consumer_platform_fee: number
          courier_name: string
          courier_price: number
          courier_rate: number | null
          created_at: string
          created_by_admin_email: string | null
          created_by_admin_id: string | null
          dead_weight_g: number | null
          delivery_time: string
          eway_bill_number: string | null
          eway_bill_path: string | null
          failure_reason: string | null
          failure_step: string | null
          goods_type: string
          gst: number | null
          gst_invoice_details: Json | null
          height: string | null
          id: string
          insurance_amount: number | null
          insurance_required: boolean | null
          is_admin_assisted: boolean
          label_url: string | null
          length: string | null
          margin_amount: number | null
          package_weight: string
          packaging_amount: number | null
          packaging_required: boolean | null
          parcel_photos: NonNullable<Json>
          parcel_photos_uploaded_at: string | null
          partner_error_raw: string | null
          partner_id: string | null
          payment_id: string | null
          payment_link_id: string | null
          payment_link_status: string | null
          payment_link_url: string | null
          payment_status: string | null
          platform_fee: number | null
          prayog_awb: string | null
          prayog_commission: number | null
          prayog_order_id: string | null
          razorpay_order_id: string | null
          receiver_address: string
          receiver_city: string
          receiver_name: string
          receiver_phone: string
          receiver_pincode: string
          receiver_state: string
          refund_amount: number | null
          refund_id: string | null
          refund_reason: string | null
          retail_price: number | null
          sender_address: string
          sender_city: string
          sender_name: string
          sender_phone: string
          sender_pincode: string
          sender_state: string
          service_code: string | null
          shipment_value: number | null
          status: string | null
          tracking_id: string | null
          updated_at: string
          urgency: string
          user_id: string
          volumetric_weight_g: number | null
          width: string | null
        }
        ComputedFields: never
        Insert: {
          account_type?: string
          admin_email_sent_at?: string | null
          b2b_quote_id?: string | null
          base_fare?: number | null
          booking_source?: string | null
          box_count?: number
          business_account_id?: string | null
          cancellation_fee?: number | null
          cancellation_fee_gst?: number | null
          cancellation_stage?: string | null
          chargeable_weight_g?: number | null
          consumer_platform_fee?: number
          courier_name: string
          courier_price: number
          courier_rate?: number | null
          created_at?: string
          created_by_admin_email?: string | null
          created_by_admin_id?: string | null
          dead_weight_g?: number | null
          delivery_time: string
          eway_bill_number?: string | null
          eway_bill_path?: string | null
          failure_reason?: string | null
          failure_step?: string | null
          goods_type: string
          gst?: number | null
          gst_invoice_details?: Json | null
          height?: string | null
          id?: string
          insurance_amount?: number | null
          insurance_required?: boolean | null
          is_admin_assisted?: boolean
          label_url?: string | null
          length?: string | null
          margin_amount?: number | null
          package_weight: string
          packaging_amount?: number | null
          packaging_required?: boolean | null
          parcel_photos?: NonNullable<Json>
          parcel_photos_uploaded_at?: string | null
          partner_error_raw?: string | null
          partner_id?: string | null
          payment_id?: string | null
          payment_link_id?: string | null
          payment_link_status?: string | null
          payment_link_url?: string | null
          payment_status?: string | null
          platform_fee?: number | null
          prayog_awb?: string | null
          prayog_commission?: number | null
          prayog_order_id?: string | null
          razorpay_order_id?: string | null
          receiver_address: string
          receiver_city: string
          receiver_name: string
          receiver_phone: string
          receiver_pincode: string
          receiver_state: string
          refund_amount?: number | null
          refund_id?: string | null
          refund_reason?: string | null
          retail_price?: number | null
          sender_address: string
          sender_city: string
          sender_name: string
          sender_phone: string
          sender_pincode: string
          sender_state: string
          service_code?: string | null
          shipment_value?: number | null
          status?: string | null
          tracking_id?: string | null
          updated_at?: string
          urgency: string
          user_id: string
          volumetric_weight_g?: number | null
          width?: string | null
        }
        Update: {
          account_type?: string
          admin_email_sent_at?: string | null
          b2b_quote_id?: string | null
          base_fare?: number | null
          booking_source?: string | null
          box_count?: number
          business_account_id?: string | null
          cancellation_fee?: number | null
          cancellation_fee_gst?: number | null
          cancellation_stage?: string | null
          chargeable_weight_g?: number | null
          consumer_platform_fee?: number
          courier_name?: string
          courier_price?: number
          courier_rate?: number | null
          created_at?: string
          created_by_admin_email?: string | null
          created_by_admin_id?: string | null
          dead_weight_g?: number | null
          delivery_time?: string
          eway_bill_number?: string | null
          eway_bill_path?: string | null
          failure_reason?: string | null
          failure_step?: string | null
          goods_type?: string
          gst?: number | null
          gst_invoice_details?: Json | null
          height?: string | null
          id?: string
          insurance_amount?: number | null
          insurance_required?: boolean | null
          is_admin_assisted?: boolean
          label_url?: string | null
          length?: string | null
          margin_amount?: number | null
          package_weight?: string
          packaging_amount?: number | null
          packaging_required?: boolean | null
          parcel_photos?: NonNullable<Json>
          parcel_photos_uploaded_at?: string | null
          partner_error_raw?: string | null
          partner_id?: string | null
          payment_id?: string | null
          payment_link_id?: string | null
          payment_link_status?: string | null
          payment_link_url?: string | null
          payment_status?: string | null
          platform_fee?: number | null
          prayog_awb?: string | null
          prayog_commission?: number | null
          prayog_order_id?: string | null
          razorpay_order_id?: string | null
          receiver_address?: string
          receiver_city?: string
          receiver_name?: string
          receiver_phone?: string
          receiver_pincode?: string
          receiver_state?: string
          refund_amount?: number | null
          refund_id?: string | null
          refund_reason?: string | null
          retail_price?: number | null
          sender_address?: string
          sender_city?: string
          sender_name?: string
          sender_phone?: string
          sender_pincode?: string
          sender_state?: string
          service_code?: string | null
          shipment_value?: number | null
          status?: string | null
          tracking_id?: string | null
          updated_at?: string
          urgency?: string
          user_id?: string
          volumetric_weight_g?: number | null
          width?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_b2b_quote_id_fkey"
            columns: ["b2b_quote_id"]
            isOneToOne: false
            referencedRelation: "b2b_quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_business_account_id_fkey"
            columns: ["business_account_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      business_accounts: {
        Row: {
          address: string | null
          approved_at: string | null
          city: string | null
          company_name: string
          contact_person: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          deleted_by: string | null
          deleted_by_email: string | null
          deletion_note: string | null
          deletion_reason: string | null
          documents: NonNullable<Json>
          email: string
          gst_number: string | null
          id: string
          is_active: boolean
          monthly_shipments: number
          notes: string | null
          pan_number: string | null
          phone: string
          pincode: string | null
          shop_act_number: string | null
          state: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          approved_at?: string | null
          city?: string | null
          company_name: string
          contact_person: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          deleted_by_email?: string | null
          deletion_note?: string | null
          deletion_reason?: string | null
          documents?: NonNullable<Json>
          email: string
          gst_number?: string | null
          id?: string
          is_active?: boolean
          monthly_shipments?: number
          notes?: string | null
          pan_number?: string | null
          phone: string
          pincode?: string | null
          shop_act_number?: string | null
          state?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          address?: string | null
          approved_at?: string | null
          city?: string | null
          company_name?: string
          contact_person?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          deleted_by_email?: string | null
          deletion_note?: string | null
          deletion_reason?: string | null
          documents?: NonNullable<Json>
          email?: string
          gst_number?: string | null
          id?: string
          is_active?: boolean
          monthly_shipments?: number
          notes?: string | null
          pan_number?: string | null
          phone?: string
          pincode?: string | null
          shop_act_number?: string | null
          state?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      business_api_keys: {
        Row: {
          business_account_id: string
          created_at: string
          created_by: string | null
          environment: string
          expires_at: string | null
          id: string
          key_hash: string
          key_prefix: string
          last_used_at: string | null
          name: string
          rate_limit_per_minute: number
          revoked_at: string | null
          scopes: string[]
        }
        ComputedFields: never
        Insert: {
          business_account_id: string
          created_at?: string
          created_by?: string | null
          environment?: string
          expires_at?: string | null
          id?: string
          key_hash: string
          key_prefix: string
          last_used_at?: string | null
          name: string
          rate_limit_per_minute?: number
          revoked_at?: string | null
          scopes?: string[]
        }
        Update: {
          business_account_id?: string
          created_at?: string
          created_by?: string | null
          environment?: string
          expires_at?: string | null
          id?: string
          key_hash?: string
          key_prefix?: string
          last_used_at?: string | null
          name?: string
          rate_limit_per_minute?: number
          revoked_at?: string | null
          scopes?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "business_api_keys_business_account_id_fkey"
            columns: ["business_account_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      business_inquiries: {
        Row: {
          business_type: string
          company_name: string
          created_at: string
          email: string
          id: string
          monthly_volume: string
          name: string
          notes: string | null
          phone: string
          source: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_type: string
          company_name: string
          created_at?: string
          email: string
          id?: string
          monthly_volume: string
          name: string
          notes?: string | null
          phone: string
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          business_type?: string
          company_name?: string
          created_at?: string
          email?: string
          id?: string
          monthly_volume?: string
          name?: string
          notes?: string | null
          phone?: string
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      business_wallets: {
        Row: {
          balance: number
          business_account_id: string
          created_at: string
          low_balance_threshold: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          business_account_id: string
          created_at?: string
          low_balance_threshold?: number
          updated_at?: string
        }
        Update: {
          balance?: number
          business_account_id?: string
          created_at?: string
          low_balance_threshold?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_wallets_business_account_id_fkey"
            columns: ["business_account_id"]
            isOneToOne: true
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      cancellation_disputes: {
        Row: {
          admin_notes: NonNullable<Json>
          assigned_admin: string | null
          booking_id: string
          created_at: string
          id: string
          partner_error: string | null
          partner_status_at_attempt: string | null
          previous_booking_status: string | null
          reason: string
          refund_id: string | null
          resolved_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: NonNullable<Json>
          assigned_admin?: string | null
          booking_id: string
          created_at?: string
          id?: string
          partner_error?: string | null
          partner_status_at_attempt?: string | null
          previous_booking_status?: string | null
          reason: string
          refund_id?: string | null
          resolved_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: NonNullable<Json>
          assigned_admin?: string | null
          booking_id?: string
          created_at?: string
          id?: string
          partner_error?: string | null
          partner_status_at_attempt?: string | null
          previous_booking_status?: string | null
          reason?: string
          refund_id?: string | null
          resolved_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cms_authors: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          id: string
          linked_admin_user_id: string | null
          name: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          id?: string
          linked_admin_user_id?: string | null
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          id?: string
          linked_admin_user_id?: string | null
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_content: {
        Row: {
          author_id: string | null
          body_html: string | null
          canonical_url: string | null
          category_id: string | null
          created_at: string
          created_by: string | null
          excerpt: string | null
          faq_order: number | null
          featured_image_alt: string | null
          featured_image_url: string | null
          focus_keyphrase: string | null
          id: string
          meta_description: string | null
          meta_title: string | null
          og_image_url: string | null
          partner_code: string | null
          published_at: string | null
          robots: string | null
          schema_json: Json | null
          schema_type: string | null
          seo_score: number | null
          slug: string
          status: Database["public"]["Enums"]["cms_content_status"]
          tags: string[] | null
          title: string
          type: Database["public"]["Enums"]["cms_content_type"]
          updated_at: string
          view_count: number | null
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          body_html?: string | null
          canonical_url?: string | null
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          excerpt?: string | null
          faq_order?: number | null
          featured_image_alt?: string | null
          featured_image_url?: string | null
          focus_keyphrase?: string | null
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          og_image_url?: string | null
          partner_code?: string | null
          published_at?: string | null
          robots?: string | null
          schema_json?: Json | null
          schema_type?: string | null
          seo_score?: number | null
          slug: string
          status?: Database["public"]["Enums"]["cms_content_status"]
          tags?: string[] | null
          title: string
          type: Database["public"]["Enums"]["cms_content_type"]
          updated_at?: string
          view_count?: number | null
        }
        Update: {
          author_id?: string | null
          body_html?: string | null
          canonical_url?: string | null
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          excerpt?: string | null
          faq_order?: number | null
          featured_image_alt?: string | null
          featured_image_url?: string | null
          focus_keyphrase?: string | null
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          og_image_url?: string | null
          partner_code?: string | null
          published_at?: string | null
          robots?: string | null
          schema_json?: Json | null
          schema_type?: string | null
          seo_score?: number | null
          slug?: string
          status?: Database["public"]["Enums"]["cms_content_status"]
          tags?: string[] | null
          title?: string
          type?: Database["public"]["Enums"]["cms_content_type"]
          updated_at?: string
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "cms_content_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "cms_authors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cms_content_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "cms_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      cms_media: {
        Row: {
          alt_text: string | null
          created_at: string
          file_path: string
          id: string
          mime_type: string | null
          public_url: string
          size_bytes: number | null
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          created_at?: string
          file_path: string
          id?: string
          mime_type?: string | null
          public_url: string
          size_bytes?: number | null
          uploaded_by?: string | null
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          file_path?: string
          id?: string
          mime_type?: string | null
          public_url?: string
          size_bytes?: number | null
          uploaded_by?: string | null
        }
        Relationships: []
      }
      courier_scores: {
        Row: {
          avg_delay_days: number | null
          courier_id: string
          courier_name: string
          id: string
          reliability_score: number | null
          total_ratings: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          avg_delay_days?: number | null
          courier_id: string
          courier_name: string
          id?: string
          reliability_score?: number | null
          total_ratings?: number | null
          updated_at?: string | null
        }
        Update: {
          avg_delay_days?: number | null
          courier_id?: string
          courier_name?: string
          id?: string
          reliability_score?: number | null
          total_ratings?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      email_logs: {
        Row: {
          booking_id: string | null
          cc_emails: string[]
          created_at: string
          error: string | null
          event_key: string
          id: string
          is_test: boolean
          provider_response: Json | null
          reply_to: string | null
          status: string
          subject: string | null
          to_email: string
          triggered_by: string | null
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          cc_emails?: string[]
          created_at?: string
          error?: string | null
          event_key: string
          id?: string
          is_test?: boolean
          provider_response?: Json | null
          reply_to?: string | null
          status?: string
          subject?: string | null
          to_email: string
          triggered_by?: string | null
        }
        Update: {
          booking_id?: string | null
          cc_emails?: string[]
          created_at?: string
          error?: string | null
          event_key?: string
          id?: string
          is_test?: boolean
          provider_response?: Json | null
          reply_to?: string | null
          status?: string
          subject?: string | null
          to_email?: string
          triggered_by?: string | null
        }
        Relationships: []
      }
      email_templates: {
        Row: {
          body_html: string
          cc_recipients: string[]
          created_at: string
          description: string | null
          enabled: boolean
          event_key: string
          id: string
          label: string
          reply_to: string | null
          send_to_customer: boolean
          subject: string
          to_recipients: string[]
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          body_html?: string
          cc_recipients?: string[]
          created_at?: string
          description?: string | null
          enabled?: boolean
          event_key: string
          id?: string
          label: string
          reply_to?: string | null
          send_to_customer?: boolean
          subject?: string
          to_recipients?: string[]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          body_html?: string
          cc_recipients?: string[]
          created_at?: string
          description?: string | null
          enabled?: boolean
          event_key?: string
          id?: string
          label?: string
          reply_to?: string | null
          send_to_customer?: boolean
          subject?: string
          to_recipients?: string[]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      feedback_campaign_recipients: {
        Row: {
          attempt_count: number
          available_at: string
          booking_id: string
          campaign_id: string
          channels: string[]
          created_at: string
          id: string
          invitation_id: string | null
          last_error: string | null
          locked_at: string | null
          order_reference: string
          processed_at: string | null
          recipient_masked: string
          recipient_name: string
          started_at: string | null
          status: string
          survey_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          available_at?: string
          booking_id: string
          campaign_id: string
          channels: string[]
          created_at?: string
          id?: string
          invitation_id?: string | null
          last_error?: string | null
          locked_at?: string | null
          order_reference: string
          processed_at?: string | null
          recipient_masked: string
          recipient_name: string
          started_at?: string | null
          status?: string
          survey_id: string
          updated_at?: string
        }
        Update: {
          attempt_count?: number
          available_at?: string
          booking_id?: string
          campaign_id?: string
          channels?: string[]
          created_at?: string
          id?: string
          invitation_id?: string | null
          last_error?: string | null
          locked_at?: string | null
          order_reference?: string
          processed_at?: string | null
          recipient_masked?: string
          recipient_name?: string
          started_at?: string | null
          status?: string
          survey_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "feedback_campaign_recipients_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedback_campaign_recipients_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "feedback_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedback_campaign_recipients_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "feedback_invitations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedback_campaign_recipients_survey_id_fkey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "feedback_surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback_campaigns: {
        Row: {
          audience_summary: NonNullable<Json>
          batch_size: number
          channels: string[]
          completed_at: string | null
          created_at: string
          created_by: string
          failed_count: number
          id: string
          name: string
          processing_started_at: string | null
          requested_count: number
          sent_count: number
          skipped_count: number
          status: string
          survey_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audience_summary?: NonNullable<Json>
          batch_size?: number
          channels: string[]
          completed_at?: string | null
          created_at?: string
          created_by: string
          failed_count?: number
          id?: string
          name: string
          processing_started_at?: string | null
          requested_count: number
          sent_count?: number
          skipped_count?: number
          status?: string
          survey_id: string
          updated_at?: string
        }
        Update: {
          audience_summary?: NonNullable<Json>
          batch_size?: number
          channels?: string[]
          completed_at?: string | null
          created_at?: string
          created_by?: string
          failed_count?: number
          id?: string
          name?: string
          processing_started_at?: string | null
          requested_count?: number
          sent_count?: number
          skipped_count?: number
          status?: string
          survey_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "feedback_campaigns_survey_id_fkey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "feedback_surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback_deliveries: {
        Row: {
          booking_id: string | null
          campaign_id: string | null
          channel: string
          created_at: string
          created_by: string
          delivered_at: string | null
          error: string | null
          id: string
          invitation_id: string
          provider_log_id: string | null
          provider_request_id: string | null
          provider_status: string
          provider_status_description: string | null
          recipient_masked: string
          sent_at: string | null
          status: string
          status_checked_at: string | null
          survey_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          campaign_id?: string | null
          channel: string
          created_at?: string
          created_by: string
          delivered_at?: string | null
          error?: string | null
          id?: string
          invitation_id: string
          provider_log_id?: string | null
          provider_request_id?: string | null
          provider_status?: string
          provider_status_description?: string | null
          recipient_masked: string
          sent_at?: string | null
          status?: string
          status_checked_at?: string | null
          survey_id: string
          user_id?: string | null
        }
        Update: {
          booking_id?: string | null
          campaign_id?: string | null
          channel?: string
          created_at?: string
          created_by?: string
          delivered_at?: string | null
          error?: string | null
          id?: string
          invitation_id?: string
          provider_log_id?: string | null
          provider_request_id?: string | null
          provider_status?: string
          provider_status_description?: string | null
          recipient_masked?: string
          sent_at?: string | null
          status?: string
          status_checked_at?: string | null
          survey_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feedback_deliveries_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedback_deliveries_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "feedback_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedback_deliveries_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "feedback_invitations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedback_deliveries_survey_id_fkey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "feedback_surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback_invitations: {
        Row: {
          booking_id: string | null
          created_at: string
          created_by: string
          expires_at: string
          id: string
          last_opened_at: string | null
          open_count: number
          opened_at: string | null
          recipient_masked: string | null
          recipient_name: string | null
          revoked_at: string | null
          survey_id: string
          token_hash: string
          used_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          created_at?: string
          created_by: string
          expires_at: string
          id?: string
          last_opened_at?: string | null
          open_count?: number
          opened_at?: string | null
          recipient_masked?: string | null
          recipient_name?: string | null
          revoked_at?: string | null
          survey_id: string
          token_hash: string
          used_at?: string | null
          user_id?: string | null
        }
        Update: {
          booking_id?: string | null
          created_at?: string
          created_by?: string
          expires_at?: string
          id?: string
          last_opened_at?: string | null
          open_count?: number
          opened_at?: string | null
          recipient_masked?: string | null
          recipient_name?: string | null
          revoked_at?: string | null
          survey_id?: string
          token_hash?: string
          used_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feedback_invitations_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedback_invitations_survey_id_fkey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "feedback_surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback_responses: {
        Row: {
          answers: NonNullable<Json>
          booking_id: string | null
          client_elapsed_ms: number
          id: number
          invitation_id: string | null
          nps_score: number | null
          overall_rating: number | null
          source: string
          submission_fingerprint: string
          submitted_at: string
          survey_id: string
        }
        ComputedFields: never
        Insert: {
          answers: NonNullable<Json>
          booking_id?: string | null
          client_elapsed_ms: number
          id?: never
          invitation_id?: string | null
          nps_score?: number | null
          overall_rating?: number | null
          source?: string
          submission_fingerprint: string
          submitted_at?: string
          survey_id: string
        }
        Update: {
          answers?: NonNullable<Json>
          booking_id?: string | null
          client_elapsed_ms?: number
          id?: never
          invitation_id?: string | null
          nps_score?: number | null
          overall_rating?: number | null
          source?: string
          submission_fingerprint?: string
          submitted_at?: string
          survey_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feedback_responses_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedback_responses_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: true
            referencedRelation: "feedback_invitations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedback_responses_survey_id_fkey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "feedback_surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback_surveys: {
        Row: {
          created_at: string
          created_by: string | null
          description: string
          dlt_template_id: string | null
          email_subject: string
          email_template: string
          estimated_minutes: number
          form_type: string
          id: string
          public_enabled: boolean
          question_count: number
          questions: NonNullable<Json>
          slug: string
          sms_template: string
          status: string
          title: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string
          dlt_template_id?: string | null
          email_subject?: string
          email_template?: string
          estimated_minutes: number
          form_type: string
          id?: string
          public_enabled?: boolean
          question_count: number
          questions: NonNullable<Json>
          slug: string
          sms_template: string
          status?: string
          title: string
          updated_at?: string
          version?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string
          dlt_template_id?: string | null
          email_subject?: string
          email_template?: string
          estimated_minutes?: number
          form_type?: string
          id?: string
          public_enabled?: boolean
          question_count?: number
          questions?: NonNullable<Json>
          slug?: string
          sms_template?: string
          status?: string
          title?: string
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      merchant_api_rate_limits: {
        Row: {
          api_key_id: string
          request_count: number
          window_start: string
        }
        ComputedFields: never
        Insert: {
          api_key_id: string
          request_count?: number
          window_start: string
        }
        Update: {
          api_key_id?: string
          request_count?: number
          window_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "merchant_api_rate_limits_api_key_id_fkey"
            columns: ["api_key_id"]
            isOneToOne: false
            referencedRelation: "business_api_keys"
            referencedColumns: ["id"]
          },
        ]
      }
      merchant_api_requests: {
        Row: {
          action: string
          api_key_id: string
          booking_id: string | null
          created_at: string
          id: string
          idempotency_key: string
          response: Json | null
          status_code: number | null
        }
        ComputedFields: never
        Insert: {
          action: string
          api_key_id: string
          booking_id?: string | null
          created_at?: string
          id?: string
          idempotency_key: string
          response?: Json | null
          status_code?: number | null
        }
        Update: {
          action?: string
          api_key_id?: string
          booking_id?: string | null
          created_at?: string
          id?: string
          idempotency_key?: string
          response?: Json | null
          status_code?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "merchant_api_requests_api_key_id_fkey"
            columns: ["api_key_id"]
            isOneToOne: false
            referencedRelation: "business_api_keys"
            referencedColumns: ["id"]
          },
        ]
      }
      merchant_bulk_imports: {
        Row: {
          business_account_id: string
          created_at: string
          created_by: string | null
          file_name: string
          id: string
          row_count: number
          rows: NonNullable<Json>
          status: string
          updated_at: string
          valid_row_count: number
          validation_errors: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          business_account_id: string
          created_at?: string
          created_by?: string | null
          file_name: string
          id?: string
          row_count?: number
          rows?: NonNullable<Json>
          status?: string
          updated_at?: string
          valid_row_count?: number
          validation_errors?: NonNullable<Json>
        }
        Update: {
          business_account_id?: string
          created_at?: string
          created_by?: string | null
          file_name?: string
          id?: string
          row_count?: number
          rows?: NonNullable<Json>
          status?: string
          updated_at?: string
          valid_row_count?: number
          validation_errors?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "merchant_bulk_imports_business_account_id_fkey"
            columns: ["business_account_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      merchant_console_activity_logs: {
        Row: {
          action: string
          actor_user_id: string | null
          business_account_id: string
          created_at: string
          details: NonNullable<Json>
          id: string
          resource_id: string | null
          resource_type: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_user_id?: string | null
          business_account_id: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          resource_id?: string | null
          resource_type: string
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          business_account_id?: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          resource_id?: string | null
          resource_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "merchant_console_activity_logs_business_account_id_fkey"
            columns: ["business_account_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      merchant_console_settings: {
        Row: {
          business_account_id: string
          category: string
          created_at: string
          id: string
          settings: NonNullable<Json>
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          business_account_id: string
          category: string
          created_at?: string
          id?: string
          settings?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          business_account_id?: string
          category?: string
          created_at?: string
          id?: string
          settings?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "merchant_console_settings_business_account_id_fkey"
            columns: ["business_account_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      merchant_webhook_subscriptions: {
        Row: {
          business_account_id: string
          created_at: string
          created_by: string | null
          endpoint_url: string
          event_types: string[]
          id: string
          is_active: boolean
          last_delivery_at: string | null
          last_delivery_status: number | null
          last_test_status: number | null
          last_tested_at: string | null
          signing_secret: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_account_id: string
          created_at?: string
          created_by?: string | null
          endpoint_url: string
          event_types?: string[]
          id?: string
          is_active?: boolean
          last_delivery_at?: string | null
          last_delivery_status?: number | null
          last_test_status?: number | null
          last_tested_at?: string | null
          signing_secret: string
          updated_at?: string
        }
        Update: {
          business_account_id?: string
          created_at?: string
          created_by?: string | null
          endpoint_url?: string
          event_types?: string[]
          id?: string
          is_active?: boolean
          last_delivery_at?: string | null
          last_delivery_status?: number | null
          last_test_status?: number | null
          last_tested_at?: string | null
          signing_secret?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "merchant_webhook_subscriptions_business_account_id_fkey"
            columns: ["business_account_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      otp_verifications: {
        Row: {
          attempts: number
          created_at: string
          expires_at: string
          id: string
          otp_hash: string
          phone: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          expires_at: string
          id?: string
          otp_hash: string
          phone: string
          verified?: boolean
        }
        Update: {
          attempts?: number
          created_at?: string
          expires_at?: string
          id?: string
          otp_hash?: string
          phone?: string
          verified?: boolean
        }
        Relationships: []
      }
      partner_ratings: {
        Row: {
          badges: string[] | null
          cons: string[] | null
          created_at: string | null
          id: string
          last_fetched_at: string | null
          partner_code: string
          partner_name: string
          pros: string[] | null
          rating: number | null
          rating_source: string | null
          review_count: number | null
          summary: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: string[] | null
          cons?: string[] | null
          created_at?: string | null
          id?: string
          last_fetched_at?: string | null
          partner_code: string
          partner_name: string
          pros?: string[] | null
          rating?: number | null
          rating_source?: string | null
          review_count?: number | null
          summary?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: string[] | null
          cons?: string[] | null
          created_at?: string | null
          id?: string
          last_fetched_at?: string | null
          partner_code?: string
          partner_name?: string
          pros?: string[] | null
          rating?: number | null
          rating_source?: string | null
          review_count?: number | null
          summary?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          doc_number: string | null
          doc_type: string | null
          email: string | null
          full_name: string | null
          id: string
          kyc_completed_at: string | null
          kyc_status: string | null
          phone: string | null
          preferred_language: string | null
          promo_notifications: boolean | null
          sms_notifications: boolean | null
          status: string | null
          survey_completed_at: string | null
          survey_courier_type: string | null
          survey_frequency: string | null
          survey_source: string | null
          theme_preference: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          doc_number?: string | null
          doc_type?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          kyc_completed_at?: string | null
          kyc_status?: string | null
          phone?: string | null
          preferred_language?: string | null
          promo_notifications?: boolean | null
          sms_notifications?: boolean | null
          status?: string | null
          survey_completed_at?: string | null
          survey_courier_type?: string | null
          survey_frequency?: string | null
          survey_source?: string | null
          theme_preference?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          doc_number?: string | null
          doc_type?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          kyc_completed_at?: string | null
          kyc_status?: string | null
          phone?: string | null
          preferred_language?: string | null
          promo_notifications?: boolean | null
          sms_notifications?: boolean | null
          status?: string | null
          survey_completed_at?: string | null
          survey_courier_type?: string | null
          survey_frequency?: string | null
          survey_source?: string | null
          theme_preference?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      saved_addresses: {
        Row: {
          address: string
          city: string
          created_at: string | null
          district: string | null
          flat_no: string | null
          id: string
          label: string | null
          lat: number | null
          lng: number | null
          name: string
          phone: string
          pincode: string
          state: string
          updated_at: string | null
          use_count: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address: string
          city: string
          created_at?: string | null
          district?: string | null
          flat_no?: string | null
          id?: string
          label?: string | null
          lat?: number | null
          lng?: number | null
          name: string
          phone: string
          pincode: string
          state: string
          updated_at?: string | null
          use_count?: number | null
          user_id: string
        }
        Update: {
          address?: string
          city?: string
          created_at?: string | null
          district?: string | null
          flat_no?: string | null
          id?: string
          label?: string | null
          lat?: number | null
          lng?: number | null
          name?: string
          phone?: string
          pincode?: string
          state?: string
          updated_at?: string | null
          use_count?: number | null
          user_id?: string
        }
        Relationships: []
      }
      shadowfax_pincodes: {
        Row: {
          city: string | null
          created_at: string | null
          hub: string | null
          id: string
          is_active: boolean | null
          pincode: string
          pod: string | null
          region: string | null
          state: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          created_at?: string | null
          hub?: string | null
          id?: string
          is_active?: boolean | null
          pincode: string
          pod?: string | null
          region?: string | null
          state?: string | null
        }
        Update: {
          city?: string | null
          created_at?: string | null
          hub?: string | null
          id?: string
          is_active?: boolean | null
          pincode?: string
          pod?: string | null
          region?: string | null
          state?: string | null
        }
        Relationships: []
      }
      shipment_history: {
        Row: {
          actual_days: number | null
          booking_date: string | null
          courier_id: string
          created_at: string | null
          delivered_date: string | null
          destination_pincode: string
          id: string
          origin_pincode: string
          predicted_confidence: number | null
          predicted_days: number | null
          price_paid: number | null
          user_id: string | null
          weight_kg: number | null
        }
        ComputedFields: never
        Insert: {
          actual_days?: number | null
          booking_date?: string | null
          courier_id: string
          created_at?: string | null
          delivered_date?: string | null
          destination_pincode: string
          id?: string
          origin_pincode: string
          predicted_confidence?: number | null
          predicted_days?: number | null
          price_paid?: number | null
          user_id?: string | null
          weight_kg?: number | null
        }
        Update: {
          actual_days?: number | null
          booking_date?: string | null
          courier_id?: string
          created_at?: string | null
          delivered_date?: string | null
          destination_pincode?: string
          id?: string
          origin_pincode?: string
          predicted_confidence?: number | null
          predicted_days?: number | null
          price_paid?: number | null
          user_id?: string | null
          weight_kg?: number | null
        }
        Relationships: []
      }
      shipment_status_events: {
        Row: {
          awb: string | null
          booking_id: string | null
          courier_name: string | null
          created_at: string
          dedupe_key: string
          event_time: string
          id: string
          normalized_status: string
          partner_key: string | null
          previous_status: string | null
          raw_code: string | null
          raw_payload: NonNullable<Json>
          raw_status: string | null
          source: string
        }
        ComputedFields: never
        Insert: {
          awb?: string | null
          booking_id?: string | null
          courier_name?: string | null
          created_at?: string
          dedupe_key: string
          event_time?: string
          id?: string
          normalized_status: string
          partner_key?: string | null
          previous_status?: string | null
          raw_code?: string | null
          raw_payload?: NonNullable<Json>
          raw_status?: string | null
          source?: string
        }
        Update: {
          awb?: string | null
          booking_id?: string | null
          courier_name?: string | null
          created_at?: string
          dedupe_key?: string
          event_time?: string
          id?: string
          normalized_status?: string
          partner_key?: string | null
          previous_status?: string | null
          raw_code?: string | null
          raw_payload?: NonNullable<Json>
          raw_status?: string | null
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "shipment_status_events_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      sms_logs: {
        Row: {
          attempt_count: number
          awb: string | null
          booking_id: string | null
          courier_name: string | null
          created_at: string
          dedupe_key: string | null
          event_key: string
          id: string
          is_test: boolean
          message_preview: string | null
          next_retry_at: string | null
          normalized_status: string | null
          provider_response: Json | null
          raw_status: string | null
          reason: string | null
          sent_at: string | null
          status: string
          status_event_id: string | null
          template_id: string | null
          to_phone: string | null
          updated_at: string
          variables: string[]
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          awb?: string | null
          booking_id?: string | null
          courier_name?: string | null
          created_at?: string
          dedupe_key?: string | null
          event_key: string
          id?: string
          is_test?: boolean
          message_preview?: string | null
          next_retry_at?: string | null
          normalized_status?: string | null
          provider_response?: Json | null
          raw_status?: string | null
          reason?: string | null
          sent_at?: string | null
          status: string
          status_event_id?: string | null
          template_id?: string | null
          to_phone?: string | null
          updated_at?: string
          variables?: string[]
        }
        Update: {
          attempt_count?: number
          awb?: string | null
          booking_id?: string | null
          courier_name?: string | null
          created_at?: string
          dedupe_key?: string | null
          event_key?: string
          id?: string
          is_test?: boolean
          message_preview?: string | null
          next_retry_at?: string | null
          normalized_status?: string | null
          provider_response?: Json | null
          raw_status?: string | null
          reason?: string | null
          sent_at?: string | null
          status?: string
          status_event_id?: string | null
          template_id?: string | null
          to_phone?: string | null
          updated_at?: string
          variables?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "sms_logs_status_event_id_fkey"
            columns: ["status_event_id"]
            isOneToOne: false
            referencedRelation: "shipment_status_events"
            referencedColumns: ["id"]
          },
        ]
      }
      sms_templates: {
        Row: {
          created_at: string
          description: string | null
          enabled: boolean
          event_key: string
          id: string
          label: string
          recipients: string[]
          send_to_customer: boolean
          template_id: string
          template_name: string
          trigger_statuses: string[]
          updated_at: string
          updated_by: string | null
          variables: string[]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          enabled?: boolean
          event_key: string
          id?: string
          label: string
          recipients?: string[]
          send_to_customer?: boolean
          template_id?: string
          template_name?: string
          trigger_statuses?: string[]
          updated_at?: string
          updated_by?: string | null
          variables?: string[]
        }
        Update: {
          created_at?: string
          description?: string | null
          enabled?: boolean
          event_key?: string
          id?: string
          label?: string
          recipients?: string[]
          send_to_customer?: boolean
          template_id?: string
          template_name?: string
          trigger_statuses?: string[]
          updated_at?: string
          updated_by?: string | null
          variables?: string[]
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          booking_id: string | null
          category: string
          created_at: string
          description: string | null
          id: string
          priority: string
          resolved_at: string | null
          status: string
          subject: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          booking_id?: string | null
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          priority?: string
          resolved_at?: string | null
          status?: string
          subject: string
          updated_at?: string
          user_id: string
        }
        Update: {
          assigned_to?: string | null
          booking_id?: string | null
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          priority?: string
          resolved_at?: string | null
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      system_settings: {
        Row: {
          created_at: string
          description: string | null
          id: string
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      ticket_messages: {
        Row: {
          created_at: string
          id: string
          message: string
          sender_id: string
          sender_type: string
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          sender_id: string
          sender_type?: string
          ticket_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          sender_id?: string
          sender_type?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_transactions: {
        Row: {
          amount: number
          balance_after: number
          booking_id: string | null
          business_account_id: string
          created_at: string
          created_by: string | null
          created_by_email: string | null
          id: string
          idempotency_key: string | null
          note: string | null
          payment_id: string | null
          razorpay_order_id: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          balance_after: number
          booking_id?: string | null
          business_account_id: string
          created_at?: string
          created_by?: string | null
          created_by_email?: string | null
          id?: string
          idempotency_key?: string | null
          note?: string | null
          payment_id?: string | null
          razorpay_order_id?: string | null
          type: string
        }
        Update: {
          amount?: number
          balance_after?: number
          booking_id?: string | null
          business_account_id?: string
          created_at?: string
          created_by?: string | null
          created_by_email?: string | null
          id?: string
          idempotency_key?: string | null
          note?: string | null
          payment_id?: string | null
          razorpay_order_id?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_transactions_business_account_id_fkey"
            columns: ["business_account_id"]
            isOneToOne: false
            referencedRelation: "business_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      xpressbees_pincodes: {
        Row: {
          city: string | null
          created_at: string | null
          id: string
          is_active: boolean | null
          is_cod: boolean | null
          is_pickup: boolean | null
          is_prepaid: boolean | null
          pincode: string
          state: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_cod?: boolean | null
          is_pickup?: boolean | null
          is_prepaid?: boolean | null
          pincode: string
          state?: string | null
        }
        Update: {
          city?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_cod?: boolean | null
          is_pickup?: boolean | null
          is_prepaid?: boolean | null
          pincode?: string
          state?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      profiles_safe: {
        Row: {
          created_at: string | null
          doc_number: string | null
          doc_type: string | null
          email: string | null
          full_name: string | null
          id: string | null
          kyc_completed_at: string | null
          kyc_status: string | null
          phone: string | null
          preferred_language: string | null
          promo_notifications: boolean | null
          sms_notifications: boolean | null
          status: string | null
          theme_preference: string | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          doc_number?: never
          doc_type?: string | null
          email?: string | null
          full_name?: string | null
          id?: string | null
          kyc_completed_at?: string | null
          kyc_status?: string | null
          phone?: string | null
          preferred_language?: string | null
          promo_notifications?: boolean | null
          sms_notifications?: boolean | null
          status?: string | null
          theme_preference?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          doc_number?: never
          doc_type?: string | null
          email?: string | null
          full_name?: string | null
          id?: string | null
          kyc_completed_at?: string | null
          kyc_status?: string | null
          phone?: string | null
          preferred_language?: string | null
          promo_notifications?: boolean | null
          sms_notifications?: boolean | null
          status?: string | null
          theme_preference?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      b2b_resolve_month: {
        Args: { _business_id: string; _version_id: string }
        Returns: Json
      }
      can_manage_cms: { Args: { _user_id: string }; Returns: boolean }
      claim_feedback_campaign_batch: {
        Args: { p_batch_size?: number; p_campaign_id: string }
        Returns: {
          attempt_count: number
          available_at: string
          booking_id: string
          campaign_id: string
          channels: string[]
          created_at: string
          id: string
          invitation_id: string | null
          last_error: string | null
          locked_at: string | null
          order_reference: string
          processed_at: string | null
          recipient_masked: string
          recipient_name: string
          started_at: string | null
          status: string
          survey_id: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "feedback_campaign_recipients"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      generate_canonical_url: {
        Args: { content_slug: string; content_type: string }
        Returns: string
      }
      get_admin_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["admin_role"]
      }
      get_business_account_id: { Args: { _user_id: string }; Returns: string }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      is_business_user: { Args: { _user_id: string }; Returns: boolean }
      is_operations: { Args: { _user_id: string }; Returns: boolean }
      is_super_admin: { Args: { _user_id: string }; Returns: boolean }
      mask_doc_number: { Args: { doc: string }; Returns: string }
      merchant_api_consume_rate_limit: {
        Args: { _api_key_id: string; _limit: number }
        Returns: Json
      }
      record_feedback_invitation_open: {
        Args: { p_invitation_id: string }
        Returns: {
          last_opened_at: string
          open_count: number
          opened_at: string
        }[]
      }
      refresh_feedback_campaign_counts: {
        Args: { p_campaign_id: string }
        Returns: {
          audience_summary: NonNullable<Json>
          batch_size: number
          channels: string[]
          completed_at: string | null
          created_at: string
          created_by: string
          failed_count: number
          id: string
          name: string
          processing_started_at: string | null
          requested_count: number
          sent_count: number
          skipped_count: number
          status: string
          survey_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "feedback_campaigns"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      submit_feedback_response: {
        Args: {
          p_answers: Json
          p_client_elapsed_ms: number
          p_invitation_id: string
          p_nps_score: number
          p_overall_rating: number
          p_source: string
          p_submission_fingerprint: string
        }
        Returns: number
      }
      wallet_apply: {
        Args: {
          _actor?: string
          _actor_email?: string
          _amount: number
          _booking_id?: string
          _business_account_id: string
          _idempotency_key?: string
          _note?: string
          _payment_id?: string
          _razorpay_order_id?: string
          _type: string
        }
        Returns: Json
      }
    }
    Enums: {
      admin_role: "super_admin" | "support" | "cms_editor" | "operations"
      cms_content_status: "draft" | "published" | "scheduled"
      cms_content_type: "post" | "page" | "faq" | "partner"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      admin_role: ["super_admin", "support", "cms_editor", "operations"],
      cms_content_status: ["draft", "published", "scheduled"],
      cms_content_type: ["post", "page", "faq", "partner"],
    },
  },
} as const
