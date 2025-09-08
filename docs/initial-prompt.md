# MyLifePartner.ai - Complete Development System Prompt

## Project Overview
Create MyLifePartner.ai, an AI-powered matrimonial platform for Indians and NRIs that revolutionizes matchmaking through verified profiles, intelligent compatibility matching, and family-inclusive design. Built with Expo React Native and Supabase, leveraging OpenAI APIs for AI-first features.

## Technical Architecture
- **Frontend**: Expo React Native (iOS/Android) with TypeScript
- **Backend**: Supabase (PostgreSQL with pgvector, Edge Functions, Realtime, Storage)
- **AI**: OpenAI APIs (GPT-4o-mini, text-embedding-3-large, moderation)
- **Authentication**: Supabase Auth with phone/email verification
- **Storage**: Supabase Storage for documents and media
- **Real-time**: Supabase Realtime for chat and notifications

## Core Features to Implement

### 1. User Authentication & Onboarding
- Phone number verification (OTP) as primary auth
- AI-guided conversational onboarding that extracts:
  - Basic demographics (age, location, education, occupation)
  - Values and life goals through natural conversation
  - Family background and expectations
  - Lifestyle preferences and dealbreakers
- Generate personality embeddings from responses
- Support for dual accounts (member + parent)

### 2. Multi-Tier Verification System
```
Levels:
- Basic: Phone/email verified
- Identity: Government ID + selfie liveness check
- Professional: Education/employment verification via DigiLocker
- Full: All verifications complete

Storage:
- Encrypted document storage in Supabase buckets
- Verification status tracked in database
- Auto-expire documents after verification
```

### 3. AI-Powered Profile & Matching
- Store user responses and generate embeddings using OpenAI
- Use pgvector for similarity-based matching
- Generate match explanations using GPT-4o-mini:
  - Compatibility score (0-100)
  - Key commonalities and differences
  - Conversation starters
  - Potential challenges
- Filter by hard constraints (age, location, community)
- Astrological compatibility calculation (Guna Milan, Manglik status)

### 4. Parent Seat Functionality
- Separate login for parents with restricted permissions
- Parents can:
  - Browse shortlisted profiles
  - Add to favorites
  - Request contact (requires member consent)
- Activity log visible to primary member
- Language preference (English/Hindi/Regional)

### 5. Consent-Based Communication
Progressive disclosure system:
1. Initial: Blurred photos, basic info visible
2. Interest expressed: AI-generated introduction
3. Mutual interest: Photos revealed, text chat enabled
4. Trust built: Voice/video calling (masked numbers)
5. Final: Direct contact exchange (both must consent)

Safety features:
- AI moderation on all messages
- Rate limiting to prevent spam
- Report/block with priority review
- Watermarked profile PDFs

### 6. Subscription Tiers
```javascript
free: {
  browseProfiles: true,
  monthlyInterests: 3,
  viewBlurredPhotos: true,
  basicFilters: true
}

plus: {
  price: "₹599/month",
  monthlyInterests: 30,
  messaging: true,
  advancedFilters: true,
  aiIntros: 10,
  maskedCalls: 10
}

verified: {
  price: "₹1499/month",
  verifiedOnlyPool: true,
  unlimitedInterests: true,
  prioritySupport: true,
  astroReports: true,
  unlimitedCalls: true
}
```

## Database Schema

```sql
-- Users and profiles
profiles (
  id uuid primary key references auth.users,
  basic_info jsonb, -- {age, height, location, etc.}
  about_me text,
  values_responses jsonb, -- AI conversation responses
  personality_embedding vector(1536), -- OpenAI embeddings
  preferences jsonb, -- {age_range, location_radius, etc.}
  astro_details jsonb, -- {birth_time, birth_place, etc.}
  verification_level text, -- enum: basic, identity, professional, full
  profile_completion int, -- percentage
  created_at timestamp
)

-- Verification system
verifications (
  id uuid primary key,
  user_id uuid references profiles,
  type text, -- phone, selfie, government_id, education, employment
  status text, -- pending, verified, rejected
  verification_data jsonb encrypted,
  document_url text, -- Supabase storage reference
  verified_at timestamp
)

-- Parent accounts
parent_accounts (
  id uuid primary key,
  primary_user_id uuid references profiles,
  email text unique,
  phone text,
  permissions jsonb, -- {can_view, can_shortlist, can_message}
  language text default 'english',
  last_active timestamp
)

-- Matching system
matches (
  id uuid primary key,
  user_id uuid references profiles,
  matched_user_id uuid references profiles,
  compatibility_score float, -- 0-100
  ai_explanation jsonb, -- GPT generated explanation
  astro_compatibility jsonb,
  user_interested boolean default false,
  matched_user_interested boolean default false,
  created_at timestamp,
  unique(user_id, matched_user_id)
)

-- Communication
conversations (
  id uuid primary key,
  user1_id uuid references profiles,
  user2_id uuid references profiles,
  status text, -- interest_sent, mutual_interest, active, blocked
  photos_revealed boolean default false,
  contact_exchanged boolean default false,
  last_message_at timestamp,
  created_at timestamp
)

messages (
  id uuid primary key,
  conversation_id uuid references conversations,
  sender_id uuid references profiles,
  content text encrypted,
  message_type text, -- text, voice_note, ai_intro
  ai_moderated boolean default false,
  moderation_result jsonb,
  read_at timestamp,
  created_at timestamp
)

-- Astrological data
astro_compatibility_cache (
  user1_id uuid references profiles,
  user2_id uuid references profiles,
  guna_score int, -- out of 36
  manglik_compatible boolean,
  detailed_report jsonb,
  calculated_at timestamp,
  primary key (user1_id, user2_id)
)

-- Safety and reporting
safety_reports (
  id uuid primary key,
  reporter_id uuid references profiles,
  reported_user_id uuid references profiles,
  report_type text, -- fake_profile, harassment, inappropriate
  description text,
  evidence jsonb,
  status text, -- pending, investigating, resolved
  action_taken text,
  created_at timestamp
)

-- Subscriptions
user_subscriptions (
  id uuid primary key,
  user_id uuid references profiles,
  plan text, -- free, plus, verified
  features jsonb,
  valid_until timestamp,
  auto_renew boolean default true,
  created_at timestamp
)
```

## Security & Privacy Requirements
1. Row Level Security (RLS) on all tables
2. Encrypted storage for sensitive documents
3. Auto-expire verification documents
4. Watermark shared profiles
5. Audit logs for all parent account actions
6. GDPR-style data deletion on request
7. No storage of Aadhaar numbers (only verification status)

## AI Integration Points
1. **Profile Creation**: Conversational onboarding with GPT-4o-mini
2. **Embeddings**: Generate personality vectors with text-embedding-3-large
3. **Matching**: Vector similarity search + GPT explanations
4. **Introductions**: AI-generated personalized ice-breakers
5. **Moderation**: Content moderation API for all user-generated content
6. **Chat Suggestions**: Context-aware response suggestions

## Key User Flows
1. **Onboarding**: Phone → AI Chat → Basic Info → Values → Verification
2. **Discovery**: Browse Matches → View Explanation → Express Interest
3. **Communication**: Mutual Interest → AI Intro → Chat → Call → Exchange Contact
4. **Parent Flow**: Parent Login → View Shortlist → Request Action → Await Consent

## Performance & Scalability
- Use Supabase Edge Functions for heavy AI operations
- Implement caching for match calculations
- Paginate all list views (20 items per page)
- Lazy load images with blur placeholders
- Offline support for basic browsing
- Background refresh for new matches

## Analytics to Track
- Verification completion rate
- Match-to-conversation rate  
- Average time to first message
- Parent seat adoption rate
- Female user retention (D7/D30)
- Subscription conversion rate
- Safety report resolution time

## Development Milestones
1. **Week 1-2**: Auth, basic profiles, database schema
2. **Week 3-4**: AI onboarding, embedding generation
3. **Week 5-6**: Matching algorithm, explanation cards
4. **Week 7-8**: Chat, progressive reveal, safety features
5. **Week 9-10**: Parent seats, verification system
6. **Week 11-12**: Subscriptions, astrology, polish

## Launch Strategy
- Start with verified-only beta (100 users)
- Focus on Delhi NCR + Bay Area markets
- Require minimum 70% profile completion
- Publish monthly transparency reports
- Partner with alumni associations for trust

Generate a complete Expo React Native application with Supabase backend that implements these features, focusing on trust, safety, and AI-powered intelligent matching. Prioritize code quality, type safety, and user experience.