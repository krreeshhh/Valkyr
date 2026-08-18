-- Create storage bucket for event assets (posters, banners, etc.)
INSERT INTO storage.buckets (id, name, public)
VALUES ('event-assets', 'event-assets', true)
ON CONFLICT (id) DO NOTHING;

-- Set up storage policies for event-assets bucket

-- Allow authenticated users to upload files
CREATE POLICY "Authenticated users can upload event assets"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'event-assets');

-- Allow public read access to event assets
CREATE POLICY "Public can view event assets"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'event-assets');

-- Allow organizers and admins to update their own uploads
CREATE POLICY "Users can update their own event assets"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'event-assets' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Allow organizers and admins to delete their own uploads
CREATE POLICY "Users can delete their own event assets"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'event-assets' AND auth.uid()::text = (storage.foldername(name))[1]);
