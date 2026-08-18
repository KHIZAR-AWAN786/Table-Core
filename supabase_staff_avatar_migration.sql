-- ==============================================================================
-- TABLECORE - STAFF AVATAR / PROFILE IMAGE MIGRATION SCRIPT
-- Execute this script in your Supabase SQL Editor (https://app.supabase.com)
-- ==============================================================================

-- 1. SAFELY EXTEND `public.staff_profiles` TABLE WITH `avatar_url`
-- Adds avatar_url column if it doesn't already exist without dropping or recreating the table.
ALTER TABLE public.staff_profiles
ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- 2. CREATE `staff-avatars` STORAGE BUCKET
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'staff-avatars',
  'staff-avatars',
  true,
  5242880, -- 5 MB limit
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE 
SET public = true,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

-- 3. STORAGE RLS POLICIES FOR `staff-avatars` BUCKET

-- Allow public / authenticated reading of staff avatars (for display across admin & staff views)
DROP POLICY IF EXISTS "Public staff avatars read access" ON storage.objects;
CREATE POLICY "Public staff avatars read access"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'staff-avatars');

-- Admin ONLY: Upload staff avatars
DROP POLICY IF EXISTS "Admin upload staff avatars" ON storage.objects;
CREATE POLICY "Admin upload staff avatars"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'staff-avatars' AND
    (public.get_my_staff_role() = 'admin' OR auth.role() = 'service_role')
  );

-- Admin ONLY: Update staff avatars
DROP POLICY IF EXISTS "Admin update staff avatars" ON storage.objects;
CREATE POLICY "Admin update staff avatars"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'staff-avatars' AND
    (public.get_my_staff_role() = 'admin' OR auth.role() = 'service_role')
  );

-- Admin ONLY: Delete staff avatars
DROP POLICY IF EXISTS "Admin delete staff avatars" ON storage.objects;
CREATE POLICY "Admin delete staff avatars"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'staff-avatars' AND
    (public.get_my_staff_role() = 'admin' OR auth.role() = 'service_role')
  );
