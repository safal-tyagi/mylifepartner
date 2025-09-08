/**
 * Application configuration constants
 */

// API Endpoints and Keys
export const CONFIG = {
  SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL || '',
  SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',
  OPENAI_API_KEY: process.env.EXPO_PUBLIC_OPENAI_API_KEY || '',

  // Feature Flags
  FEATURES: {
    AI_MATCHING: true,
    PARENT_SEAT: true,
    ASTRO_COMPATIBILITY: true,
    VIDEO_CALLS: false, // Coming in later phases
    PREMIUM_FEATURES: true,
  },

  // Limits and Constraints
  LIMITS: {
    MAX_PROFILE_PHOTOS: 6,
    MAX_VERIFICATION_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    MIN_PROFILE_COMPLETION: 70,
    FREE_MONTHLY_INTERESTS: 3,
    PLUS_MONTHLY_INTERESTS: 30,
    MAX_MATCH_DISTANCE: 50, // km
    MIN_AGE: 18,
    MAX_AGE: 60,
  },

  // Timing Constants
  TIMING: {
    OTP_EXPIRY: 5 * 60 * 1000, // 5 minutes
    SESSION_REFRESH_THRESHOLD: 10 * 60 * 1000, // 10 minutes
    MATCH_CACHE_DURATION: 24 * 60 * 60 * 1000, // 24 hours
    TYPING_INDICATOR_TIMEOUT: 3000, // 3 seconds
  },

  // Storage Keys
  STORAGE_KEYS: {
    THEME_PREFERENCE: 'app_theme_preference',
    USER_PREFERENCES: 'user_preferences',
    DRAFT_PROFILE: 'draft_profile',
    ONBOARDING_COMPLETED: 'onboarding_completed',
  },

  // Subscription Plans
  SUBSCRIPTION_PLANS: {
    FREE: {
      id: 'free',
      name: 'Free',
      price: 0,
      features: {
        monthly_interests: 3,
        messaging: false,
        advanced_filters: false,
        ai_intros: 0,
        masked_calls: 0,
        verified_pool_access: false,
        priority_support: false,
        astro_reports: false,
      },
    },
    PLUS: {
      id: 'plus',
      name: 'Plus',
      price: 599, // INR
      features: {
        monthly_interests: 30,
        messaging: true,
        advanced_filters: true,
        ai_intros: 10,
        masked_calls: 10,
        verified_pool_access: false,
        priority_support: false,
        astro_reports: true,
      },
    },
    VERIFIED: {
      id: 'verified',
      name: 'Verified Plus',
      price: 1499, // INR
      features: {
        monthly_interests: -1, // unlimited
        messaging: true,
        advanced_filters: true,
        ai_intros: -1, // unlimited
        masked_calls: -1, // unlimited
        verified_pool_access: true,
        priority_support: true,
        astro_reports: true,
      },
    },
  },

  // Error Messages
  ERROR_MESSAGES: {
    NETWORK_ERROR: 'Please check your internet connection and try again',
    UNAUTHORIZED: 'Your session has expired. Please log in again',
    VALIDATION_ERROR: 'Please check the information and try again',
    SERVER_ERROR: 'Something went wrong. Please try again later',
    FILE_TOO_LARGE: 'File size is too large. Please choose a smaller file',
    INVALID_FILE_TYPE: 'Invalid file type. Please choose a valid image or PDF',
  },

  // Success Messages
  SUCCESS_MESSAGES: {
    PROFILE_UPDATED: 'Profile updated successfully',
    VERIFICATION_SUBMITTED: 'Verification documents submitted for review',
    INTEREST_SENT: 'Interest sent successfully',
    MESSAGE_SENT: 'Message sent',
  },

  // Validation Rules
  VALIDATION: {
    PHONE_REGEX: /^[6-9]\d{9}$/, // Indian mobile number
    EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    NAME_MIN_LENGTH: 2,
    NAME_MAX_LENGTH: 50,
    BIO_MAX_LENGTH: 500,
    MESSAGE_MAX_LENGTH: 1000,
  },
} as const

// Export individual sections for convenience
export const FEATURES = CONFIG.FEATURES
export const LIMITS = CONFIG.LIMITS
export const TIMING = CONFIG.TIMING
export const STORAGE_KEYS = CONFIG.STORAGE_KEYS
export const SUBSCRIPTION_PLANS = CONFIG.SUBSCRIPTION_PLANS
export const ERROR_MESSAGES = CONFIG.ERROR_MESSAGES
export const SUCCESS_MESSAGES = CONFIG.SUCCESS_MESSAGES
export const VALIDATION = CONFIG.VALIDATION
