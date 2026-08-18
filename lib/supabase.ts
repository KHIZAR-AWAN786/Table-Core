import { createClient } from "@supabase/supabase-js";
import {
  CartProduct,
  OrderCustomerInfo,
  OrderStatus,
  PaymentMethod,
  PaymentSource,
  PaymentTransaction,
  SupabaseOrder,
  SupabaseOrderItem,
} from "@/types/cart";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "";

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseKey) &&
  !supabaseUrl.includes("your-supabase-project-id");

export const supabase = createClient(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseKey || "placeholder-key"
);

/**
 * Creates a real order in Supabase database public.orders and public.order_items
 */
export async function createSupabaseOrder(
  customer: OrderCustomerInfo,
  items: CartProduct[],
  subtotal: number,
  total: number
): Promise<SupabaseOrder> {
  if (!isSupabaseConfigured) {
    const errorMsg =
      "Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) are missing or invalid.";
    console.error("ORDER CREATION FAILED:", errorMsg);
    throw new Error(errorMsg);
  }

  // Generate 4-digit order number e.g. #4431
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const orderNumber = `#${randomNum}`;

  const dbOrderType = customer.orderType === "Dine In" || customer.orderType === "DINE_IN" ? "DINE_IN" : "TAKEAWAY";

  const orderPayload = {
    order_number: orderNumber,
    table_number: customer.tableNumber || null,
    order_type: dbOrderType,
    customer_name: customer.name,
    customer_phone: customer.phone,
    notes: customer.notes || null,
    status: "NEW" as OrderStatus,
    payment_status: "unpaid",
    amount_paid: 0,
    payment_source: "manual",
    subtotal,
    total,
  };

  console.log("Creating order...", orderPayload);

  // 1. Insert order record into `public.orders`
  const { data: orderData, error: orderError } = await supabase
    .from("orders")
    .insert([orderPayload])
    .select()
    .single();

  if (orderError || !orderData) {
    console.error("ORDER CREATION FAILED:", orderError);
    throw new Error(
      orderError?.message || "Failed to insert order into database."
    );
  }

  console.log("Order created:", orderData);

  // 2. Prepare line items for `public.order_items` using orderData.id
  const orderItemsPayload = items.map((item) => ({
    order_id: orderData.id,
    product_id: String(item.id),
    product_name: item.title,
    quantity: item.quantity,
    unit_price: item.numericPrice,
    line_total: item.numericPrice * item.quantity,
    station: "Kitchen",
    status: "NEW" as OrderStatus,
  }));

  console.log("Creating order items...", orderItemsPayload);

  // 3. Insert line items into `public.order_items`
  const { data: orderItemsData, error: itemsError } = await supabase
    .from("order_items")
    .insert(orderItemsPayload)
    .select();

  if (itemsError) {
    console.error("ORDER ITEMS CREATION FAILED:", itemsError);
    // Rollback created order to prevent orphaned records
    console.log("Rolling back created order...", orderData.id);
    await supabase.from("orders").delete().eq("id", orderData.id);
    throw new Error(
      `Failed to insert order line items: ${itemsError.message}`
    );
  }

  console.log("Order items created:", orderItemsData);

  return {
    ...orderData,
    order_items: orderItemsData as SupabaseOrderItem[],
    payment_transactions: [],
  };
}

/**
 * Fetches all orders with their associated order items and payment transactions from Supabase
 */
export async function fetchSupabaseOrders(): Promise<SupabaseOrder[]> {
  if (!isSupabaseConfigured) return [];

  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*), payment_transactions(*)")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching Supabase orders:", error);
    return [];
  }

  return data as SupabaseOrder[];
}

/**
 * Updates the status of an order in Supabase
 */
export async function updateSupabaseOrderStatus(
  orderId: string,
  newStatus: OrderStatus
): Promise<boolean> {
  if (!isSupabaseConfigured) return false;

  const { error } = await supabase
    .from("orders")
    .update({ status: newStatus })
    .eq("id", orderId);

  if (error) {
    console.error("Error updating order status in Supabase:", error);
    return false;
  }

  return true;
}

export interface RecordPaymentParams {
  orderId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentSource?: PaymentSource;
  paymentReference?: string;
  notes?: string;
  staffId?: string;
}

/**
 * Records a payment for an order with full validation and payment transaction ledger updates.
 */
export async function recordOrderPayment({
  orderId,
  amount,
  paymentMethod,
  paymentSource = "manual",
  paymentReference,
  notes,
  staffId,
}: RecordPaymentParams): Promise<SupabaseOrder> {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase is not configured.");
  }

  // 1. Fetch current order & its transactions
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("*, payment_transactions(*)")
    .eq("id", orderId)
    .single();

  if (orderError || !order) {
    throw new Error(orderError?.message || "Order not found.");
  }

  const orderTotal = Number(order.total) || 0;
  const currentPaid = Number(order.amount_paid) || 0;
  const remainingBalance = Math.max(0, orderTotal - currentPaid);

  // Validation Rules (Section 11)
  if (isNaN(amount) || amount <= 0) {
    throw new Error("Payment amount must be greater than 0.");
  }

  if (amount > remainingBalance + 0.01) {
    throw new Error(
      `Payment amount (PKR ${amount}) exceeds remaining balance of PKR ${remainingBalance.toLocaleString()}.`
    );
  }

  if (!paymentMethod) {
    throw new Error("A payment method (Cash, Card, Online, Other) is required.");
  }

  const newTotalPaid = currentPaid + amount;
  let newPaymentStatus: "unpaid" | "partially_paid" | "paid" = "unpaid";

  if (Math.abs(newTotalPaid - orderTotal) < 0.01 || newTotalPaid >= orderTotal) {
    newPaymentStatus = "paid";
  } else if (newTotalPaid > 0) {
    newPaymentStatus = "partially_paid";
  }

  const nowIso = new Date().toISOString();

  // 2. Insert transaction entry in payment_transactions table
  const transactionPayload = {
    order_id: orderId,
    amount,
    payment_method: paymentMethod,
    payment_source: paymentSource,
    payment_status: "paid",
    payment_reference: paymentReference || null,
    notes: notes || null,
    recorded_by: staffId || null,
  };

  const { data: txData, error: txError } = await supabase
    .from("payment_transactions")
    .insert([transactionPayload])
    .select()
    .single();

  if (txError) {
    console.error("Failed to insert payment transaction:", txError);
    // If payment_transactions fails (e.g. table not created yet), we still log error
    // but try to update order summary if possible, or throw
    throw new Error(`Failed to record payment transaction: ${txError.message}`);
  }

  // 3. Update summary fields on orders table
  const orderUpdatePayload = {
    payment_status: newPaymentStatus,
    payment_method: paymentMethod,
    payment_source: paymentSource,
    amount_paid: newTotalPaid,
    paid_at: nowIso,
    payment_reference: paymentReference || order.payment_reference || null,
    payment_notes: notes || order.payment_notes || null,
    paid_by: staffId || order.paid_by || null,
  };

  const { data: updatedOrder, error: updateError } = await supabase
    .from("orders")
    .update(orderUpdatePayload)
    .eq("id", orderId)
    .select("*, order_items(*), payment_transactions(*)")
    .single();

  if (updateError || !updatedOrder) {
    throw new Error(updateError?.message || "Failed to update order payment status.");
  }

  return updatedOrder as SupabaseOrder;
}

/**
 * Fetches all payment transactions for a given order ID
 */
export async function fetchPaymentTransactions(
  orderId: string
): Promise<PaymentTransaction[]> {
  if (!isSupabaseConfigured) return [];

  const { data, error } = await supabase
    .from("payment_transactions")
    .select("*")
    .eq("order_id", orderId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error fetching payment transactions:", error);
    return [];
  }

  return data as PaymentTransaction[];
}

/**
 * Admin action to mark a transaction as REFUNDED or VOIDED and update order totals
 */
export async function refundOrVoidPaymentTransaction(
  transactionId: string,
  action: "refunded" | "voided"
): Promise<boolean> {
  if (!isSupabaseConfigured) return false;

  // 1. Fetch target transaction
  const { data: tx, error: txFetchError } = await supabase
    .from("payment_transactions")
    .select("*")
    .eq("id", transactionId)
    .single();

  if (txFetchError || !tx) {
    console.error("Transaction not found:", txFetchError);
    return false;
  }

  // 2. Update transaction status
  const { error: txUpdateError } = await supabase
    .from("payment_transactions")
    .update({ payment_status: action })
    .eq("id", transactionId);

  if (txUpdateError) {
    console.error("Error updating transaction status:", txUpdateError);
    return false;
  }

  // 3. Recalculate total valid paid amount for order
  const { data: allTxs } = await supabase
    .from("payment_transactions")
    .select("*")
    .eq("order_id", tx.order_id);

  const activeTxs = (allTxs || []).filter((t) => t.payment_status === "paid");
  const newTotalPaid = activeTxs.reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const { data: order } = await supabase
    .from("orders")
    .select("total")
    .eq("id", tx.order_id)
    .single();

  const orderTotal = Number(order?.total || 0);

  let newPaymentStatus: "unpaid" | "partially_paid" | "paid" | "refunded" | "voided" = "unpaid";
  if (newTotalPaid === 0) {
    newPaymentStatus = action === "refunded" ? "refunded" : "voided";
  } else if (newTotalPaid >= orderTotal) {
    newPaymentStatus = "paid";
  } else {
    newPaymentStatus = "partially_paid";
  }

  // Update order record
  await supabase
    .from("orders")
    .update({
      amount_paid: newTotalPaid,
      payment_status: newPaymentStatus,
    })
    .eq("id", tx.order_id);

  return true;
}

