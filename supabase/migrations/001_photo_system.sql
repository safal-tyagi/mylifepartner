-- Migration: Cleanup and Recreate Photo System with Organized Structure
-- Date: September 7, 2025
-- Description: Clean up old photo system and recreate with proper organized folder structure

-- Drop existing storage policies
DROP POLICY IF EXISTS "Users can upload profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can view own profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload own photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can view own photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own photos" ON storage.objects;

-- Drop existing photo tables (this will cascade and remove all photo data)
DROP TABLE IF EXISTS user_photos CASCADE;
DROP TABLE IF EXISTS photo_privacy_settings CASCADE;

-- Remove and recreate storage bucket with proper configuration
DELETE FROM storage.buckets WHERE id = 'profiles';
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('profiles', 'profiles', false, 10485760, '{"image/jpeg","image/png","image/webp","application/pdf"}');

-- Recreate photo management system with organized structure
CREATE TABLE user_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL, -- Supabase storage path: profiles/{user_id}/profile-photos/{filename}
  public_url TEXT, -- Generated public URL from Supabase
  is_profile_picture BOOLEAN DEFAULT FALSE,
  description TEXT, -- User-added description for the photo
  upload_order INTEGER DEFAULT 0 CHECK (upload_order >= 0 AND upload_order <= 19),
  is_verified BOOLEAN DEFAULT FALSE, -- Manual verification by admins
  is_visible BOOLEAN DEFAULT TRUE, -- User privacy toggle
  dimensions JSONB DEFAULT '{}'::jsonb, -- {width: number, height: number}
  file_size INTEGER, -- File size in bytes
  mime_type TEXT CHECK (mime_type IN ('image/jpeg', 'image/png', 'image/webp')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  verified_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(user_id, upload_order)
);

-- Recreate photo privacy settings
CREATE TABLE photo_privacy_settings (
  user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  default_visibility BOOLEAN DEFAULT TRUE,
  profile_picture_required BOOLEAN DEFAULT TRUE,
  blur_unverified_photos BOOLEAN DEFAULT FALSE,
  allow_download BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for photo system performance
CREATE INDEX idx_user_photos_user_id ON user_photos(user_id);
CREATE INDEX idx_user_photos_order ON user_photos(user_id, upload_order);
CREATE INDEX idx_user_photos_profile_picture ON user_photos(user_id, is_profile_picture);
CREATE INDEX idx_user_photos_verified ON user_photos(is_verified, created_at);
CREATE INDEX idx_user_photos_visible ON user_photos(user_id, is_visible);

-- Add trigger for photo_privacy_settings updated_at
CREATE TRIGGER update_photo_privacy_settings_updated_at 
  BEFORE UPDATE ON photo_privacy_settings 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security for photo system
ALTER TABLE user_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE photo_privacy_settings ENABLE ROW LEVEL SECURITY;

-- User Photos: Users can manage their own photos
CREATE POLICY "Users can manage own photos" ON user_photos
  FOR ALL USING (user_id = auth.uid());

-- Users can always view their own photos, regardless of verification status
CREATE POLICY "Users can view own photos" ON user_photos
  FOR SELECT USING (user_id = auth.uid());

-- Users can view other people's photos only if visible and verified
CREATE POLICY "Users can view others verified photos" ON user_photos
  FOR SELECT USING (
    user_id != auth.uid() AND is_visible = true AND is_verified = true
  );

-- Photo Privacy Settings: Users can only manage their own settings
CREATE POLICY "Users can manage own photo privacy settings" ON photo_privacy_settings
  FOR ALL USING (user_id = auth.uid());

-- Storage policies for organized structure (profiles/{userId}/profile-photos/)
-- Allow users to upload their own photos to their profile-photos folder
CREATE POLICY "Users can upload to profile photos folder" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'profiles' 
  AND auth.uid()::text = split_part(name, '/', 1)
  AND name ~ '^[^/]+/profile-photos/[^/]+\.(jpg|jpeg|png|webp)$'
);

-- Allow users to upload verification documents to their verification-docs folder
CREATE POLICY "Users can upload to verification docs folder" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'profiles' 
  AND auth.uid()::text = split_part(name, '/', 1)
  AND name ~ '^[^/]+/verification-docs/[^/]+\.(jpg|jpeg|png|webp|pdf)$'
);

-- Allow users to view their own files
CREATE POLICY "Users can view own files" ON storage.objects
FOR SELECT USING (
  bucket_id = 'profiles' 
  AND auth.uid()::text = split_part(name, '/', 1)
  AND name ~ '^[^/]+/(profile-photos|verification-docs)/[^/]+$'
);

-- Allow users to delete their own files
CREATE POLICY "Users can delete own files" ON storage.objects
FOR DELETE USING (
  bucket_id = 'profiles' 
  AND auth.uid()::text = split_part(name, '/', 1)
  AND name ~ '^[^/]+/(profile-photos|verification-docs)/[^/]+$'
);

-- Allow users to update their own files
CREATE POLICY "Users can update own files" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'profiles' 
  AND auth.uid()::text = split_part(name, '/', 1)
  AND name ~ '^[^/]+/(profile-photos|verification-docs)/[^/]+$'
);

-- Add comments for documentation
COMMENT ON TABLE user_photos IS 'Stores user uploaded photos with verification and privacy controls';
COMMENT ON TABLE photo_privacy_settings IS 'User privacy preferences for photo visibility and sharing';
COMMENT ON COLUMN user_photos.file_path IS 'Storage path in format: profiles/{user_id}/profile-photos/{filename}';
COMMENT ON COLUMN user_photos.upload_order IS 'Display order (0-19), with 0 being the primary profile photo';

-- Migration complete
COMMIT;
