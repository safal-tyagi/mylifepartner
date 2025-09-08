import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Match, Conversation, Profile } from '@/types/database'
import MatchingService from '@/services/matching'

interface MatchingState {
  // Current matches data
  matches: Match[]
  conversations: Conversation[]
  dailyMatches: Match[]
  recommendations: Profile[]

  // UI state
  isLoadingMatches: boolean
  isLoadingConversations: boolean
  isLoadingRecommendations: boolean
  currentMatchIndex: number
  error: string | null

  // Filters and preferences
  filters: MatchFilters

  // Actions
  setMatches: (matches: Match[]) => void
  setConversations: (conversations: Conversation[]) => void
  setDailyMatches: (matches: Match[]) => void
  setRecommendations: (recommendations: Profile[]) => void
  addMatch: (match: Match) => void
  updateMatch: (matchId: string, updates: Partial<Match>) => void
  removeMatch: (matchId: string) => void
  setCurrentMatchIndex: (index: number) => void
  setLoadingMatches: (loading: boolean) => void
  setLoadingConversations: (loading: boolean) => void
  setLoadingRecommendations: (loading: boolean) => void
  setError: (error: string | null) => void
  updateFilters: (filters: Partial<MatchFilters>) => void
  expressInterest: (matchId: string) => Promise<boolean>
  passOnMatch: (matchId: string) => void
  clearMatches: () => void
  clearError: () => void
  fetchDailyMatches: (userId: string) => Promise<void>
  fetchRecommendations: (userId: string) => Promise<void>
}

interface MatchFilters {
  ageRange: { min: number; max: number }
  heightRange: { min: number; max: number }
  distance: number
  education: string[]
  occupation: string[]
  religion: string[]
  diet: string[]
  verificationLevel: string[]
  showOnlyVerified: boolean
}

const defaultFilters: MatchFilters = {
  ageRange: { min: 21, max: 35 },
  heightRange: { min: 150, max: 200 },
  distance: 50, // km
  education: [],
  occupation: [],
  religion: [],
  diet: [],
  verificationLevel: [],
  showOnlyVerified: false,
}

export const useMatchingStore = create<MatchingState>()(
  persist(
    (set, get) => ({
      // Initial state
      matches: [],
      conversations: [],
      dailyMatches: [],
      recommendations: [],
      isLoadingMatches: false,
      isLoadingConversations: false,
      isLoadingRecommendations: false,
      currentMatchIndex: 0,
      error: null,
      filters: defaultFilters,

      // Actions
      setMatches: matches => set({ matches }),

      setConversations: conversations => set({ conversations }),

      setDailyMatches: matches => set({ dailyMatches: matches }),

      setRecommendations: recommendations => set({ recommendations }),

      addMatch: match =>
        set(state => ({
          matches: [match, ...state.matches],
        })),

      updateMatch: (matchId, updates) =>
        set(state => ({
          matches: state.matches.map(match =>
            match.id === matchId ? { ...match, ...updates } : match
          ),
        })),

      removeMatch: matchId =>
        set(state => ({
          matches: state.matches.filter(match => match.id !== matchId),
        })),

      setCurrentMatchIndex: index => set({ currentMatchIndex: index }),

      setLoadingMatches: loading => set({ isLoadingMatches: loading }),

      setLoadingConversations: loading => set({ isLoadingConversations: loading }),

      setLoadingRecommendations: loading => set({ isLoadingRecommendations: loading }),

      setError: error => set({ error }),

      clearError: () => set({ error: null }),

      updateFilters: newFilters =>
        set(state => ({
          filters: { ...state.filters, ...newFilters },
        })),

      expressInterest: async (matchId: string) => {
        try {
          const isMutual = await MatchingService.expressInterest(matchId)

          set(state => ({
            matches: state.matches.map(match =>
              match.id === matchId ? { ...match, user_interested: true } : match
            ),
            dailyMatches: state.dailyMatches.map(match =>
              match.id === matchId ? { ...match, user_interested: true } : match
            ),
          }))

          return isMutual
        } catch (error: any) {
          set({ error: error.message })
          throw error
        }
      },

      passOnMatch: matchId =>
        set(state => ({
          matches: state.matches.filter(match => match.id !== matchId),
          dailyMatches: state.dailyMatches.filter(match => match.id !== matchId),
        })),

      fetchDailyMatches: async (userId: string) => {
        try {
          set({ isLoadingMatches: true, error: null })
          const matches = await MatchingService.getDailyMatches(userId)

          // Convert profiles to matches for display
          const matchData = matches.map(profile => ({
            id: `daily-${profile.id}`,
            user_id: userId,
            matched_user_id: profile.id,
            compatibility_score: 75 + Math.random() * 20,
            ai_explanation: {
              score: 80 + Math.random() * 15,
              commonalities: ['Travel', 'Technology', 'Family Values'],
              differences: ['Food preferences'],
              conversation_starters: ['Favorite destinations'],
              potential_challenges: ['Different time zones'],
              summary: 'Strong compatibility based on shared values and interests.',
            },
            user_interested: false,
            matched_user_interested: false,
            created_at: new Date().toISOString(),
          }))

          set({ dailyMatches: matchData })
        } catch (error: any) {
          set({ error: error.message })
        } finally {
          set({ isLoadingMatches: false })
        }
      },

      fetchRecommendations: async (userId: string) => {
        try {
          set({ isLoadingRecommendations: true, error: null })
          const filters = get().filters
          const recommendations = await MatchingService.getPotentialMatches(userId, filters, 20)
          set({ recommendations })
        } catch (error: any) {
          set({ error: error.message })
        } finally {
          set({ isLoadingRecommendations: false })
        }
      },

      clearMatches: () =>
        set({
          matches: [],
          conversations: [],
          dailyMatches: [],
          recommendations: [],
          currentMatchIndex: 0,
          error: null,
        }),
    }),
    {
      name: 'matching-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({
        filters: state.filters,
        currentMatchIndex: state.currentMatchIndex,
      }),
    }
  )
)

// Selectors
export const useCurrentMatch = () => {
  const { matches, currentMatchIndex } = useMatchingStore()
  return matches[currentMatchIndex] || null
}

export const useMutualMatches = () => {
  const matches = useMatchingStore(state => state.matches)
  return matches.filter(match => match.user_interested && match.matched_user_interested)
}

export const usePendingInterests = () => {
  const matches = useMatchingStore(state => state.matches)
  return matches.filter(match => match.user_interested && !match.matched_user_interested)
}

export const useReceivedInterests = () => {
  const matches = useMatchingStore(state => state.matches)
  return matches.filter(match => !match.user_interested && match.matched_user_interested)
}
