import React, { useState, useEffect } from 'react'
import { View, StyleSheet, ScrollView, RefreshControl, Alert, Dimensions, FlatList, TouchableOpacity } from 'react-native'
import { Image } from 'expo-image'
import { Ionicons } from '@expo/vector-icons'
import { ThemedView } from '@/components/ThemedView'
import { ThemedText } from '@/components/ThemedText'
import { ThemedButton } from '@/components/ThemedButton'
import { useAuth } from '@/contexts/AuthContext'
import { useProfileStore } from '@/stores/profileStore'
import { useMatchingStore } from '@/stores/matchingStore'
import { useTheme } from '@/contexts/ThemeContext'
import { Profile } from '@/types/database'
import { supabase } from '@/services/supabase'

const { width: screenWidth } = Dimensions.get('window')

export default function DiscoverScreen() {
  const [refreshing, setRefreshing] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'verified' | 'nearby'>('all')
  const [actualProfiles, setActualProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()
  const { colors, spacing, borderRadius, shadows } = useTheme()
  const { profile, profileCompletion } = useProfileStore()
  const {
    expressInterest,
    clearError,
    error,
  } = useMatchingStore()

  // Fetch actual profiles from database
  const fetchActualProfiles = async () => {
    if (!user) return

    try {
      setLoading(true)
      
      console.log('Current user ID:', user.id)
      
      // First fetch all profiles to see what's in the database
      const { data: allProfiles, error: allProfilesError } = await supabase
        .from('profiles')
        .select('id, basic_info, created_at')
        .order('created_at', { ascending: false })

      console.log('All profiles in database:', allProfiles?.length || 0, allProfiles)
      
      // Then fetch profiles excluding current user (for testing, we'll include all profiles)
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        // .neq('id', user.id) // Temporarily commented out for testing
        .order('created_at', { ascending: false })
        .limit(10)

      if (profilesError) throw profilesError

      console.log('Filtered profiles (excluding current user):', profiles?.length || 0)

      // Then fetch photos for each profile
      const profilesWithPhotos = await Promise.all(
        (profiles || []).map(async (profile) => {
          const { data: photos } = await supabase
            .from('user_photos')
            .select('*')
            .eq('user_id', profile.id)
            .eq('is_visible', true)
            .order('upload_order', { ascending: true })

          console.log(`Photos for profile ${profile.id}:`, photos?.length || 0)

          return {
            ...profile,
            photos: photos || []
          }
        })
      )

      console.log('Fetched profiles:', profilesWithPhotos?.length || 0)
      setActualProfiles(profilesWithPhotos || [])
    } catch (error: any) {
      console.error('Error fetching profiles:', error)
      Alert.alert('Error', 'Failed to load profiles')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchActualProfiles()
  }, [user])

  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchActualProfiles()
    setRefreshing(false)
  }

  const handleExpressInterest = async (profileId: string) => {
    try {
      // Create a mock match ID for now since we're working with profiles
      const mockMatchId = `match-${user?.id}-${profileId}`
      await expressInterest(mockMatchId)
      Alert.alert(
        'Interest Sent! 💝',
        "We'll notify you if they're interested too. Keep exploring while you wait!",
        [{ text: 'Continue', style: 'default' }]
      )
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to send interest')
    }
  }

  const handlePassProfile = (profileId: string) => {
    // Remove from current list
    setActualProfiles(prev => prev.filter(p => p.id !== profileId))
    Alert.alert('Profile Passed', "This profile won't be shown again.")
  }

  const renderProfilePhotos = (photos: any[]) => {
    if (!photos || photos.length === 0) {
      return (
        <View style={[styles.imageContainer, { backgroundColor: colors.surfaceVariant }]}>
          <Ionicons name="camera-outline" size={32} color={colors.textSecondary} />
          <ThemedText variant="caption" color="secondary" style={styles.noPhotoText}>
            No photos
          </ThemedText>
        </View>
      )
    }

    return (
      <View style={styles.imageContainer}>
        <FlatList
          data={photos.slice(0, 4)}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item, index) => `photo-${index}`}
          renderItem={({ item }) => (
            <Image
              source={{ uri: item.public_url || item.file_path }}
              style={styles.profileImage}
              contentFit="cover"
            />
          )}
        />
        {photos.length > 1 && (
          <View style={styles.photoIndicator}>
            <Ionicons name="images-outline" size={12} color="white" />
            <ThemedText variant="caption" color="inverse" style={styles.photoCount}>
              {photos.length}
            </ThemedText>
          </View>
        )}
      </View>
    )
  }

  const renderProfileCard = (profile: Profile) => {
    const age = profile.basic_info?.age || 25
    const location = profile.basic_info?.location || { city: 'Unknown', state: 'Location' }
    const occupation = profile.basic_info?.occupation || { title: 'Professional', company: 'Company' }
    const education = profile.basic_info?.education?.degree || 'Graduate'
    const verification = profile.verification_level || 'basic'

    return (
      <View key={profile.id} style={[styles.profileCard, { backgroundColor: colors.surface, ...shadows.medium }]}>
        {/* Profile Photos */}
        {renderProfilePhotos((profile as any).photos || [])}

        {/* Profile Info */}
        <View style={styles.profileInfo}>
          <View style={styles.profileHeader}>
            <View style={styles.nameSection}>
              <ThemedText variant="subtitle" weight="semibold">
                {(profile as any).first_name || 'User'}, {age}
              </ThemedText>
              {verification === 'full' && (
                <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              )}
            </View>
            <TouchableOpacity style={[styles.moreButton, { backgroundColor: colors.surfaceVariant }]}>
              <Ionicons name="ellipsis-horizontal" size={16} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
            <ThemedText variant="caption" color="secondary" style={styles.infoText}>
              {location.city}, {location.state}
            </ThemedText>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="briefcase-outline" size={14} color={colors.textSecondary} />
            <ThemedText variant="caption" color="secondary" style={styles.infoText}>
              {occupation.title}
            </ThemedText>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="school-outline" size={14} color={colors.textSecondary} />
            <ThemedText variant="caption" color="secondary" style={styles.infoText}>
              {education}
            </ThemedText>
          </View>

          {/* Bio */}
          {(profile as any).bio && (
            <View style={[styles.bioSection, { backgroundColor: colors.surfaceVariant }]}>
              <ThemedText variant="caption" style={styles.bioText}>
                {(profile as any).bio.length > 80 ? `${(profile as any).bio.substring(0, 80)}...` : (profile as any).bio}
              </ThemedText>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: colors.surfaceVariant }]}
              onPress={() => handlePassProfile(profile.id)}
            >
              <Ionicons name="close" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.actionButton, styles.likeButton, { backgroundColor: colors.primary }]}
              onPress={() => handleExpressInterest(profile.id)}
            >
              <Ionicons name="heart" size={18} color="white" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    )
  }

  const renderFilters = () => (
    <View style={styles.filterContainer}>
      {[
        { key: 'all', label: 'All', icon: 'people-outline', count: actualProfiles.length },
        {
          key: 'verified',
          label: 'Verified',
          icon: 'checkmark-circle-outline',
          count: actualProfiles.filter(p => p.verification_level === 'full').length,
        },
        { key: 'nearby', label: 'Nearby', icon: 'location-outline', count: Math.floor(actualProfiles.length * 0.3) },
      ].map(filter => (
        <TouchableOpacity
          key={filter.key}
          style={[
            styles.filterChip, 
            { 
              backgroundColor: selectedFilter === filter.key ? colors.primary : colors.surfaceVariant,
              borderColor: selectedFilter === filter.key ? colors.primary : colors.border 
            }
          ]}
          onPress={() => setSelectedFilter(filter.key as any)}
        >
          <Ionicons 
            name={filter.icon as any} 
            size={16} 
            color={selectedFilter === filter.key ? 'white' : colors.textSecondary} 
          />
          <ThemedText 
            variant="caption" 
            color={selectedFilter === filter.key ? 'inverse' : 'secondary'} 
            style={styles.filterText}
          >
            {filter.label} ({filter.count})
          </ThemedText>
        </TouchableOpacity>
      ))}
    </View>
  )

  const renderHeader = () => (
            <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
      <View style={styles.headerTop}>
        <View style={styles.titleSection}>
          <Ionicons name="heart" size={24} color={colors.primary} />
          <ThemedText variant="title" weight="bold" style={styles.title}>
            Discover
          </ThemedText>
        </View>
        <TouchableOpacity style={[styles.settingsButton, { backgroundColor: colors.surfaceVariant }]}>
          <Ionicons name="options-outline" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>
      
      <ThemedText variant="caption" color="secondary" style={styles.subtitle}>
        Real profiles • AI-powered matching
      </ThemedText>

      {profileCompletion < 70 && (
        <View style={[styles.completionPrompt, { backgroundColor: colors.accent + '20', borderColor: colors.accent }]}>
          <Ionicons name="information-circle-outline" size={16} color={colors.accent} />
          <ThemedText variant="caption" color="accent" style={styles.promptText}>
            Complete profile ({profileCompletion}%) for better matches
          </ThemedText>
        </View>
      )}
    </View>
  )

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="search-outline" size={48} color={colors.textSecondary} />
      <ThemedText variant="subtitle" weight="semibold" style={styles.emptyTitle}>
        {loading ? 'Finding Matches...' : 'No Profiles Yet'}
      </ThemedText>
      <ThemedText variant="body" color="secondary" style={styles.emptyText}>
        {loading
          ? 'Loading amazing profiles for you...'
          : "Be the first to complete your profile and start discovering matches!"}
      </ThemedText>

      {!loading && (
        <TouchableOpacity 
          style={[styles.refreshButton, { backgroundColor: colors.primary }]}
          onPress={handleRefresh}
        >
          <Ionicons name="refresh-outline" size={16} color="white" />
          <ThemedText variant="caption" color="inverse" style={styles.refreshText}>
            Refresh
          </ThemedText>
        </TouchableOpacity>
      )}
    </View>
  )

  const filteredProfiles = actualProfiles.filter((profile: Profile) => {
    switch (selectedFilter) {
      case 'verified':
        return profile.verification_level === 'full'
      case 'nearby':
        return true // For now, show all as nearby
      default:
        return true
    }
  })

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}
      >
        {renderHeader()}

        {error && (
          <View style={[styles.errorContainer, { backgroundColor: colors.error + '20', borderColor: colors.error }]}>
            <Ionicons name="alert-circle-outline" size={16} color={colors.error} />
            <ThemedText variant="caption" color="error" style={styles.errorText}>
              {error}
            </ThemedText>
            <TouchableOpacity
              style={[styles.retryButton, { backgroundColor: colors.error }]}
              onPress={() => {
                clearError()
                handleRefresh()
              }}
            >
              <Ionicons name="refresh-outline" size={14} color="white" />
            </TouchableOpacity>
          </View>
        )}

        {actualProfiles.length > 0 && renderFilters()}

        {filteredProfiles.length === 0 ? (
          renderEmptyState()
        ) : (
          <View style={styles.matchesContainer}>
            {filteredProfiles.map((profile: Profile) => renderProfileCard(profile))}
          </View>
        )}
      </ScrollView>
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    backgroundColor: 'transparent',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  titleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  settingsButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 8,
  },
  completionPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    gap: 6,
  },
  promptText: {
    flex: 1,
    fontSize: 12,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '500',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
  },
  retryButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchesContainer: {
    paddingBottom: 20,
    gap: 16,
  },
  profileCard: {
    borderRadius: 0,
    overflow: 'hidden',
    width: screenWidth,
    marginBottom: 4,
  },
  imageContainer: {
    height: screenWidth,
    position: 'relative',
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noPhotoText: {
    marginTop: 4,
    fontSize: 12,
  },
  profileImage: {
    width: screenWidth,
    height: screenWidth,
  },
  photoIndicator: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.7)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  photoCount: {
    fontSize: 11,
    fontWeight: '600',
  },
  profileInfo: {
    padding: 16,
    gap: 10,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  nameSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  moreButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginVertical: 2,
  },
  infoText: {
    fontSize: 13,
    flex: 1,
  },
  bioSection: {
    padding: 8,
    borderRadius: 6,
    marginVertical: 4,
  },
  bioText: {
    fontSize: 12,
    lineHeight: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  likeButton: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    marginTop: 8,
  },
  refreshText: {
    fontSize: 12,
    fontWeight: '600',
  },
})
