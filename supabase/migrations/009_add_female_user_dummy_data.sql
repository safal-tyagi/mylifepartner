-- Migration: Add dummy data for female user
-- Date: September 8, 2025
-- Desc    "gothra": "Kashyap"
  }',
  NOW() - INTERVAL '3 months',
  NOW() - INTERVAL '1 week'
)
ON CONFLICT (id) DO UPDATE SET
  basic_info = EXCLUDED.basic_info,
  about_me = EXCLUDED.about_me,
  preferences = EXCLUDED.preferences,
  astro_details = EXCLUDED.astro_details,
  updated_at = EXCLUDED.updated_at;rt comprehensive dummy profile data for female user testing

-- Insert or update profile for female user
INSERT INTO profiles (
  id,
  basic_info,
  about_me,
  preferences,
  astro_details,
  created_at,
  updated_at
)
VALUES (
  'c3dda488-3626-49b3-9599-d3c8c288dd08',
  '{
    "age": 26,
    "height": 165,
    "religion": "Hindu",
    "caste": "Brahmin",
    "mother_tongue": "Hindi",
    "diet": "vegetarian",
    "smoking": false,
    "drinking": "occasionally",
    "location": {
      "city": "Mumbai",
      "state": "Maharashtra",
      "country": "India",
      "coordinates": {
        "lat": 19.0760,
        "lng": 72.8777
      }
    },
    "education": {
      "degree": "MBA in Finance",
      "institution": "Indian Institute of Management, Bombay",
      "year": "2021"
    },
    "occupation": {
      "title": "Senior Financial Analyst",
      "company": "Goldman Sachs",
      "industry": "Investment Banking",
      "income_range": "15-25 LPA"
    },
    "family": {
      "father_occupation": "Senior Manager at Tata Motors",
      "mother_occupation": "Professor at Mumbai University",
      "siblings": 1,
      "family_type": "nuclear",
      "family_values": "We are a close-knit, progressive family that values education, respect, and personal growth. My parents have always encouraged me to pursue my dreams while maintaining strong cultural values."
    }
  }',
  'I am a passionate and driven professional who believes in living life to the fullest. I love exploring new places, trying different cuisines, and meeting new people. In my free time, you''ll find me reading novels, practicing yoga, or planning my next adventure. I value honesty, kindness, and a good sense of humor. Looking for someone who shares similar values and is ready to build a beautiful life together.',
  '{
    "age_range": {
      "min": 27,
      "max": 32
    },
    "height_range": {
      "min": 170,
      "max": 185
    },
    "location_radius": 50,
    "education_level": ["Masters", "Professional"],
    "occupation_preferences": ["Engineering", "Finance", "Medicine", "Business"],
    "diet_preference": ["vegetarian", "vegan"],
    "smoking_preference": false,
    "drinking_preference": ["never", "occasionally"],
    "religion_preference": ["Hindu", "Jain"],
    "important_qualities": ["honesty", "ambition", "family_values", "sense_of_humor"]
  }',
  '{
    "birth_date": "1998-03-15",
    "birth_time": "14:30",
    "birth_place": "Mumbai, Maharashtra",
    "rashi": "Meena",
    "nakshatra": "Uttara Bhadrapada",
    "manglik_status": false,
    "gothra": "Kashyap"
  }',
  'basic_verified',
  NOW() - INTERVAL ''3 months'',
  NOW() - INTERVAL ''1 week''
)
ON CONFLICT (id) DO UPDATE SET
  basic_info = EXCLUDED.basic_info,
  about_me = EXCLUDED.about_me,
  preferences = EXCLUDED.preferences,
  astro_details = EXCLUDED.astro_details,
  verification_status = EXCLUDED.verification_status,
  updated_at = EXCLUDED.updated_at;

-- Insert dummy photos for the female user
INSERT INTO user_photos (
  id,
  user_id,
  file_path,
  public_url,
  is_profile_picture,
  description,
  upload_order,
  is_verified,
  is_visible,
  dimensions,
  file_size,
  mime_type,
  created_at,
  verified_at
)
VALUES 
  (
    gen_random_uuid(),
    ''c3dda488-3626-49b3-9599-d3c8c288dd08'',
    ''c3dda488-3626-49b3-9599-d3c8c288dd08/profile-photos/profile_main.jpg'',
    ''https://images.unsplash.com/photo-1494790108755-2616b612b786?w=800&h=800&fit=crop'',
    true,
    ''My favorite professional photo'',
    0,
    true,
    true,
    ''{\"width\": 800, \"height\": 800}'',
    125000,
    ''image/jpeg'',
    NOW() - INTERVAL ''2 months'',
    NOW() - INTERVAL ''1 month''
  ),
  (
    gen_random_uuid(),
    ''c3dda488-3626-49b3-9599-d3c8c288dd08'',
    ''c3dda488-3626-49b3-9599-d3c8c288dd08/profile-photos/travel_1.jpg'',
    ''https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=800&h=800&fit=crop'',
    false,
    ''Exploring the beautiful mountains of Himachal'',
    1,
    true,
    true,
    ''{\"width\": 800, \"height\": 800}'',
    145000,
    ''image/jpeg'',
    NOW() - INTERVAL ''1 month'',
    NOW() - INTERVAL ''3 weeks''
  ),
  (
    gen_random_uuid(),
    ''c3dda488-3626-49b3-9599-d3c8c288dd08'',
    ''c3dda488-3626-49b3-9599-d3c8c288dd08/profile-photos/casual_1.jpg'',
    ''https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=800&fit=crop'',
    false,
    ''Casual day out with friends'',
    2,
    true,
    true,
    ''{\"width\": 800, \"height\": 800}'',
    132000,
    ''image/jpeg'',
    NOW() - INTERVAL ''3 weeks'',
    NOW() - INTERVAL ''2 weeks''
  ),
  (
    gen_random_uuid(),
    ''c3dda488-3626-49b3-9599-d3c8c288dd08'',
    ''c3dda488-3626-49b3-9599-d3c8c288dd08/profile-photos/yoga_1.jpg'',
    ''https://images.unsplash.com/photo-1506629905607-c617a39b3880?w=800&h=800&fit=crop'',
    false,
    ''Morning yoga session at the beach'',
    3,
    true,
    true,
    ''{\"width\": 800, \"height\": 800}'',
    138000,
    ''image/jpeg'',
    NOW() - INTERVAL ''2 weeks'',
    NOW() - INTERVAL ''1 week''
  ),
  (
    gen_random_uuid(),
    ''c3dda488-3626-49b3-9599-d3c8c288dd08'',
    ''c3dda488-3626-49b3-9599-d3c8c288dd08/profile-photos/family_1.jpg'',
    ''https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=800&h=800&fit=crop'',
    false,
    ''Family celebration at home'',
    4,
    true,
    true,
    ''{\"width\": 800, \"height\": 800}'',
    155000,
    ''image/jpeg'',
    NOW() - INTERVAL ''1 week'',
    NOW() - INTERVAL ''3 days''
  );

-- Insert photo privacy settings
INSERT INTO photo_privacy_settings (
  user_id,
  default_visibility,
  profile_picture_required,
  blur_unverified_photos,
  allow_download,
  created_at,
  updated_at
)
VALUES (
  ''c3dda488-3626-49b3-9599-d3c8c288dd08'',
  true,
  true,
  false,
  false,
  NOW() - INTERVAL ''2 months'',
  NOW() - INTERVAL ''1 week''
)
ON CONFLICT (user_id) DO UPDATE SET
  default_visibility = EXCLUDED.default_visibility,
  profile_picture_required = EXCLUDED.profile_picture_required,
  blur_unverified_photos = EXCLUDED.blur_unverified_photos,
  allow_download = EXCLUDED.allow_download,
  updated_at = EXCLUDED.updated_at;

-- Migration complete
COMMIT;
