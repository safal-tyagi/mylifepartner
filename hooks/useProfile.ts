import { useState, useEffect } from 'react'
import { useProfileStore } from '@/stores/profileStore'
import {
  supabase,
  getCurrentUser,
  getProfile,
  updateProfile,
  createProfile,
} from '@/services/supabase'
import { Profile } from '@/types/database'

export const useProfile = () => {
  const {
    profile,
    profileCompletion,
    isLoading,
    error,
    setProfile,
    setProfileCompletion,
    setLoading,
    setError,
    updateProfile: updateLocalProfile,
  } = useProfileStore()

  // Fetch current user's profile
  const fetchProfile = async () => {
    try {
      setLoading(true)
      setError(null)

      const user = await getCurrentUser()
      if (!user) {
        setProfile(null)
        return
      }

      const profileData = await getProfile(user.id)
      setProfile(profileData)
      setProfileCompletion(calculateProfileCompletion(profileData))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  // Update profile
  const updateUserProfile = async (updates: Partial<Profile>) => {
    if (!profile?.id) throw new Error('No profile to update')

    try {
      setLoading(true)
      setError(null)

      const updatedProfile = await updateProfile(profile.id, updates)
      setProfile(updatedProfile)
      setProfileCompletion(calculateProfileCompletion(updatedProfile))

      return updatedProfile
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile')
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Create new profile
  const createUserProfile = async (profileData: any) => {
    try {
      setLoading(true)
      setError(null)

      const user = await getCurrentUser()
      if (!user) throw new Error('Not authenticated')

      const newProfile = await createProfile({
        id: user.id,
        ...profileData,
        profile_completion: calculateProfileCompletion(profileData),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })

      setProfile(newProfile)
      setProfileCompletion(newProfile.profile_completion)

      return newProfile
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create profile')
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Calculate profile completion percentage
  const calculateProfileCompletion = (profileData: any): number => {
    if (!profileData) return 0

    const requiredFields = [
      'basic_info.age',
      'basic_info.height',
      'basic_info.location.city',
      'basic_info.education.degree',
      'basic_info.occupation.title',
      'basic_info.religion',
      'basic_info.diet',
      'about_me',
      'preferences.age_range',
      'preferences.location_radius',
    ]

    const completedFields = requiredFields.filter(field => {
      const value = getNestedValue(profileData, field)
      return value !== null && value !== undefined && value !== ''
    })

    return Math.round((completedFields.length / requiredFields.length) * 100)
  }

  // Helper function to get nested object values
  const getNestedValue = (obj: any, path: string): any => {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : null
    }, obj)
  }

  // Load profile on mount
  useEffect(() => {
    if (!profile) {
      fetchProfile()
    }
  }, [])

  return {
    profile,
    profileCompletion,
    isLoading,
    error,
    fetchProfile,
    updateProfile: updateUserProfile,
    createProfile: createUserProfile,
    calculateProfileCompletion,
  }
}

export const useProfileValidation = () => {
  const { profile, profileCompletion } = useProfileStore()

  const isBasicInfoComplete = () => {
    if (!profile?.basic_info) return false

    return !!(
      profile.basic_info.age &&
      profile.basic_info.height &&
      profile.basic_info.location &&
      profile.basic_info.education &&
      profile.basic_info.occupation
    )
  }

  const isPreferencesComplete = () => {
    if (!profile?.preferences) return false

    return !!(profile.preferences.age_range && profile.preferences.location_radius)
  }

  const canAccessMainApp = () => {
    return profileCompletion >= 70
  }

  const getMissingFields = (): string[] => {
    const missing: string[] = []

    if (!profile) return ['Complete profile setup']

    if (!profile.basic_info?.age) missing.push('Age')
    if (!profile.basic_info?.height) missing.push('Height')
    if (!profile.basic_info?.location?.city) missing.push('Location')
    if (!profile.basic_info?.education?.degree) missing.push('Education')
    if (!profile.basic_info?.occupation?.title) missing.push('Occupation')
    if (!profile.basic_info?.religion) missing.push('Religion')
    if (!profile.about_me) missing.push('About Me')
    if (!profile.preferences?.age_range) missing.push('Age Preference')
    if (!profile.preferences?.location_radius) missing.push('Distance Preference')

    return missing
  }

  return {
    isBasicInfoComplete,
    isPreferencesComplete,
    canAccessMainApp,
    getMissingFields,
    completionPercentage: profileCompletion,
  }
}

export const useProfileUpload = () => {
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const uploadPhoto = async (uri: string, fileName: string): Promise<string> => {
    try {
      setUploading(true)
      setUploadError(null)

      const user = await getCurrentUser()
      if (!user) throw new Error('Not authenticated')

      // Convert URI to blob for upload
      const response = await fetch(uri)
      const blob = await response.blob()

      const filePath = `${user.id}/${fileName}`

      const { data, error } = await supabase.storage.from('profile-photos').upload(filePath, blob, {
        cacheControl: '3600',
        upsert: true,
      })

      if (error) throw error

      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from('profile-photos').getPublicUrl(filePath)

      return publicUrl
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upload failed'
      setUploadError(message)
      throw new Error(message)
    } finally {
      setUploading(false)
    }
  }

  const uploadDocument = async (uri: string, fileName: string): Promise<string> => {
    try {
      setUploading(true)
      setUploadError(null)

      const user = await getCurrentUser()
      if (!user) throw new Error('Not authenticated')

      const response = await fetch(uri)
      const blob = await response.blob()

      const filePath = `${user.id}/documents/${fileName}`

      const { data, error } = await supabase.storage
        .from('verification-docs')
        .upload(filePath, blob, {
          cacheControl: '3600',
          upsert: true,
        })

      if (error) throw error

      const {
        data: { publicUrl },
      } = supabase.storage.from('verification-docs').getPublicUrl(filePath)

      return publicUrl
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upload failed'
      setUploadError(message)
      throw new Error(message)
    } finally {
      setUploading(false)
    }
  }

  return {
    uploading,
    uploadError,
    uploadPhoto,
    uploadDocument,
  }
}
