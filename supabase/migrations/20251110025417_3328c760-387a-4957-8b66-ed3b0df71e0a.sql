-- Create storage bucket for quality certificates
INSERT INTO storage.buckets (id, name, public)
VALUES ('quality-certificates', 'quality-certificates', true);

-- Create RLS policies for quality certificates bucket
CREATE POLICY "Anyone can view quality certificates"
ON storage.objects FOR SELECT
USING (bucket_id = 'quality-certificates');

CREATE POLICY "Manufacturers can upload quality certificates"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'quality-certificates');

-- Add quality_certificate_url column to batches table
ALTER TABLE batches
ADD COLUMN quality_certificate_url text;