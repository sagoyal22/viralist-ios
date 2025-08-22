-- Create storage bucket for business logos
INSERT INTO storage.buckets (id, name, public) VALUES ('business-logos', 'business-logos', true);

-- Create storage policies for business logos
CREATE POLICY "Business logos are publicly accessible" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'business-logos');

CREATE POLICY "Business owners can upload their logos" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'business-logos' AND 
  (
    -- Business owner can upload
    auth.uid()::text = (storage.foldername(name))[1] AND
    EXISTS (
      SELECT 1 FROM businesses 
      WHERE id::text = (storage.foldername(name))[1] 
      AND user_id = auth.uid()
    )
  )
);

CREATE POLICY "Business owners can update their logos" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'business-logos' AND 
  (
    -- Business owner can update
    EXISTS (
      SELECT 1 FROM businesses 
      WHERE id::text = (storage.foldername(name))[1] 
      AND user_id = auth.uid()
    )
  )
);

CREATE POLICY "Business owners can delete their logos" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'business-logos' AND 
  (
    -- Business owner can delete
    EXISTS (
      SELECT 1 FROM businesses 
      WHERE id::text = (storage.foldername(name))[1] 
      AND user_id = auth.uid()
    )
  )
);