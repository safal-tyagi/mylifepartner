import { supabase } from './supabase'
import { Profile, BasicInfo, UserPreferences, AstroDetails } from '@/types/database'

export class ProfileService {
  /**
   * Get user profile by ID
   */
  static async getProfile(userId: string): Promise<Profile | null> {
    try {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single()

      if (error) {
        console.error('Error fetching profile:', error)
        return null
      }

      return data
    } catch (error) {
      console.error('Error in getProfile:', error)
      return null
    }
  }

  /**
   * Update user profile
   */
  static async updateProfile(
    userId: string,
    updates: Partial<Profile>
  ): Promise<{ success: boolean; error?: string }> {
    try {
      console.log('ProfileService.updateProfile called with:', { userId, updates })

      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId)
        .select()

      if (error) {
        console.error('Supabase error updating profile:', error)
        return { success: false, error: error.message }
      }

      console.log('Profile updated successfully:', data)
      return { success: true }
    } catch (error) {
      console.error('Error in updateProfile:', error)
      return { success: false, error: 'An unexpected error occurred' }
    }
  }

  /**
   * Update basic info
   */
  static async updateBasicInfo(
    userId: string,
    basicInfo: BasicInfo,
    aboutMe?: string
  ): Promise<{ success: boolean; error?: string }> {
    return this.updateProfile(userId, {
      basic_info: basicInfo,
      about_me: aboutMe,
    })
  }

  /**
   * Update preferences
   */
  static async updatePreferences(
    userId: string,
    preferences: UserPreferences
  ): Promise<{ success: boolean; error?: string }> {
    return this.updateProfile(userId, {
      preferences,
    })
  }

  /**
   * Update astrology details
   */
  static async updateAstroDetails(
    userId: string,
    astroDetails: AstroDetails
  ): Promise<{ success: boolean; error?: string }> {
    return this.updateProfile(userId, {
      astro_details: astroDetails,
    })
  }

  /**
   * Calculate profile completion percentage
   */
  static calculateProfileCompletion(profile: Profile | null): number {
    if (!profile) return 0

    let completedFields = 0
    let totalFields = 0

    // Basic info fields (weight: 40%)
    const basicInfoWeight = 40
    const basicInfoFields = [
      'age',
      'height',
      'location',
      'education',
      'occupation',
      'family',
      'religion',
      'mother_tongue',
      'diet',
    ]

    basicInfoFields.forEach(field => {
      totalFields += basicInfoWeight / basicInfoFields.length
      if (profile.basic_info && (profile.basic_info as any)[field]) {
        completedFields += basicInfoWeight / basicInfoFields.length
      }
    })

    // About me (weight: 15%)
    totalFields += 15
    if (profile.about_me && profile.about_me.length > 50) {
      completedFields += 15
    }

    // Preferences (weight: 25%)
    const preferencesWeight = 25
    const preferenceFields = [
      'age_range',
      'height_range',
      'location_radius',
      'education_level',
      'diet_preference',
    ]

    preferenceFields.forEach(field => {
      totalFields += preferencesWeight / preferenceFields.length
      if (profile.preferences && (profile.preferences as any)[field]) {
        completedFields += preferencesWeight / preferenceFields.length
      }
    })

    // Astrology details (weight: 20% - optional but adds value)
    const astroWeight = 20
    const astroFields = ['birth_date', 'birth_time', 'birth_place', 'rashi']

    astroFields.forEach(field => {
      totalFields += astroWeight / astroFields.length
      if (profile.astro_details && (profile.astro_details as any)[field]) {
        completedFields += astroWeight / astroFields.length
      }
    })

    return Math.round((completedFields / totalFields) * 100)
  }

  /**
   * Get profile statistics
   */
  static async getProfileStats(userId: string): Promise<{
    matches: number
    interestsSent: number
    profileViews: number
  }> {
    try {
      // Get matches count
      const { count: matchesCount } = await supabase
        .from('matches')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('user_interested', true)

      // Get interests sent count
      const { count: interestsCount } = await supabase
        .from('matches')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)

      // TODO: Implement profile views tracking
      const profileViews = 0

      return {
        matches: matchesCount || 0,
        interestsSent: interestsCount || 0,
        profileViews,
      }
    } catch (error) {
      console.error('Error fetching profile stats:', error)
      return {
        matches: 0,
        interestsSent: 0,
        profileViews: 0,
      }
    }
  }

  /**
   * Validate profile data
   */
  static validateBasicInfo(basicInfo: Partial<BasicInfo>): { isValid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!basicInfo.age || basicInfo.age < 18 || basicInfo.age > 50) {
      errors.push('Age must be between 18 and 50')
    }

    if (!basicInfo.height || basicInfo.height < 140 || basicInfo.height > 200) {
      errors.push('Height must be between 140 and 200 cm')
    }

    if (!basicInfo.location?.city) {
      errors.push('City is required')
    }

    if (!basicInfo.education?.degree) {
      errors.push('Education degree is required')
    }

    if (!basicInfo.occupation?.title) {
      errors.push('Occupation title is required')
    }

    if (!basicInfo.religion) {
      errors.push('Religion is required')
    }

    if (!basicInfo.mother_tongue) {
      errors.push('Mother tongue is required')
    }

    return {
      isValid: errors.length === 0,
      errors,
    }
  }

  /**
   * Validate preferences
   */
  static validatePreferences(preferences: Partial<UserPreferences>): {
    isValid: boolean
    errors: string[]
  } {
    const errors: string[] = []

    if (!preferences.age_range || preferences.age_range.min >= preferences.age_range.max) {
      errors.push('Age range minimum must be less than maximum')
    }

    if (!preferences.height_range || preferences.height_range.min >= preferences.height_range.max) {
      errors.push('Height range minimum must be less than maximum')
    }

    if (
      !preferences.location_radius ||
      preferences.location_radius < 10 ||
      preferences.location_radius > 500
    ) {
      errors.push('Location radius must be between 10 and 500 km')
    }

    return {
      isValid: errors.length === 0,
      errors,
    }
  }

  /**
   * Generate profile completion suggestions
   */
  static getCompletionSuggestions(profile: Profile | null): string[] {
    if (!profile) return ['Create your profile to get started']

    const suggestions: string[] = []

    if (!profile.basic_info?.age) suggestions.push('Add your age')
    if (!profile.basic_info?.height) suggestions.push('Add your height')
    if (!profile.basic_info?.location?.city) suggestions.push('Add your location')
    if (!profile.basic_info?.education?.degree) suggestions.push('Add your education details')
    if (!profile.basic_info?.occupation?.title) suggestions.push('Add your occupation')
    if (!profile.about_me || profile.about_me.length < 50)
      suggestions.push('Write a detailed about me section')
    if (!profile.preferences?.age_range) suggestions.push('Set your age preferences')
    if (!profile.preferences?.location_radius) suggestions.push('Set your location preferences')
    if (!profile.astro_details?.birth_date)
      suggestions.push('Add astrological details (optional but recommended)')

    return suggestions.slice(0, 3) // Return top 3 suggestions
  }
}

export default ProfileService
