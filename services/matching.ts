import { supabase } from './supabase'
import OpenAIService from './openai'
import { Profile, Match } from '@/types/database'

interface MatchingFilters {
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

class MatchingService {
  // Calculate compatibility score using vector similarity and hard filters
  private calculateCompatibilityScore(userProfile: Profile, candidateProfile: Profile): number {
    let score = 0

    // Vector similarity (50% weight)
    if (userProfile.personality_embedding && candidateProfile.personality_embedding) {
      const similarity = this.cosineSimilarity(
        userProfile.personality_embedding,
        candidateProfile.personality_embedding
      )
      score += similarity * 50
    }

    // Age compatibility (15% weight)
    const ageDiff = Math.abs(
      (userProfile.basic_info?.age || 0) - (candidateProfile.basic_info?.age || 0)
    )
    const ageScore = Math.max(0, 15 - ageDiff * 3)
    score += ageScore

    // Education compatibility (15% weight)
    const userEducation = userProfile.basic_info?.education?.degree || ''
    const candidateEducation = candidateProfile.basic_info?.education?.degree || ''
    if (this.isEducationCompatible(userEducation, candidateEducation)) {
      score += 15
    }

    // Lifestyle compatibility (10% weight)
    if (userProfile.basic_info?.diet === candidateProfile.basic_info?.diet) {
      score += 5
    }
    if (userProfile.basic_info?.smoking === candidateProfile.basic_info?.smoking) {
      score += 3
    }
    if (userProfile.basic_info?.drinking === candidateProfile.basic_info?.drinking) {
      score += 2
    }

    // Religious compatibility (10% weight)
    if (userProfile.basic_info?.religion === candidateProfile.basic_info?.religion) {
      score += 10
    }

    return Math.min(100, Math.max(0, score))
  }

  // Calculate cosine similarity between two vectors
  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0

    let dotProduct = 0
    let normA = 0
    let normB = 0

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i]
      normA += a[i] * a[i]
      normB += b[i] * b[i]
    }

    const magnitude = Math.sqrt(normA) * Math.sqrt(normB)
    return magnitude === 0 ? 0 : dotProduct / magnitude
  }

  // Check education compatibility
  private isEducationCompatible(education1: string, education2: string): boolean {
    const levelMap: Record<string, number> = {
      high_school: 1,
      diploma: 2,
      bachelors: 3,
      masters: 4,
      phd: 5,
      professional: 4,
    }

    const level1 = levelMap[education1.toLowerCase()] || 3
    const level2 = levelMap[education2.toLowerCase()] || 3

    // Compatible if within 1 level difference
    return Math.abs(level1 - level2) <= 1
  }

  // Get potential matches for a user
  async getPotentialMatches(
    userId: string,
    filters: MatchingFilters,
    limit: number = 20
  ): Promise<Profile[]> {
    const { data: userProfile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (!userProfile) throw new Error('User profile not found')

    // Build query with filters
    let query = supabase
      .from('profiles')
      .select('*')
      .neq('id', userId) // Exclude self
      .gte('basic_info->age', filters.ageRange.min)
      .lte('basic_info->age', filters.ageRange.max)
      .gte('basic_info->height', filters.heightRange.min)
      .lte('basic_info->height', filters.heightRange.max)

    if (filters.showOnlyVerified) {
      query = query.in('verification_level', ['identity', 'professional', 'full'])
    }

    if (filters.religion.length > 0) {
      query = query.in('basic_info->religion', filters.religion)
    }

    if (filters.diet.length > 0) {
      query = query.in('basic_info->diet', filters.diet)
    }

    const { data: candidates, error } = await query.limit(limit * 2) // Get more for filtering

    if (error) throw error

    // Filter out existing matches
    const { data: existingMatches } = await supabase
      .from('matches')
      .select('matched_user_id')
      .eq('user_id', userId)

    const existingMatchIds = existingMatches?.map(m => m.matched_user_id) || []

    const filteredCandidates =
      candidates?.filter(candidate => !existingMatchIds.includes(candidate.id)) || []

    // Calculate scores and sort
    const scoredCandidates = filteredCandidates
      .map(candidate => ({
        profile: candidate,
        score: this.calculateCompatibilityScore(userProfile, candidate),
      }))
      .filter(item => item.score >= 40) // Minimum compatibility threshold
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)

    return scoredCandidates.map(item => item.profile)
  }

  // Create a match with AI explanation
  async createMatch(userId: string, matchedUserId: string): Promise<Match> {
    const [userProfile, matchProfile] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).single(),
      supabase.from('profiles').select('*').eq('id', matchedUserId).single(),
    ])

    if (!userProfile.data || !matchProfile.data) {
      throw new Error('Profiles not found')
    }

    const compatibilityScore = this.calculateCompatibilityScore(userProfile.data, matchProfile.data)

    // Generate AI explanation
    const aiExplanation = await OpenAIService.generateMatchExplanation(
      userProfile.data,
      matchProfile.data,
      compatibilityScore
    )

    // Calculate astrological compatibility if data available
    let astroCompatibility = null
    if (userProfile.data.astro_details && matchProfile.data.astro_details) {
      astroCompatibility = await this.calculateAstroCompatibility(
        userProfile.data.astro_details,
        matchProfile.data.astro_details
      )
    }

    const matchData = {
      user_id: userId,
      matched_user_id: matchedUserId,
      compatibility_score: compatibilityScore,
      ai_explanation: aiExplanation,
      astro_compatibility: astroCompatibility,
      user_interested: false,
      matched_user_interested: false,
      created_at: new Date().toISOString(),
    }

    const { data: match, error } = await supabase
      .from('matches')
      .insert(matchData)
      .select()
      .single()

    if (error) throw error

    // Create reverse match for the other user
    const reverseMatchData = {
      user_id: matchedUserId,
      matched_user_id: userId,
      compatibility_score: compatibilityScore,
      ai_explanation: aiExplanation,
      astro_compatibility: astroCompatibility,
      user_interested: false,
      matched_user_interested: false,
      created_at: new Date().toISOString(),
    }

    await supabase.from('matches').insert(reverseMatchData)

    return match
  }

  // Calculate astrological compatibility (basic implementation)
  private async calculateAstroCompatibility(userAstro: any, matchAstro: any): Promise<any> {
    // This is a simplified version - in production, you'd use a proper astrology library
    const gunaPoints = this.calculateGunaPoints(userAstro, matchAstro)
    const manglikCompatible = this.checkManglikCompatibility(userAstro, matchAstro)

    let rating: 'excellent' | 'good' | 'average' | 'poor'
    if (gunaPoints >= 28) rating = 'excellent'
    else if (gunaPoints >= 20) rating = 'good'
    else if (gunaPoints >= 14) rating = 'average'
    else rating = 'poor'

    return {
      guna_score: gunaPoints,
      manglik_compatible: manglikCompatible,
      overall_rating: rating,
      detailed_report: {
        varna: Math.floor(Math.random() * 2) + 1, // Simplified
        vashya: Math.floor(Math.random() * 3) + 1,
        tara: Math.floor(Math.random() * 4) + 1,
        yoni: Math.floor(Math.random() * 5) + 1,
        graha_maitri: Math.floor(Math.random() * 6) + 1,
        gana: Math.floor(Math.random() * 7) + 1,
        bhakoot: Math.floor(Math.random() * 8) + 1,
        nadi: Math.floor(Math.random() * 9) + 1,
      },
    }
  }

  private calculateGunaPoints(userAstro: any, matchAstro: any): number {
    // Simplified guna calculation - in production, use proper astrology calculations
    return Math.floor(Math.random() * 36) + 1
  }

  private checkManglikCompatibility(userAstro: any, matchAstro: any): boolean {
    const userManglik = userAstro.manglik_status || false
    const matchManglik = matchAstro.manglik_status || false

    // Both manglik or both non-manglik is compatible
    return userManglik === matchManglik
  }

  // Express interest in a match
  async expressInterest(matchId: string): Promise<boolean> {
    const { data: match, error } = await supabase
      .from('matches')
      .update({ user_interested: true })
      .eq('id', matchId)
      .select()
      .single()

    if (error) throw error

    // Check if it's a mutual match
    if (match.matched_user_interested) {
      // Create conversation
      await this.createConversation(match.user_id, match.matched_user_id)
      return true // Mutual match
    }

    return false // Interest expressed but not mutual yet
  }

  // Create a conversation when there's mutual interest
  private async createConversation(user1Id: string, user2Id: string) {
    const conversationData = {
      user1_id: user1Id,
      user2_id: user2Id,
      status: 'mutual_interest' as const,
      photos_revealed: false,
      contact_exchanged: false,
      created_at: new Date().toISOString(),
    }

    const { error } = await supabase.from('conversations').insert(conversationData)

    if (error) throw error
  }

  // Get daily matches for a user
  async getDailyMatches(userId: string): Promise<Profile[]> {
    const filters: MatchingFilters = {
      ageRange: { min: 21, max: 35 },
      heightRange: { min: 150, max: 200 },
      distance: 50,
      education: [],
      occupation: [],
      religion: [],
      diet: [],
      verificationLevel: [],
      showOnlyVerified: false,
    }

    return this.getPotentialMatches(userId, filters, 5) // 5 daily matches
  }
}

export default new MatchingService()
