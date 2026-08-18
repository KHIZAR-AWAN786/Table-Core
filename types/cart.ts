export type OrderType = "Dine In" | "Takeaway" | "DINE_IN" | "TAKEAWAY";

export type OrderStatus =
  | "NEW"
  | "ACCEPTED"
  | "PREPARING"
  | "READY"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus =
  | "unpaid"
  | "partially_paid"
  | "paid"
  | "refunded"
  | "voided"
  | "UNPAID"
  | "PARTIALLY_PAID"
  | "PAID"
  | "REFUNDED"
  | "VOIDED";

export type PaymentMethod = "cash" | "card" | "online" | "other";

export type PaymentSource = "manual" | "online";

export interface PaymentTransaction {
  id: string;
  order_id: string;
  amount: number;
  payment_method: PaymentMethod;
  payment_source: PaymentSource;
  payment_status: "paid" | "refunded" | "voided";
  payment_reference?: string | null;
  notes?: string | null;
  recorded_by?: string | null;
  created_at: string;
  staff_profile?: {
    full_name?: string;
  };
}

export interface CartProduct {
  id: string | number;
  title: string;
  price: string;
  numericPrice: number;
  image: string;
  quantity: number;
}

export interface OrderCustomerInfo {
  name: string;
  phone: string;
  orderType: OrderType;
  tableNumber?: string;
  notes?: string;
}

export interface SupabaseOrderItem {
  id?: string;
  order_id?: string;
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  station?: string;
  status: OrderStatus;
  created_at?: string;
}

export interface SupabaseOrder {
  id: string;
  order_number: string;
  table_number?: string | null;
  order_type: "DINE_IN" | "TAKEAWAY";
  customer_name: string;
  customer_phone: string;
  notes?: string | null;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method?: PaymentMethod | null;
  payment_source?: PaymentSource | null;
  amount_paid?: number;
  paid_at?: string | null;
  payment_reference?: string | null;
  payment_notes?: string | null;
  paid_by?: string | null;
  subtotal: number;
  total: number;
  created_at: string;
  order_items?: SupabaseOrderItem[];
  payment_transactions?: PaymentTransaction[];
}

export interface PlacedOrder {
  orderNumber: string;
  customer: OrderCustomerInfo;
  items: CartProduct[];
  subtotal: number;
  total: number;
  createdAt: string;
  dbId?: string;
}

