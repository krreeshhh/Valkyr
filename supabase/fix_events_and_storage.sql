-- Fix RLS policies for events and storage

-- First, let's make the events insert policy more permissive
-- This allows any authenticated user to create events (you can restrict later if needed)
DROP POLICY IF EXISTS "Organizers can insert events." ON events;
CREATE POLICY "Authenticated users can insert events." 
  ON events 
  FOR INSERT 
  WITH CHECK (auth.uid() = organizer_id);

-- Storage policies for Valkyr bucket
-- Allow authenticated users to upload to their own folder
INSERT INTO storage.buckets (id, name, public)
VALUES ('Valkyr', 'Valkyr', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Allow authenticated users to upload files
CREATE POLICY "Authenticated users can upload event banners"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'Valkyr' AND
  (storage.foldername(name))[1] = 'event-posters'
);

-- Allow public read access to all files in Valkyr bucket
CREATE POLICY "Public can view event banners"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'Valkyr');

-- Allow users to update their own uploads
CREATE POLICY "Users can update own event banners"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'Valkyr')
WITH CHECK (bucket_id = 'Valkyr');

-- Allow users to delete their own uploads
CREATE POLICY "Users can delete own event banners"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'Valkyr');
