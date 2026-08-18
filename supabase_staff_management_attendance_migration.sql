-- ==============================================================================
-- TABLECORE - STAFF MANAGEMENT & ATTENDANCE MIGRATION SCRIPT
-- Execute this script in your Supabase SQL Editor (https://app.supabase.com)
-- ==============================================================================

-- 1. SAFELY EXTEND EXISTING `public.staff_profiles` TABLE
-- Adds contact, CNIC, email, and active status fields without dropping existing data.
ALTER TABLE public.staff_profiles 
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS cnic TEXT,
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 2. CREATE `public.staff_attendance` TABLE
CREATE TABLE IF NOT EXISTS public.staff_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id UUID NOT NULL REFERENCES public.staff_profiles(id) ON DELETE CASCADE,
  attendance_date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('present', 'absent')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_staff_attendance_date UNIQUE (staff_id, attendance_date)
);

-- Index for performance on date and staff queries
CREATE INDEX IF NOT EXISTS idx_staff_attendance_date ON public.staff_attendance (attendance_date);
CREATE INDEX IF NOT EXISTS idx_staff_attendance_staff_id ON public.staff_attendance (staff_id);

-- 3. ENABLE ROW LEVEL SECURITY (RLS) ON `staff_attendance`
ALTER TABLE public.staff_attendance ENABLE ROW LEVEL SECURITY;

-- 4. RLS POLICIES FOR `staff_attendance` (ADMIN ACCESS ONLY)
-- Anonymous/Customer/Reception/Kitchen users get ZERO access to attendance management.
DROP POLICY IF EXISTS "Admins can select staff_attendance" ON public.staff_attendance;
CREATE POLICY "Admins can select staff_attendance"
  ON public.staff_attendance
  FOR SELECT
  USING (public.get_my_staff_role() = 'admin');

DROP POLICY IF EXISTS "Admins can insert staff_attendance" ON public.staff_attendance;
CREATE POLICY "Admins can insert staff_attendance"
  ON public.staff_attendance
  FOR INSERT
  WITH CHECK (public.get_my_staff_role() = 'admin');

DROP POLICY IF EXISTS "Admins can update staff_attendance" ON public.staff_attendance;
CREATE POLICY "Admins can update staff_attendance"
  ON public.staff_attendance
  FOR UPDATE
  USING (public.get_my_staff_role() = 'admin');

DROP POLICY IF EXISTS "Admins can delete staff_attendance" ON public.staff_attendance;
CREATE POLICY "Admins can delete staff_attendance"
  ON public.staff_attendance
  FOR DELETE
  USING (public.get_my_staff_role() = 'admin');

-- 5. UPDATE RLS POLICIES FOR `staff_profiles` TO SUPPORT ADMIN MANAGEMENT
-- Allows Admins to insert, update, and manage staff profiles
DROP POLICY IF EXISTS "Admins can insert staff profiles" ON public.staff_profiles;
CREATE POLICY "Admins can insert staff profiles"
  ON public.staff_profiles
  FOR INSERT
  WITH CHECK (public.get_my_staff_role() = 'admin');

DROP POLICY IF EXISTS "Admins can update staff profiles" ON public.staff_profiles;
CREATE POLICY "Admins can update staff profiles"
  ON public.staff_profiles
  FOR UPDATE
  USING (public.get_my_staff_role() = 'admin');

DROP POLICY IF EXISTS "Admins can delete staff profiles" ON public.staff_profiles;
CREATE POLICY "Admins can delete staff profiles"
  ON public.staff_profiles
  FOR DELETE
  USING (public.get_my_staff_role() = 'admin');
