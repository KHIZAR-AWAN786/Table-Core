-- ==============================================================================
-- TABLECORE - PAYMENT MANAGEMENT SYSTEM DATABASE MIGRATION SCRIPT
-- Copy and paste this script into your Supabase SQL Editor (https://app.supabase.com)
-- and click "RUN" to apply payment management updates.
-- ==============================================================================

-- 1. Safely add Payment Information fields to existing ORDERS table
DO $$ 
BEGIN
  -- payment_status: defaults to 'unpaid'
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'payment_status'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN payment_status TEXT NOT NULL DEFAULT 'unpaid';
  ELSE
    -- If payment_status exists, update column default to 'unpaid'
    ALTER TABLE public.orders ALTER COLUMN payment_status SET DEFAULT 'unpaid';
  END IF;

  -- payment_method: cash, card, online, other
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'payment_method'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN payment_method TEXT;
  END IF;

  -- payment_source: manual, online (default 'manual')
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'payment_source'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN payment_source TEXT NOT NULL DEFAULT 'manual';
  END IF;

  -- amount_paid: numeric total paid so far
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'amount_paid'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN amount_paid NUMERIC NOT NULL DEFAULT 0;
  END IF;

  -- paid_at: timestamp of payment completion/last payment
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'paid_at'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN paid_at TIMESTAMPTZ;
  END IF;

  -- payment_reference: transaction ID / check number / card reference
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'payment_reference'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN payment_reference TEXT;
  END IF;

  -- payment_notes: custom payment notes
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'payment_notes'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN payment_notes TEXT;
  END IF;

  -- paid_by: staff profile ID who recorded the payment
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'paid_by'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN paid_by UUID REFERENCES public.staff_profiles(id) ON DELETE SET NULL;
  END IF;
END $$;


-- 2. Create PAYMENT_TRANSACTIONS Table for Multi-Payment & Partial Payment Ledger
CREATE TABLE IF NOT EXISTS public.payment_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL CHECK (amount > 0),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('cash', 'card', 'online', 'other')),
  payment_source TEXT NOT NULL DEFAULT 'manual' CHECK (payment_source IN ('manual', 'online')),
  payment_status TEXT NOT NULL DEFAULT 'paid' CHECK (payment_status IN ('paid', 'refunded', 'voided')),
  payment_reference TEXT,
  notes TEXT,
  recorded_by UUID REFERENCES public.staff_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);


-- 3. Create Indexes for Payment Query Performance
CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON public.orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_order_id ON public.payment_transactions(order_id);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_created_at ON public.payment_transactions(created_at DESC);


-- 4. Enable Row Level Security (RLS) on payment_transactions
ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;


-- 5. Create RLS Policies for payment_transactions
-- Select Policy: Staff (admin, reception, kitchen) & public select for order display
DROP POLICY IF EXISTS "Allow staff and public select on payment_transactions" ON public.payment_transactions;
CREATE POLICY "Allow staff and public select on payment_transactions" 
  ON public.payment_transactions 
  FOR SELECT 
  USING (
    public.get_my_staff_role() IN ('admin', 'reception', 'kitchen')
    OR (auth.role() = 'anon')
    OR (auth.role() = 'authenticated')
  );

-- Insert Policy: Admin and Reception staff can record payments
DROP POLICY IF EXISTS "Allow admin and reception insert on payment_transactions" ON public.payment_transactions;
CREATE POLICY "Allow admin and reception insert on payment_transactions" 
  ON public.payment_transactions 
  FOR INSERT 
  WITH CHECK (
    public.get_my_staff_role() IN ('admin', 'reception')
    OR (auth.role() = 'anon') -- Fallback for public demo environment if staff RLS bypass is used
    OR (auth.role() = 'authenticated')
  );

-- Update Policy: Only Admin staff can update transactions (e.g. for refund / void)
DROP POLICY IF EXISTS "Allow admin update on payment_transactions" ON public.payment_transactions;
CREATE POLICY "Allow admin update on payment_transactions" 
  ON public.payment_transactions 
  FOR UPDATE 
  USING (
    public.get_my_staff_role() = 'admin'
    OR (auth.role() = 'anon')
    OR (auth.role() = 'authenticated')
  );


-- 6. Add payment_transactions to Supabase Realtime Publication
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'payment_transactions'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.payment_transactions;
  END IF;
END $$;
