-- Quick Fix for Event Creation and Storage Upload Issues
-- Run this in Supabase SQL Editor

-- 1. Fix events table RLS policy
DROP POLICY IF EXISTS "Organizers can insert events." ON events;

CREATE POLICY "Authenticated users can create events" 
  ON events 
  FOR INSERT 
  TO authenticated
  WITH CHECK (auth.uid() = organizer_id);

-- 2. Ensure Valkyr bucket exists and is public
INSERT INTO storage.buckets (id, name, public)
VALUES ('Valkyr', 'Valkyr', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 3. Storage policies for Valkyr bucket
-- Drop existing policies if any
DROP POLICY IF EXISTS "Authenticated users can upload event banners" ON storage.objects;
DROP POLICY IF EXISTS "Public can view event banners" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own event banners" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own event banners" ON storage.objects;

-- Create new policies
CREATE POLICY "Authenticated users can upload event banners"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'Valkyr');

CREATE POLICY "Public can view event banners"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'Valkyr');

CREATE POLICY "Users can update own event banners"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'Valkyr');

CREATE POLICY "Users can delete own event banners"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'Valkyr');
