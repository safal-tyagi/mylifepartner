import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  Profile,
  UserSubscription,
  BasicInfo,
  UserPreferences,
  AstroDetails,
} from '@/types/database'
import ProfileService from '@/services/profile'

interface ProfileState {
  profile: Profile | null
  subscription: UserSubscription | null
  profileCompletion: number
  profileStats: {
    matches: number
    interestsSent: number
    profileViews: number
  }
  isLoading: boolean
  error: string | null

  // Actions
  setProfile: (profile: Profile | null) => void
  setSubscription: (subscription: UserSubscription | null) => void
  setProfileCompletion: (completion: number) => void
  updateProfile: (updates: Partial<Profile>) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  clearProfile: () => void

  // API Actions
  fetchProfile: (userId: string) => Promise<void>
  saveProfile: (userId: string, updates: Partial<Profile>) => Promise<boolean>
  updateBasicInfo: (userId: string, basicInfo: BasicInfo, aboutMe?: string) => Promise<boolean>
  updatePreferences: (userId: string, preferences: UserPreferences) => Promise<boolean>
  updateAstroDetails: (userId: string, astroDetails: AstroDetails) => Promise<boolean>
  fetchProfileStats: (userId: string) => Promise<void>
  calculateCompletion: () => void
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set, get) => ({
      // Initial state
      profile: null,
      subscription: null,
      profileCompletion: 0,
      profileStats: {
        matches: 0,
        interestsSent: 0,
        profileViews: 0,
      },
      isLoading: false,
      error: null,

      // Actions
      setProfile: profile => {
        set({ profile, error: null })
        get().calculateCompletion()
      },

      setSubscription: subscription => set({ subscription }),

      setProfileCompletion: completion => set({ profileCompletion: completion }),

      updateProfile: updates => {
        set(state => ({
          profile: state.profile ? { ...state.profile, ...updates } : null,
        }))
        get().calculateCompletion()
      },

      setLoading: loading => set({ isLoading: loading }),

      setError: error => set({ error }),

      clearProfile: () =>
        set({
          profile: null,
          subscription: null,
          profileCompletion: 0,
          profileStats: {
            matches: 0,
            interestsSent: 0,
            profileViews: 0,
          },
          error: null,
        }),

      // API Actions
      fetchProfile: async (userId: string) => {
        try {
          set({ isLoading: true, error: null })
          const profile = await ProfileService.getProfile(userId)
          set({ profile, isLoading: false })
          get().calculateCompletion()
        } catch (error) {
          set({ error: 'Failed to fetch profile', isLoading: false })
        }
      },

      saveProfile: async (userId: string, updates: Partial<Profile>) => {
        try {
          console.log('ProfileStore.saveProfile called with:', { userId, updates })
          set({ isLoading: true, error: null })
          const result = await ProfileService.updateProfile(userId, updates)

          if (result.success) {
            console.log('Profile save successful, updating local state')
            get().updateProfile(updates)
            set({ isLoading: false })
            return true
          } else {
            console.error('Profile save failed:', result.error)
            set({ error: result.error || 'Failed to save profile', isLoading: false })
            return false
          }
        } catch (error) {
          console.error('Error in saveProfile:', error)
          set({ error: 'Failed to save profile', isLoading: false })
          return false
        }
      },

      updateBasicInfo: async (userId: string, basicInfo: BasicInfo, aboutMe?: string) => {
        try {
          set({ isLoading: true, error: null })
          const result = await ProfileService.updateBasicInfo(userId, basicInfo, aboutMe)

          if (result.success) {
            get().updateProfile({ basic_info: basicInfo, about_me: aboutMe })
            set({ isLoading: false })
            return true
          } else {
            set({ error: result.error || 'Failed to update basic info', isLoading: false })
            return false
          }
        } catch (error) {
          set({ error: 'Failed to update basic info', isLoading: false })
          return false
        }
      },

      updatePreferences: async (userId: string, preferences: UserPreferences) => {
        try {
          set({ isLoading: true, error: null })
          const result = await ProfileService.updatePreferences(userId, preferences)

          if (result.success) {
            get().updateProfile({ preferences })
            set({ isLoading: false })
            return true
          } else {
            set({ error: result.error || 'Failed to update preferences', isLoading: false })
            return false
          }
        } catch (error) {
          set({ error: 'Failed to update preferences', isLoading: false })
          return false
        }
      },

      updateAstroDetails: async (userId: string, astroDetails: AstroDetails) => {
        try {
          set({ isLoading: true, error: null })
          const result = await ProfileService.updateAstroDetails(userId, astroDetails)

          if (result.success) {
            get().updateProfile({ astro_details: astroDetails })
            set({ isLoading: false })
            return true
          } else {
            set({ error: result.error || 'Failed to update astrology details', isLoading: false })
            return false
          }
        } catch (error) {
          set({ error: 'Failed to update astrology details', isLoading: false })
          return false
        }
      },

      fetchProfileStats: async (userId: string) => {
        try {
          const stats = await ProfileService.getProfileStats(userId)
          set({ profileStats: stats })
        } catch (error) {
          console.error('Failed to fetch profile stats:', error)
        }
      },

      calculateCompletion: () => {
        const profile = get().profile
        const completion = ProfileService.calculateProfileCompletion(profile)
        set({ profileCompletion: completion })
      },
    }),
    {
      name: 'profile-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({
        profile: state.profile,
        subscription: state.subscription,
        profileCompletion: state.profileCompletion,
        profileStats: state.profileStats,
      }),
    }
  )
)

// Selectors for commonly used computed values
export const useIsProfileComplete = () => {
  const profileCompletion = useProfileStore(state => state.profileCompletion)
  return profileCompletion >= 70
}

export const useCanSendInterests = () => {
  const subscription = useProfileStore(state => state.subscription)
  if (!subscription) return false

  const monthlyLimit = subscription.features?.monthly_interests || 0
  // TODO: Track current month's interests used
  return monthlyLimit > 0
}

export const useVerificationLevel = () => {
  const profile = useProfileStore(state => state.profile)
  return profile?.verification_level || 'unverified'
}
