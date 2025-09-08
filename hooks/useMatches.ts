import { useState, useEffect } from 'react'
import { useProfileStore } from '@/stores/profileStore'
import { useMatchingStore } from '@/stores/matchingStore'
import MatchingService from '@/services/matching'
import { Profile } from '@/types/database'

export const useMatches = () => {
  const profile = useProfileStore(state => state.profile)
  const { matches, isLoadingMatches, setMatches, setLoadingMatches, filters } = useMatchingStore()

  const [error, setError] = useState<string | null>(null)

  const fetchMatches = async () => {
    if (!profile?.id) return

    try {
      setLoadingMatches(true)
      setError(null)

      const potentialMatches = await MatchingService.getPotentialMatches(profile.id, filters, 20)

      // Create match records for each potential match
      const matchPromises = potentialMatches.map(match =>
        MatchingService.createMatch(profile.id, match.id)
      )

      const newMatches = await Promise.all(matchPromises)
      setMatches(newMatches)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load matches')
    } finally {
      setLoadingMatches(false)
    }
  }

  const expressInterest = async (matchId: string) => {
    try {
      const isMutual = await MatchingService.expressInterest(matchId)

      // Update local state
      useMatchingStore.getState().expressInterest(matchId)

      return isMutual
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to express interest')
      return false
    }
  }

  const passOnMatch = (matchId: string) => {
    useMatchingStore.getState().passOnMatch(matchId)
  }

  useEffect(() => {
    if (profile?.id && matches.length === 0) {
      fetchMatches()
    }
  }, [profile?.id])

  return {
    matches,
    isLoading: isLoadingMatches,
    error,
    fetchMatches,
    expressInterest,
    passOnMatch,
  }
}

export const useDailyMatches = () => {
  const profile = useProfileStore(state => state.profile)
  const { dailyMatches, setDailyMatches } = useMatchingStore()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchDailyMatches = async () => {
    if (!profile?.id) return

    try {
      setIsLoading(true)
      setError(null)

      const matches = await MatchingService.getDailyMatches(profile.id)

      // Convert profiles to matches with AI explanations
      const matchPromises = matches.map(match => MatchingService.createMatch(profile.id, match.id))

      const dailyMatchesData = await Promise.all(matchPromises)
      setDailyMatches(dailyMatchesData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load daily matches')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    // Fetch daily matches if we don't have any or if it's a new day
    const lastFetch = localStorage.getItem('lastDailyMatchFetch')
    const today = new Date().toDateString()

    if (!lastFetch || lastFetch !== today || dailyMatches.length === 0) {
      fetchDailyMatches()
      localStorage.setItem('lastDailyMatchFetch', today)
    }
  }, [profile?.id])

  return {
    dailyMatches,
    isLoading,
    error,
    fetchDailyMatches,
  }
}
