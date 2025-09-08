// Database types matching our Supabase schema

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Omit<Profile, 'id' | 'created_at'>
        Update: Partial<Omit<Profile, 'id'>>
      }
      verifications: {
        Row: Verification
        Insert: Omit<Verification, 'id'>
        Update: Partial<Omit<Verification, 'id'>>
      }
      parent_accounts: {
        Row: ParentAccount
        Insert: Omit<ParentAccount, 'id'>
        Update: Partial<Omit<ParentAccount, 'id'>>
      }
      matches: {
        Row: Match
        Insert: Omit<Match, 'id' | 'created_at'>
        Update: Partial<Omit<Match, 'id'>>
      }
      conversations: {
        Row: Conversation
        Insert: Omit<Conversation, 'id' | 'created_at'>
        Update: Partial<Omit<Conversation, 'id'>>
      }
      messages: {
        Row: Message
        Insert: Omit<Message, 'id' | 'created_at'>
        Update: Partial<Omit<Message, 'id'>>
      }
      user_subscriptions: {
        Row: UserSubscription
        Insert: Omit<UserSubscription, 'id' | 'created_at'>
        Update: Partial<Omit<UserSubscription, 'id'>>
      }
      user_photos: {
        Row: UserPhoto
        Insert: Omit<UserPhoto, 'id' | 'created_at'>
        Update: Partial<Omit<UserPhoto, 'id'>>
      }
      photo_privacy_settings: {
        Row: PhotoPrivacySettings
        Insert: Omit<PhotoPrivacySettings, 'created_at' | 'updated_at'>
        Update: Partial<Omit<PhotoPrivacySettings, 'user_id'>>
      }
    }
  }
}

export interface Profile {
  id: string
  basic_info: BasicInfo
  about_me?: string
  values_responses?: ValuesResponses
  personality_embedding?: number[]
  preferences: UserPreferences
  astro_details?: AstroDetails
  verification_level: VerificationLevel
  profile_completion: number
  created_at: string
}

export interface BasicInfo {
  age: number
  height: number // in cm
  location: {
    city: string
    state: string
    country: string
  }
  education: {
    degree: string
    institution: string
    year: number
  }
  occupation: {
    title: string
    company: string
    industry: string
    income_range: string
  }
  family: {
    father_occupation: string
    mother_occupation: string
    siblings: number
    family_type: 'nuclear' | 'joint'
    family_values: string
  }
  religion: string
  caste?: string
  mother_tongue: string
  diet: 'vegetarian' | 'non_vegetarian' | 'vegan' | 'jain'
  smoking: boolean
  drinking: boolean
}

export interface ValuesResponses {
  life_goals: string
  career_importance: number // 1-10
  family_importance: number // 1-10
  relocation_flexibility: boolean
  financial_philosophy: string
  lifestyle_preferences: string[]
  relationship_expectations: string
  dealbreakers: string[]
}

export interface UserPreferences {
  age_range: {
    min: number
    max: number
  }
  height_range: {
    min: number
    max: number
  }
  location_radius: number // in km
  education_level: string[]
  occupation_types: string[]
  income_range: string[]
  diet_preference: string[]
  religion_preference: string[]
  caste_preference: string[]
}

export interface AstroDetails {
  birth_date: string
  birth_time: string
  birth_place: string
  rashi: string
  nakshatra: string
  manglik_status: boolean
  gothra?: string
}

export type VerificationLevel = 'unverified' | 'basic' | 'identity' | 'professional' | 'full'

export interface Verification {
  id: string
  user_id: string
  type: VerificationType
  status: VerificationStatus
  verification_data?: any // encrypted data
  document_url?: string
  verified_at?: string
}

export type VerificationType =
  | 'phone'
  | 'email'
  | 'selfie'
  | 'government_id'
  | 'education'
  | 'employment'
export type VerificationStatus = 'pending' | 'verified' | 'rejected'

export interface ParentAccount {
  id: string
  primary_user_id: string
  email: string
  phone?: string
  permissions: ParentPermissions
  language: Language
  last_active?: string
}

export interface ParentPermissions {
  can_view: boolean
  can_shortlist: boolean
  can_message: boolean
}

export type Language = 'english' | 'hindi' | 'gujarati' | 'tamil' | 'telugu' | 'marathi' | 'bengali'

export interface Match {
  id: string
  user_id: string
  matched_user_id: string
  compatibility_score: number
  ai_explanation: AIExplanation
  astro_compatibility?: AstroCompatibility
  user_interested: boolean
  matched_user_interested: boolean
  created_at: string
}

export interface AIExplanation {
  score: number
  commonalities: string[]
  differences: string[]
  conversation_starters: string[]
  potential_challenges: string[]
  summary: string
}

export interface AstroCompatibility {
  guna_score: number // out of 36
  manglik_compatible: boolean
  detailed_report: any
  overall_rating: 'excellent' | 'good' | 'average' | 'poor'
}

export interface Conversation {
  id: string
  user1_id: string
  user2_id: string
  status: ConversationStatus
  photos_revealed: boolean
  contact_exchanged: boolean
  last_message_at?: string
  created_at: string
}

export type ConversationStatus = 'interest_sent' | 'mutual_interest' | 'active' | 'blocked'

export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  content: string
  message_type: MessageType
  ai_moderated: boolean
  moderation_result?: any
  read_at?: string
  created_at: string
}

export type MessageType = 'text' | 'voice_note' | 'ai_intro' | 'system'

export interface UserSubscription {
  id: string
  user_id: string
  plan: SubscriptionPlan
  features: SubscriptionFeatures
  valid_until: string
  auto_renew: boolean
  created_at: string
}

export type SubscriptionPlan = 'free' | 'plus' | 'verified'

export interface SubscriptionFeatures {
  monthly_interests: number
  messaging: boolean
  advanced_filters: boolean
  ai_intros: number
  masked_calls: number
  verified_pool_access: boolean
  priority_support: boolean
  astro_reports: boolean
}

// Auth related types
export interface AuthUser {
  id: string
  email?: string
  phone?: string
  created_at: string
}

export interface AuthSession {
  user: AuthUser
  access_token: string
  refresh_token: string
}

// API Response types
export interface ApiResponse<T = any> {
  data?: T
  error?: string
  message?: string
}

// Navigation types
export type RootStackParamList = {
  '(auth)': undefined
  '(tabs)': undefined
  'phone-verification': undefined
  'profile-creation': undefined
  verification: undefined
}

export type AuthStackParamList = {
  welcome: undefined
  'phone-auth': undefined
  'verify-otp': { phone: string }
}

export type TabsParamList = {
  discover: undefined
  matches: undefined
  chat: undefined
  profile: undefined
}

// Form types
export interface PhoneAuthForm {
  phone: string
  countryCode: string
}

export interface OTPVerificationForm {
  otp: string
}

export interface BasicInfoForm
  extends Omit<BasicInfo, 'location' | 'education' | 'occupation' | 'family'> {
  location_city: string
  location_state: string
  location_country: string
  education_degree: string
  education_institution: string
  education_year: number
  occupation_title: string
  occupation_company: string
  occupation_industry: string
  occupation_income_range: string
  father_occupation: string
  mother_occupation: string
  siblings: number
  family_type: 'nuclear' | 'joint'
  family_values: string
}

// Photo System Types
export interface UserPhoto {
  id: string
  user_id: string
  file_path: string
  public_url?: string
  is_profile_picture: boolean
  description?: string
  upload_order: number // 0-19
  is_verified: boolean
  is_visible: boolean
  dimensions: {
    width: number
    height: number
  }
  file_size: number
  mime_type: 'image/jpeg' | 'image/png' | 'image/webp'
  created_at: string
  verified_at?: string
}

export interface PhotoPrivacySettings {
  user_id: string
  default_visibility: boolean
  profile_picture_required: boolean
  blur_unverified_photos: boolean
  allow_download: boolean
  created_at: string
  updated_at: string
}

export interface PhotoUploadData {
  uri: string
  type: string
  name: string
  size: number
  width?: number
  height?: number
  description?: string
  isProfilePicture?: boolean
}

export interface PhotoViewerProps {
  photos: UserPhoto[]
  initialIndex?: number
  onClose: () => void
  onPhotoChange?: (index: number) => void
  showDescriptions?: boolean
}
