-- 003_storage_buckets.sql: Storage buckets setup and RLS configurations for Giggl files

-- Insert bucket configuration for storage management
INSERT INTO storage.buckets (id, name, public) 
VALUES 
  ('logos', 'logos', true),
  ('banners', 'banners', true),
  ('portfolio_photos', 'portfolio_photos', true),
  ('portfolio_videos', 'portfolio_videos', true)
ON CONFLICT (id) DO NOTHING;

-- =========================================================================
-- LOGOS BUCKET POLICIES
-- =========================================================================
-- Anyone can view logos
CREATE POLICY "Logos are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'logos');

-- Authorized sellers can upload their business logos
CREATE POLICY "Sellers can upload logos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'logos' AND 
  auth.role() = 'authenticated'
);

-- =========================================================================
-- BANNERS BUCKET POLICIES
-- =========================================================================
-- Anyone can view banners
CREATE POLICY "Banners are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'banners');

-- Authorized sellers can upload banners
CREATE POLICY "Sellers can upload banners"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'banners' AND 
  auth.role() = 'authenticated'
);

-- =========================================================================
-- PORTFOLIO PHOTOS BUCKET POLICIES
-- =========================================================================
-- Anyone can view portfolio photos
CREATE POLICY "Portfolio photos are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'portfolio_photos');

-- Only authenticated sellers can upload or delete photos
CREATE POLICY "Sellers can upload portfolio photos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'portfolio_photos' AND 
  auth.role() = 'authenticated'
);

CREATE POLICY "Sellers can delete portfolio photos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'portfolio_photos' AND 
  auth.role() = 'authenticated'
);

-- =========================================================================
-- PORTFOLIO VIDEOS BUCKET POLICIES
-- =========================================================================
-- Anyone can view portfolio videos & reels
CREATE POLICY "Portfolio videos are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'portfolio_videos');

-- Sellers can upload or delete portfolio videos & reels
CREATE POLICY "Sellers can upload portfolio videos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'portfolio_videos' AND 
  auth.role() = 'authenticated'
);

CREATE POLICY "Sellers can delete portfolio videos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'portfolio_videos' AND 
  auth.role() = 'authenticated'
);
