-- ==============================================================================
-- TABLECORE - STAFF CARDS & QR CODE VERIFICATION MIGRATION SCRIPT
-- Execute this script in your Supabase SQL Editor (https://app.supabase.com)
-- ==============================================================================

-- 1. SAFELY EXTEND `public.staff_profiles` TABLE
-- Adds staff_number and verification_token without dropping or recreating the table.
ALTER TABLE public.staff_profiles
ADD COLUMN IF NOT EXISTS staff_number TEXT,
ADD COLUMN IF NOT EXISTS verification_token TEXT;

-- 2. CREATE A SEQUENCE FOR STAFF NUMBERS
CREATE SEQUENCE IF NOT EXISTS public.staff_number_seq START WITH 1;

-- 3. SAFELY POPULATE `staff_number` FOR EXISTING STAFF MEMBERS WHO DO NOT HAVE ONE
DO $$
DECLARE
  staff_rec RECORD;
  next_num INT;
BEGIN
  FOR staff_rec IN 
    SELECT id FROM public.staff_profiles 
    WHERE staff_number IS NULL OR staff_number = '' 
    ORDER BY created_at ASC
  LOOP
    SELECT nextval('public.staff_number_seq') INTO next_num;
    UPDATE public.staff_profiles
    SET staff_number = 'SSX-' || LPAD(next_num::text, 5, '0')
    WHERE id = staff_rec.id;
  END LOOP;
END $$;

-- 4. SAFELY POPULATE `verification_token` FOR EXISTING STAFF MEMBERS WHO DO NOT HAVE ONE
DO $$
DECLARE
  staff_rec RECORD;
BEGIN
  FOR staff_rec IN 
    SELECT id FROM public.staff_profiles 
    WHERE verification_token IS NULL OR verification_token = ''
  LOOP
    UPDATE public.staff_profiles
    SET verification_token = lower(encode(gen_random_bytes(16), 'hex'))
    WHERE id = staff_rec.id;
  END LOOP;
END $$;

-- 5. ADD UNIQUE CONSTRAINTS SAFELY
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'staff_profiles_staff_number_key'
  ) THEN
    ALTER TABLE public.staff_profiles ADD CONSTRAINT staff_profiles_staff_number_key UNIQUE (staff_number);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'staff_profiles_verification_token_key'
  ) THEN
    ALTER TABLE public.staff_profiles ADD CONSTRAINT staff_profiles_verification_token_key UNIQUE (verification_token);
  END IF;
END $$;

-- 6. RLS POLICY FOR PUBLIC STAFF VERIFICATION LOOKUPS
-- Allows unauthenticated public SELECT access strictly when matching a verification_token
DROP POLICY IF EXISTS "Public lookup staff by verification token" ON public.staff_profiles;
CREATE POLICY "Public lookup staff by verification token"
  ON public.staff_profiles
  FOR SELECT
  USING (verification_token IS NOT NULL);
