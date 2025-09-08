-- MyLifePartner.ai Database Schema
-- Run this in your Supabase SQL editor

-- Enable pgvector extension for AI embeddings
CREATE EXTENSION IF NOT EXISTS vector;

-- Enable Row Level Security
ALTER DEFAULT PRIVILEGES REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;

-- Users and profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  basic_info JSONB DEFAULT '{}'::jsonb,
  about_me TEXT,
  values_responses JSONB DEFAULT '{}'::jsonb,
  personality_embedding VECTOR(1536), -- OpenAI text-embedding-3-large
  preferences JSONB DEFAULT '{}'::jsonb,
  astro_details JSONB DEFAULT '{}'::jsonb,
  verification_level TEXT DEFAULT 'unverified' 
    CHECK (verification_level IN ('unverified', 'basic', 'identity', 'professional', 'full')),
  profile_completion INTEGER DEFAULT 0 CHECK (profile_completion >= 0 AND profile_completion <= 100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Verification system
CREATE TABLE verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL 
    CHECK (type IN ('phone', 'email', 'selfie', 'government_id', 'education', 'employment')),
  status TEXT DEFAULT 'pending' 
    CHECK (status IN ('pending', 'verified', 'rejected')),
  verification_data JSONB DEFAULT '{}'::jsonb, -- Encrypted data
  document_url TEXT, -- Supabase storage reference
  verified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Parent accounts
CREATE TABLE parent_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  primary_user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  permissions JSONB DEFAULT '{
    "can_view": true,
    "can_shortlist": true,
    "can_message": false
  }'::jsonb,
  language TEXT DEFAULT 'english' 
    CHECK (language IN ('english', 'hindi', 'gujarati', 'tamil', 'telugu', 'marathi', 'bengali')),
  last_active TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Matching system
CREATE TABLE matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  matched_user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  compatibility_score FLOAT CHECK (compatibility_score >= 0 AND compatibility_score <= 100),
  ai_explanation JSONB DEFAULT '{}'::jsonb,
  astro_compatibility JSONB DEFAULT '{}'::jsonb,
  user_interested BOOLEAN DEFAULT FALSE,
  matched_user_interested BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, matched_user_id),
  CHECK (user_id != matched_user_id)
);

-- Communication
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user1_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  user2_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'interest_sent' 
    CHECK (status IN ('interest_sent', 'mutual_interest', 'active', 'blocked')),
  photos_revealed BOOLEAN DEFAULT FALSE,
  contact_exchanged BOOLEAN DEFAULT FALSE,
  last_message_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user1_id, user2_id),
  CHECK (user1_id != user2_id)
);

CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  message_type TEXT DEFAULT 'text' 
    CHECK (message_type IN ('text', 'voice_note', 'ai_intro', 'system')),
  ai_moderated BOOLEAN DEFAULT FALSE,
  moderation_result JSONB DEFAULT '{}'::jsonb,
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Astrological compatibility cache
CREATE TABLE astro_compatibility_cache (
  user1_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  user2_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  guna_score INTEGER CHECK (guna_score >= 0 AND guna_score <= 36),
  manglik_compatible BOOLEAN,
  detailed_report JSONB DEFAULT '{}'::jsonb,
  calculated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (user1_id, user2_id),
  CHECK (user1_id != user2_id)
);

-- Safety and reporting
CREATE TABLE safety_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  reported_user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  report_type TEXT NOT NULL 
    CHECK (report_type IN ('fake_profile', 'harassment', 'inappropriate_content', 'spam', 'scam', 'catfish')),
  description TEXT,
  evidence JSONB DEFAULT '{}'::jsonb,
  status TEXT DEFAULT 'pending' 
    CHECK (status IN ('pending', 'investigating', 'resolved', 'dismissed')),
  action_taken TEXT,
  priority TEXT DEFAULT 'normal'
    CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  resolved_at TIMESTAMP WITH TIME ZONE
);

-- Subscriptions
CREATE TABLE user_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  plan TEXT DEFAULT 'free' 
    CHECK (plan IN ('free', 'plus', 'verified')),
  features JSONB DEFAULT '{
    "monthly_interests": 3,
    "messaging": false,
    "advanced_filters": false,
    "ai_intros": 0,
    "masked_calls": 0,
    "verified_pool_access": false,
    "priority_support": false,
    "astro_reports": false
  }'::jsonb,
  valid_until TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '30 days'),
  auto_renew BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Photo management system
CREATE TABLE user_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL, -- Supabase storage path: profiles/{user_id}/{filename}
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

-- Photo privacy settings
CREATE TABLE photo_privacy_settings (
  user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  default_visibility BOOLEAN DEFAULT TRUE,
  profile_picture_required BOOLEAN DEFAULT TRUE,
  blur_unverified_photos BOOLEAN DEFAULT FALSE,
  allow_download BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_profiles_verification_level ON profiles(verification_level);
CREATE INDEX idx_profiles_profile_completion ON profiles(profile_completion DESC);
CREATE INDEX idx_profiles_created_at ON profiles(created_at DESC);
CREATE INDEX idx_profiles_embedding ON profiles USING ivfflat (personality_embedding vector_cosine_ops);
CREATE INDEX idx_matches_user_id ON matches(user_id);
CREATE INDEX idx_matches_matched_user_id ON matches(matched_user_id);
CREATE INDEX idx_matches_compatibility_score ON matches(compatibility_score DESC);
CREATE INDEX idx_conversations_users ON conversations(user1_id, user2_id);
CREATE INDEX idx_conversations_status ON conversations(status);
CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX idx_verifications_user_type ON verifications(user_id, type);
CREATE INDEX idx_safety_reports_status ON safety_reports(status, priority);
CREATE INDEX idx_user_subscriptions_plan ON user_subscriptions(plan, valid_until);
CREATE INDEX idx_user_photos_user_id ON user_photos(user_id);
CREATE INDEX idx_user_photos_order ON user_photos(user_id, upload_order);
CREATE INDEX idx_user_photos_profile_picture ON user_photos(user_id, is_profile_picture);
CREATE INDEX idx_user_photos_verified ON user_photos(is_verified, created_at);
CREATE INDEX idx_user_photos_visible ON user_photos(user_id, is_visible);

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at 
  BEFORE UPDATE ON profiles 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_photo_privacy_settings_updated_at 
  BEFORE UPDATE ON photo_privacy_settings 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security Policies

-- Profiles: Users can read verified profiles and their own
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view verified profiles" ON profiles
  FOR SELECT USING (
    verification_level != 'unverified' 
    OR id = auth.uid()
  );

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (id = auth.uid());

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (id = auth.uid());

-- Verifications: Users can only see their own
ALTER TABLE verifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own verifications" ON verifications
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can insert own verifications" ON verifications
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Parent accounts: Users can manage their parent accounts
ALTER TABLE parent_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own parent accounts" ON parent_accounts
  FOR SELECT USING (primary_user_id = auth.uid());

CREATE POLICY "Users can manage parent accounts" ON parent_accounts
  FOR ALL USING (primary_user_id = auth.uid());

-- Matches: Users can see matches involving them
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own matches" ON matches
  FOR SELECT USING (
    user_id = auth.uid() 
    OR matched_user_id = auth.uid()
  );

CREATE POLICY "Users can create matches" ON matches
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Conversations: Users can see their conversations
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own conversations" ON conversations
  FOR SELECT USING (
    user1_id = auth.uid() 
    OR user2_id = auth.uid()
  );

CREATE POLICY "Users can create conversations" ON conversations
  FOR INSERT WITH CHECK (
    user1_id = auth.uid() 
    OR user2_id = auth.uid()
  );

-- Messages: Users can see messages in their conversations
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view conversation messages" ON messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM conversations 
      WHERE id = conversation_id 
      AND (user1_id = auth.uid() OR user2_id = auth.uid())
    )
  );

CREATE POLICY "Users can send messages" ON messages
  FOR INSERT WITH CHECK (
    sender_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM conversations 
      WHERE id = conversation_id 
      AND (user1_id = auth.uid() OR user2_id = auth.uid())
      AND status IN ('mutual_interest', 'active')
    )
  );

-- Safety reports: Users can create reports and see their own
ALTER TABLE safety_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can create safety reports" ON safety_reports
  FOR INSERT WITH CHECK (reporter_id = auth.uid());

CREATE POLICY "Users can view own reports" ON safety_reports
  FOR SELECT USING (reporter_id = auth.uid());

-- Subscriptions: Users can see their own subscription
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subscription" ON user_subscriptions
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can manage own subscription" ON user_subscriptions
  FOR ALL USING (user_id = auth.uid());

-- User Photos: Users can manage their own photos, others can view visible verified photos
ALTER TABLE user_photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own photos" ON user_photos
  FOR ALL USING (user_id = auth.uid());

CREATE POLICY "Users can view visible verified photos" ON user_photos
  FOR SELECT USING (
    user_id = auth.uid() 
    OR (is_visible = true AND is_verified = true)
  );

-- Photo Privacy Settings: Users can only manage their own settings
ALTER TABLE photo_privacy_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own photo privacy settings" ON photo_privacy_settings
  FOR ALL USING (user_id = auth.uid());

-- Storage bucket policies and helper functions

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('profiles', 'profiles', false, 10485760, '{"image/jpeg","image/png","image/webp"}'),
  ('verification-docs', 'verification-docs', false, 10485760, '{"image/jpeg","image/png","application/pdf"}');

-- Storage policies for profile photos
CREATE POLICY "Users can upload their own profile photos" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'profiles' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view profile photos" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'profiles' 
    AND (
      auth.uid()::text = (storage.foldername(name))[1]
      OR EXISTS (
        SELECT 1 FROM user_photos up
        JOIN profiles p ON up.user_id = p.id
        WHERE up.file_path = name 
        AND up.is_visible = true 
        AND up.is_verified = true
        AND p.verification_level != 'unverified'
      )
    )
  );

CREATE POLICY "Users can update their own profile photos" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'profiles' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own profile photos" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'profiles' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Storage policies for verification documents  
CREATE POLICY "Users can upload verification documents" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'verification-docs' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view own verification documents" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'verification-docs' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Helper functions

-- Function to calculate profile completion percentage
CREATE OR REPLACE FUNCTION calculate_profile_completion(profile_data JSONB)
RETURNS INTEGER AS $$
DECLARE
  completion_score INTEGER := 0;
  basic_info JSONB;
BEGIN
  basic_info := profile_data->'basic_info';
  
  -- Basic info checks (60 points total)
  IF basic_info->>'age' IS NOT NULL THEN completion_score := completion_score + 5; END IF;
  IF basic_info->>'height' IS NOT NULL THEN completion_score := completion_score + 5; END IF;
  IF basic_info->'location'->>'city' IS NOT NULL THEN completion_score := completion_score + 10; END IF;
  IF basic_info->'education'->>'degree' IS NOT NULL THEN completion_score := completion_score + 10; END IF;
  IF basic_info->'occupation'->>'title' IS NOT NULL THEN completion_score := completion_score + 10; END IF;
  IF basic_info->>'religion' IS NOT NULL THEN completion_score := completion_score + 5; END IF;
  IF basic_info->>'mother_tongue' IS NOT NULL THEN completion_score := completion_score + 5; END IF;
  IF basic_info->'family'->>'family_type' IS NOT NULL THEN completion_score := completion_score + 10; END IF;
  
  -- About me (10 points)
  IF profile_data->>'about_me' IS NOT NULL AND LENGTH(profile_data->>'about_me') > 50 THEN 
    completion_score := completion_score + 10; 
  END IF;
  
  -- Values responses (20 points)
  IF profile_data->'values_responses'->>'life_goals' IS NOT NULL THEN completion_score := completion_score + 10; END IF;
  IF profile_data->'values_responses'->>'relationship_expectations' IS NOT NULL THEN completion_score := completion_score + 10; END IF;
  
  -- Preferences (10 points)
  IF profile_data->'preferences'->'age_range'->>'min' IS NOT NULL THEN completion_score := completion_score + 10; END IF;
  
  RETURN completion_score;
END;
$$ LANGUAGE plpgsql;

-- Function to find similar profiles using vector similarity
CREATE OR REPLACE FUNCTION find_similar_profiles(
  target_user_id UUID,
  similarity_threshold FLOAT DEFAULT 0.7,
  max_results INTEGER DEFAULT 20
)
RETURNS TABLE(
  user_id UUID,
  similarity_score FLOAT,
  profile_data JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    1 - (target.personality_embedding <=> p.personality_embedding) AS similarity,
    jsonb_build_object(
      'basic_info', p.basic_info,
      'about_me', p.about_me,
      'verification_level', p.verification_level,
      'profile_completion', p.profile_completion
    ) AS profile_data
  FROM profiles p
  CROSS JOIN (
    SELECT personality_embedding 
    FROM profiles 
    WHERE id = target_user_id
  ) target
  WHERE p.id != target_user_id
    AND p.verification_level != 'unverified'
    AND p.personality_embedding IS NOT NULL
    AND target.personality_embedding IS NOT NULL
    AND 1 - (target.personality_embedding <=> p.personality_embedding) >= similarity_threshold
  ORDER BY similarity DESC
  LIMIT max_results;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user's subscription features
CREATE OR REPLACE FUNCTION get_user_subscription_features(user_id UUID)
RETURNS JSONB AS $$
DECLARE
  subscription_features JSONB;
BEGIN
  SELECT features INTO subscription_features
  FROM user_subscriptions
  WHERE user_subscriptions.user_id = get_user_subscription_features.user_id
    AND valid_until > NOW()
  ORDER BY created_at DESC
  LIMIT 1;
  
  -- Return default free plan features if no active subscription
  IF subscription_features IS NULL THEN
    subscription_features := '{
      "monthly_interests": 3,
      "messaging": false,
      "advanced_filters": false,
      "ai_intros": 0,
      "masked_calls": 0,
      "verified_pool_access": false,
      "priority_support": false,
      "astro_reports": false
    }'::jsonb;
  END IF;
  
  RETURN subscription_features;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user can express interest
CREATE OR REPLACE FUNCTION can_express_interest(user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  features JSONB;
  monthly_interests INTEGER;
  current_month_interests INTEGER;
BEGIN
  -- Get user's subscription features
  features := get_user_subscription_features(user_id);
  monthly_interests := (features->>'monthly_interests')::INTEGER;
  
  -- Count interests expressed this month
  SELECT COUNT(*) INTO current_month_interests
  FROM matches
  WHERE matches.user_id = can_express_interest.user_id
    AND user_interested = true
    AND created_at >= date_trunc('month', NOW());
  
  RETURN current_month_interests < monthly_interests;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Note: To create test data, first create actual users through your app's authentication
-- Then you can insert profiles using their real user IDs like this:
-- 
-- INSERT INTO profiles (id, basic_info, about_me, verification_level, profile_completion) 
-- VALUES 
--   ('<actual-user-uuid>', 
--    '{"age": 25, "height": 165, "location": {"city": "Mumbai", "state": "Maharashtra", "country": "India"}}',
--    'Looking for a life partner who shares similar values and goals.',
--    'basic',
--    75
--   );

COMMIT;
