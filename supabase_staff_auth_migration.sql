-- ==============================================================================
-- TABLECORE - STAFF AUTHENTICATION & RBAC MIGRATION SCRIPT
-- Execute this script in your Supabase SQL Editor (https://app.supabase.com)
-- ==============================================================================

-- 1. Create STAFF_PROFILES Table linked to auth.users
CREATE TABLE IF NOT EXISTS public.staff_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'reception', 'kitchen')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create Security Definer Helper Function to Retrieve Staff Role Safely
CREATE OR REPLACE FUNCTION public.get_my_staff_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.staff_profiles WHERE id = auth.uid() LIMIT 1;
$$;

-- 3. Enable Row Level Security (RLS) on staff_profiles
ALTER TABLE public.staff_profiles ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies for staff_profiles
DROP POLICY IF EXISTS "Staff can view own profile" ON public.staff_profiles;
CREATE POLICY "Staff can view own profile" 
  ON public.staff_profiles 
  FOR SELECT 
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Admins can view all staff profiles" ON public.staff_profiles;
CREATE POLICY "Admins can view all staff profiles" 
  ON public.staff_profiles 
  FOR SELECT 
  USING (public.get_my_staff_role() = 'admin');

-- 5. RLS Policies for ORDERS (Preserves Customer Order Placement & Staff Access)
-- Customer Order Creation Policy (Anonymous / Public Insert)
DROP POLICY IF EXISTS "Allow customer insert on orders" ON public.orders;
DROP POLICY IF EXISTS "Allow public insert on orders" ON public.orders;
CREATE POLICY "Allow public insert on orders" 
  ON public.orders 
  FOR INSERT 
  WITH CHECK (true);

-- Orders Selection Policy (Staff Roles + Customer Insert Return)
DROP POLICY IF EXISTS "Allow staff and public select on orders" ON public.orders;
DROP POLICY IF EXISTS "Allow public select on orders" ON public.orders;
CREATE POLICY "Allow staff and public select on orders" 
  ON public.orders 
  FOR SELECT 
  USING (
    public.get_my_staff_role() IN ('admin', 'reception', 'kitchen')
    OR (auth.role() = 'anon')
    OR (auth.role() = 'authenticated')
  );

-- Orders Update Policy (Staff Roles Only)
DROP POLICY IF EXISTS "Allow staff update on orders" ON public.orders;
DROP POLICY IF EXISTS "Allow public update on orders" ON public.orders;
CREATE POLICY "Allow staff update on orders" 
  ON public.orders 
  FOR UPDATE 
  USING (
    public.get_my_staff_role() IN ('admin', 'reception', 'kitchen')
  );

-- 6. RLS Policies for ORDER_ITEMS
DROP POLICY IF EXISTS "Allow customer insert on order_items" ON public.order_items;
DROP POLICY IF EXISTS "Allow public insert on order_items" ON public.order_items;
CREATE POLICY "Allow public insert on order_items" 
  ON public.order_items 
  FOR INSERT 
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow staff and public select on order_items" ON public.order_items;
DROP POLICY IF EXISTS "Allow public select on order_items" ON public.order_items;
CREATE POLICY "Allow staff and public select on order_items" 
  ON public.order_items 
  FOR SELECT 
  USING (
    public.get_my_staff_role() IN ('admin', 'reception', 'kitchen')
    OR (auth.role() = 'anon')
    OR (auth.role() = 'authenticated')
  );

DROP POLICY IF EXISTS "Allow staff update on order_items" ON public.order_items;
DROP POLICY IF EXISTS "Allow public update on order_items" ON public.order_items;
CREATE POLICY "Allow staff update on order_items" 
  ON public.order_items 
  FOR UPDATE 
  USING (
    public.get_my_staff_role() IN ('admin', 'reception', 'kitchen')
  );

-- ==============================================================================
-- INSTRUCTIONS TO CREATE YOUR FIRST STAFF ACCOUNTS:
-- ==============================================================================
-- Step 1: Go to Supabase Dashboard -> Authentication -> Users -> Click "Add User" -> "Create User"
--         Create email & password (e.g. reception@tablecore.com, kitchen@tablecore.com, admin@tablecore.com)
-- Step 2: Copy the generated User UID from the user table list.
-- Step 3: Run the following SQL in SQL Editor replacing '<USER_ID>' with the actual UUID:
--
-- INSERT INTO public.staff_profiles (id, full_name, role)
-- VALUES 
--   ('<RECEPTION_USER_UUID>', 'Reception Staff', 'reception'),
--   ('<KITCHEN_USER_UUID>', 'Kitchen Chef', 'kitchen'),
--   ('<ADMIN_USER_UUID>', 'Manager Admin', 'admin');
-- ==============================================================================
