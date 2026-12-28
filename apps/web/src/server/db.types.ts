
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "dining_tables": {
                  Row: {
                    "code": string,"id": string,"is_active": boolean,"label": string,"restaurant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "code"?: string,"id"?: string,"is_active"?: boolean,"label": string,"restaurant_id": string
                  }
                  Update: {
                    "code"?: string,"id"?: string,"is_active"?: boolean,"label"?: string,"restaurant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "dining_tables_restaurant_id_fkey"
      columns: ["restaurant_id"]
isOneToOne: false
      referencedRelation: "restaurants"
      referencedColumns: ["id"]
    }
                  ]
                },"memberships": {
                  Row: {
                    "restaurant_id": string,"role": Database["public"]['Enums']["staff_role"],"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "restaurant_id": string,"role": Database["public"]['Enums']["staff_role"],"user_id": string
                  }
                  Update: {
                    "restaurant_id"?: string,"role"?: Database["public"]['Enums']["staff_role"],"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "memberships_restaurant_id_fkey"
      columns: ["restaurant_id"]
isOneToOne: false
      referencedRelation: "restaurants"
      referencedColumns: ["id"]
    }
                  ]
                },"menu_categories": {
                  Row: {
                    "id": string,"name": string,"position": number,"restaurant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"name": string,"position"?: number,"restaurant_id": string
                  }
                  Update: {
                    "id"?: string,"name"?: string,"position"?: number,"restaurant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "menu_categories_restaurant_id_fkey"
      columns: ["restaurant_id"]
isOneToOne: false
      referencedRelation: "restaurants"
      referencedColumns: ["id"]
    }
                  ]
                },"menu_items": {
                  Row: {
                    "category_id": string,"description": string,"id": string,"is_sold_out": boolean,"name": string,"photo_url": string | null,"position": number,"price_centavos": number,"restaurant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id": string,"description"?: string,"id"?: string,"is_sold_out"?: boolean,"name": string,"photo_url"?: string | null,"position"?: number,"price_centavos": number,"restaurant_id": string
                  }
                  Update: {
                    "category_id"?: string,"description"?: string,"id"?: string,"is_sold_out"?: boolean,"name"?: string,"photo_url"?: string | null,"position"?: number,"price_centavos"?: number,"restaurant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "menu_items_restaurant_id_category_id_fkey"
      columns: ["restaurant_id","category_id"]
isOneToOne: false
      referencedRelation: "menu_categories"
      referencedColumns: ["restaurant_id","id"]
    },{
      foreignKeyName: "menu_items_restaurant_id_fkey"
      columns: ["restaurant_id"]
isOneToOne: false
      referencedRelation: "restaurants"
      referencedColumns: ["id"]
    }
                  ]
                },"option_groups": {
                  Row: {
                    "id": string,"max_choices": number,"menu_item_id": string,"min_choices": number,"name": string,"position": number,"restaurant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"max_choices"?: number,"menu_item_id": string,"min_choices"?: number,"name": string,"position"?: number,"restaurant_id": string
                  }
                  Update: {
                    "id"?: string,"max_choices"?: number,"menu_item_id"?: string,"min_choices"?: number,"name"?: string,"position"?: number,"restaurant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "option_groups_restaurant_id_fkey"
      columns: ["restaurant_id"]
isOneToOne: false
      referencedRelation: "restaurants"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "option_groups_restaurant_id_menu_item_id_fkey"
      columns: ["restaurant_id","menu_item_id"]
isOneToOne: false
      referencedRelation: "menu_items"
      referencedColumns: ["restaurant_id","id"]
    }
                  ]
                },"options": {
                  Row: {
                    "id": string,"name": string,"option_group_id": string,"position": number,"price_centavos": number,"restaurant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"name": string,"option_group_id": string,"position"?: number,"price_centavos"?: number,"restaurant_id": string
                  }
                  Update: {
                    "id"?: string,"name"?: string,"option_group_id"?: string,"position"?: number,"price_centavos"?: number,"restaurant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "options_restaurant_id_fkey"
      columns: ["restaurant_id"]
isOneToOne: false
      referencedRelation: "restaurants"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "options_restaurant_id_option_group_id_fkey"
      columns: ["restaurant_id","option_group_id"]
isOneToOne: false
      referencedRelation: "option_groups"
      referencedColumns: ["restaurant_id","id"]
    }
                  ]
                },"order_events": {
                  Row: {
                    "changed_by": string | null,"created_at": string,"id": number,"order_id": string,"restaurant_id": string,"status": Database["public"]['Enums']["order_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "changed_by"?: string | null,"created_at"?: string,"id"?: never,"order_id": string,"restaurant_id": string,"status": Database["public"]['Enums']["order_status"]
                  }
                  Update: {
                    "changed_by"?: string | null,"created_at"?: string,"id"?: never,"order_id"?: string,"restaurant_id"?: string,"status"?: Database["public"]['Enums']["order_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_events_restaurant_id_order_id_fkey"
      columns: ["restaurant_id","order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["restaurant_id","id"]
    }
                  ]
                },"order_items": {
                  Row: {
                    "discounted_quantity": number,"id": string,"menu_item_id": string | null,"name": string,"note": string,"options": NonNullable<Json>,"order_id": string,"quantity": number,"restaurant_id": string,"unit_price_centavos": number
                  }
                  ComputedFields: never
                  Insert: {
                    "discounted_quantity"?: number,"id"?: string,"menu_item_id"?: string | null,"name": string,"note": string,"options": NonNullable<Json>,"order_id": string,"quantity": number,"restaurant_id": string,"unit_price_centavos": number
                  }
                  Update: {
                    "discounted_quantity"?: number,"id"?: string,"menu_item_id"?: string | null,"name"?: string,"note"?: string,"options"?: NonNullable<Json>,"order_id"?: string,"quantity"?: number,"restaurant_id"?: string,"unit_price_centavos"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_items_restaurant_id_menu_item_id_fkey"
      columns: ["restaurant_id","menu_item_id"]
isOneToOne: false
      referencedRelation: "menu_items"
      referencedColumns: ["restaurant_id","id"]
    },{
      foreignKeyName: "order_items_restaurant_id_order_id_fkey"
      columns: ["restaurant_id","order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["restaurant_id","id"]
    }
                  ]
                },"orders": {
                  Row: {
                    "business_date": string,"checkout_key": string,"code": string,"created_at": string,"discount_centavos": number,"id": string,"number": number,"paid_at": string | null,"payment_method": Database["public"]['Enums']["payment_method"],"refund_needed": boolean,"restaurant_id": string,"status": Database["public"]['Enums']["order_status"],"table_id": string,"table_label": string,"total_centavos": number,"wants_discount": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "business_date": string,"checkout_key": string,"code"?: string,"created_at"?: string,"discount_centavos"?: number,"id"?: string,"number": number,"paid_at"?: string | null,"payment_method": Database["public"]['Enums']["payment_method"],"refund_needed"?: boolean,"restaurant_id": string,"status"?: Database["public"]['Enums']["order_status"],"table_id": string,"table_label": string,"total_centavos": number,"wants_discount"?: boolean
                  }
                  Update: {
                    "business_date"?: string,"checkout_key"?: string,"code"?: string,"created_at"?: string,"discount_centavos"?: number,"id"?: string,"number"?: number,"paid_at"?: string | null,"payment_method"?: Database["public"]['Enums']["payment_method"],"refund_needed"?: boolean,"restaurant_id"?: string,"status"?: Database["public"]['Enums']["order_status"],"table_id"?: string,"table_label"?: string,"total_centavos"?: number,"wants_discount"?: boolean
                  }
                  Relationships: [
                    {
      foreignKeyName: "orders_restaurant_id_fkey"
      columns: ["restaurant_id"]
isOneToOne: false
      referencedRelation: "restaurants"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_restaurant_id_table_id_fkey"
      columns: ["restaurant_id","table_id"]
isOneToOne: false
      referencedRelation: "dining_tables"
      referencedColumns: ["restaurant_id","id"]
    }
                  ]
                },"restaurants": {
                  Row: {
                    "cover_path": string | null,"main_color": string,"second_color": string,"handover": Database["public"]['Enums']["handover"],"id": string,"is_active": boolean,"is_vat_registered": boolean,"logo_path": string | null,"name": string,"slug": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cover_path"?: string | null,"main_color"?: string,"second_color"?: string,"handover"?: Database["public"]['Enums']["handover"],"id"?: string,"is_active"?: boolean,"is_vat_registered": boolean,"logo_path"?: string | null,"name": string,"slug": string
                  }
                  Update: {
                    "cover_path"?: string | null,"main_color"?: string,"second_color"?: string,"handover"?: Database["public"]['Enums']["handover"],"id"?: string,"is_active"?: boolean,"is_vat_registered"?: boolean,"logo_path"?: string | null,"name"?: string,"slug"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "apply_discount":
{ Args: { "p_order_id": string,"p_quantities": Json }; Returns: undefined
                           },
"cancel_unpaid_orders":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"confirm_refund":
{ Args: { "p_order_id": string }; Returns: undefined
                           },
"list_staff":
{ Args: { "p_restaurant_id": string }; Returns: {
              "email": string,"role": Database["public"]['Enums']["staff_role"],"user_id": string
            }[]
                           },
"order_menu":
{ Args: { "p_ids": (string)[] }; Returns: undefined
                           },
"place_order":
{ Args: { "p_checkout_key": string,"p_lines": Json,"p_payment_method": Database["public"]['Enums']["payment_method"],"p_restaurant_id": string,"p_table_id": string,"p_total_centavos": number,"p_wants_discount": boolean }; Returns: {
              "business_date": string,
"checkout_key": string,
"code": string,
"created_at": string,
"discount_centavos": number,
"id": string,
"number": number,
"paid_at": string | null,
"payment_method": Database["public"]['Enums']["payment_method"],
"refund_needed": boolean,
"restaurant_id": string,
"status": Database["public"]['Enums']["order_status"],
"table_id": string,
"table_label": string,
"total_centavos": number,
"wants_discount": boolean
            }
                          SetofOptions: {
        from: "*"
        to: "orders"
        isOneToOne: true
        isSetofReturn: false
      } },
"save_menu_item":
{ Args: { "p_item": Json }; Returns: undefined
                           },
"set_order_status":
{ Args: { "p_order_id": string,"p_status": Database["public"]['Enums']["order_status"] }; Returns: {
              "business_date": string,
"checkout_key": string,
"code": string,
"created_at": string,
"discount_centavos": number,
"id": string,
"number": number,
"paid_at": string | null,
"payment_method": Database["public"]['Enums']["payment_method"],
"refund_needed": boolean,
"restaurant_id": string,
"status": Database["public"]['Enums']["order_status"],
"table_id": string,
"table_label": string,
"total_centavos": number,
"wants_discount": boolean
            }
                          SetofOptions: {
        from: "*"
        to: "orders"
        isOneToOne: true
        isSetofReturn: false
      } },
"set_sold_out":
{ Args: { "p_is_sold_out": boolean,"p_menu_item_id": string }; Returns: undefined
                           }
          }
          Enums: {
            "handover": "table"|"number","order_status": "awaiting_payment"|"in_kitchen"|"ready"|"done"|"cancelled","payment_method": "online"|"cash","staff_role": "owner"|"cashier"|"kitchen"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "handover": ["table", "number"],"order_status": ["awaiting_payment", "in_kitchen", "ready", "done", "cancelled"],"payment_method": ["online", "cash"],"staff_role": ["owner", "cashier", "kitchen"]
          }
        }
} as const
