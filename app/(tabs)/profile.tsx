import React, { useEffect, useState } from 'react'
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  FlatList,
  Dimensions,
} from 'react-native'
import { router } from 'expo-router'
import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { ThemedView } from '@/components/ThemedView'
import { ThemedText } from '@/components/ThemedText'
import { ThemedButton } from '@/components/ThemedButton'
import { useAuth } from '@/contexts/AuthContext'
import { useProfileStore } from '@/stores/profileStore'
import { useTheme } from '@/contexts/ThemeContext'
import ProfileService from '@/services/profile'
import PhotoService from '@/services/photo'
import { Ionicons } from '@expo/vector-icons'
import { formatEnumValue } from '@/constants/ProfileConstants'
import { UserPhoto } from '@/types/database'
import PhotoGrid from '@/components/PhotoGrid'
import PhotoUploadModal from '@/components/PhotoUploadModal'

const { width: screenWidth } = Dimensions.get('window')

export default function ProfileScreen() {
  const { user, signOut } = useAuth()
  const { colors, spacing, borderRadius, shadows } = useTheme()
  const { profile, profileCompletion, profileStats, fetchProfile, fetchProfileStats } =
    useProfileStore()

  const [photos, setPhotos] = useState<UserPhoto[]>([])
  const [profilePicture, setProfilePicture] = useState<UserPhoto | null>(null)
  const [uploadModalVisible, setUploadModalVisible] = useState(false)
  const [photosLoading, setPhotosLoading] = useState(true)
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0)

  useEffect(() => {
    if (user?.id) {
      fetchProfile(user.id)
      fetchProfileStats(user.id)
      loadUserPhotos()
    }
  }, [user?.id])

  const loadUserPhotos = async () => {
    if (!user?.id) return

    try {
      setPhotosLoading(true)
      const [userPhotos, userProfilePicture] = await Promise.all([
        PhotoService.getUserPhotos(user.id),
        PhotoService.getProfilePicture(user.id),
      ])

      setPhotos(userPhotos)
      setProfilePicture(userProfilePicture)
    } catch (error) {
      console.error('Error loading photos:', error)
    } finally {
      setPhotosLoading(false)
    }
  }

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: signOut,
      },
    ])
  }

  const handleEditProfile = () => {
    router.push('/profile-edit')
  }

  const handleSettings = () => {
    // TODO: Navigate to settings screen
    console.log('Settings')
  }

  const completionSuggestions = ProfileService.getCompletionSuggestions(profile)

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}
      >
        {/* Header with Actions */}
        <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <View style={styles.headerContent}>
            <View style={styles.titleSection}>
              <Ionicons name="person-circle-outline" size={24} color={colors.primary} />
              <ThemedText variant="title" weight="bold" style={styles.title}>
                Profile
              </ThemedText>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity 
                style={[styles.actionButton, { backgroundColor: colors.surfaceVariant }]} 
                onPress={handleEditProfile}
              >
                <Ionicons name="pencil" size={16} color={colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.actionButton, { backgroundColor: colors.surfaceVariant }]} 
                onPress={handleSettings}
              >
                <Ionicons name="settings-outline" size={16} color={colors.textSecondary} />
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.actionButton, { backgroundColor: colors.error + '20' }]} 
                onPress={handleSignOut}
              >
                <Ionicons name="log-out-outline" size={16} color={colors.error} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          {/* Photo Hero Section - Full Screen Photos */}
          <View style={styles.photoHeroSection}>
            {photos.length > 0 ? (
              <View style={styles.photoViewer}>
                <FlatList
                  data={photos}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={item => item.id}
                  onViewableItemsChanged={({ viewableItems }) => {
                    if (viewableItems.length > 0) {
                      setCurrentPhotoIndex(viewableItems[0].index || 0)
                    }
                  }}
                  viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
                  renderItem={({ item: photo }) => (
                    <View style={styles.photoSlide}>
                      <Image
                        source={{ uri: photo.public_url }}
                        style={styles.heroPhoto}
                        contentFit="cover"
                      />
                      {/* Photo description overlay */}
                      {photo.description && (
                        <LinearGradient
                          colors={['transparent', 'rgba(0,0,0,0.8)']}
                          style={styles.photoDescriptionOverlay}
                        >
                          <ThemedText style={styles.photoDescriptionText} color="inverse">
                            {photo.description}
                          </ThemedText>
                        </LinearGradient>
                      )}
                      {/* Verification badge */}
                      {photo.is_verified && (
                        <View style={styles.verificationBadgeHero}>
                          <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                        </View>
                      )}
                    </View>
                  )}
                />

                {/* Photo indicators */}
                {photos.length > 1 && (
                  <View style={styles.photoIndicators}>
                    {photos.map((_, index) => (
                      <View
                        key={index}
                        style={[
                          styles.indicator,
                          { backgroundColor: currentPhotoIndex === index ? 'white' : 'rgba(255,255,255,0.4)' }
                        ]}
                      />
                    ))}
                  </View>
                )}

                {/* Add photo button */}
                <TouchableOpacity
                  style={[styles.addPhotoFloatingButton, { backgroundColor: colors.primary, ...shadows.medium }]}
                  onPress={() => setUploadModalVisible(true)}
                >
                  <Ionicons name="camera" size={20} color="white" />
                </TouchableOpacity>
              </View>
            ) : (
              // Empty state - no photos
              <View style={styles.emptyPhotoState}>
                <TouchableOpacity
                  style={styles.uploadFirstPhoto}
                  onPress={() => setUploadModalVisible(true)}
                >
                  <Ionicons name="camera-outline" size={48} color="#ccc" />
                  <ThemedText style={styles.uploadFirstPhotoText}>Add your first photo</ThemedText>
                  <ThemedText style={styles.uploadFirstPhotoSubtext}>
                    Photos are the most important part of your profile
                  </ThemedText>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Profile Info Card */}
          <View style={[styles.profileInfoCard, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
            {/* Basic Info */}
            <View style={styles.profileBasicInfo}>
              <ThemedText variant="title" style={styles.profileName}>
                {user?.email?.split('@')[0] || 'User'}
                {profile?.basic_info?.age && `, ${profile.basic_info.age}`}
              </ThemedText>

              {profile?.basic_info?.location && (
                <View style={styles.locationRow}>
                  <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
                  <ThemedText style={styles.locationText} color="secondary">
                    {profile.basic_info.location.city}, {profile.basic_info.location.state}
                  </ThemedText>
                </View>
              )}

              {profile?.basic_info?.occupation?.title && (
                <View style={styles.occupationRow}>
                  <Ionicons name="briefcase-outline" size={16} color={colors.textSecondary} />
                  <ThemedText style={styles.occupationText} color="secondary">
                    {profile.basic_info.occupation.title}
                    {profile.basic_info.occupation.company &&
                      ` at ${profile.basic_info.occupation.company}`}
                  </ThemedText>
                </View>
              )}

              {profile?.basic_info?.education?.degree && (
                <View style={styles.educationRow}>
                  <Ionicons name="school-outline" size={16} color={colors.textSecondary} />
                  <ThemedText style={styles.educationText} color="secondary">
                    {profile.basic_info.education.degree}
                    {profile.basic_info.education.institution &&
                      ` from ${profile.basic_info.education.institution}`}
                  </ThemedText>
                </View>
              )}
            </View>

            {/* Profile Completion */}
            <View style={[styles.completionCard, { backgroundColor: colors.accent + '20', borderTopColor: colors.border }]}>
              <View style={styles.completionHeader}>
                <ThemedText style={styles.completionTitle} color="accent">Profile Completion</ThemedText>
                <ThemedText style={styles.completionPercentage} color="accent">{profileCompletion}%</ThemedText>
              </View>
              <View style={styles.progressContainer}>
                <View style={[styles.progressBar, { backgroundColor: colors.accent + '30' }]}>
                  <View style={[styles.progressFill, { width: `${profileCompletion}%`, backgroundColor: colors.accent }]} />
                </View>
              </View>
            </View>
          </View>

          {/* Profile Stats */}
          <View style={[styles.statsContainer, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
            <View style={styles.statItem}>
              <ThemedText variant="title" style={[styles.statNumber, { color: colors.primary }]}>
                {profileStats.matches}
              </ThemedText>
              <ThemedText variant="caption" color="secondary">
                Matches
              </ThemedText>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.statItem}>
              <ThemedText variant="title" style={[styles.statNumber, { color: colors.primary }]}>
                {profileStats.interestsSent}
              </ThemedText>
              <ThemedText variant="caption" color="secondary">
                Interests Sent
              </ThemedText>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.statItem}>
              <ThemedText variant="title" style={[styles.statNumber, { color: colors.primary }]}>
                {profileStats.profileViews}
              </ThemedText>
              <ThemedText variant="caption" color="secondary">
                Profile Views
              </ThemedText>
            </View>
          </View>

          {/* Complete Profile Sections */}
          {profile && (
            <>
              {/* About Me */}
              {profile.about_me && (
                <View style={[styles.sectionContainer, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                  <ThemedText variant="subtitle" style={[styles.sectionTitle, { color: colors.primary }]}>
                    About Me
                  </ThemedText>
                  <ThemedText style={styles.aboutText}>{profile.about_me}</ThemedText>
                </View>
              )}

              {/* Basic Information */}
              <View style={[styles.sectionContainer, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <ThemedText variant="subtitle" style={[styles.sectionTitle, { color: colors.primary }]}>
                  Personal Details
                </ThemedText>
                <View style={styles.infoGrid}>
                  {profile.basic_info?.age && (
                    <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                      <ThemedText style={styles.infoLabel}>Age</ThemedText>
                      <ThemedText style={styles.infoValue}>
                        {profile.basic_info.age} years
                      </ThemedText>
                    </View>
                  )}
                  {profile.basic_info?.height && (
                    <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                      <ThemedText style={styles.infoLabel}>Height</ThemedText>
                      <ThemedText style={styles.infoValue}>
                        {profile.basic_info.height} cm
                      </ThemedText>
                    </View>
                  )}
                  {profile.basic_info?.religion && (
                    <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                      <ThemedText style={styles.infoLabel}>Religion</ThemedText>
                      <ThemedText style={styles.infoValue}>
                        {profile.basic_info.religion}
                      </ThemedText>
                    </View>
                  )}
                  {profile.basic_info?.caste && (
                    <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                      <ThemedText style={styles.infoLabel}>Caste</ThemedText>
                      <ThemedText style={styles.infoValue}>{profile.basic_info.caste}</ThemedText>
                    </View>
                  )}
                  {profile.basic_info?.mother_tongue && (
                    <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                      <ThemedText style={styles.infoLabel}>Mother Tongue</ThemedText>
                      <ThemedText style={styles.infoValue}>
                        {profile.basic_info.mother_tongue}
                      </ThemedText>
                    </View>
                  )}
                  {profile.basic_info?.diet && (
                    <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                      <ThemedText style={styles.infoLabel}>Diet</ThemedText>
                      <ThemedText style={styles.infoValue}>
                        {formatEnumValue(profile.basic_info.diet)}
                      </ThemedText>
                    </View>
                  )}
                  {profile.basic_info?.smoking !== undefined && (
                    <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                      <ThemedText style={styles.infoLabel}>Smoking</ThemedText>
                      <ThemedText style={styles.infoValue}>
                        {typeof profile.basic_info.smoking === 'boolean'
                          ? profile.basic_info.smoking
                            ? 'Yes'
                            : 'No'
                          : formatEnumValue(profile.basic_info.smoking)}
                      </ThemedText>
                    </View>
                  )}
                  {profile.basic_info?.drinking !== undefined && (
                    <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                      <ThemedText style={styles.infoLabel}>Drinking</ThemedText>
                      <ThemedText style={styles.infoValue}>
                        {typeof profile.basic_info.drinking === 'boolean'
                          ? profile.basic_info.drinking
                            ? 'Yes'
                            : 'No'
                          : formatEnumValue(profile.basic_info.drinking)}
                      </ThemedText>
                    </View>
                  )}
                </View>
              </View>

              {/* Education & Career */}
              {(profile.basic_info?.education || profile.basic_info?.occupation) && (
                <View style={[styles.sectionContainer, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                  <View style={styles.sectionHeader}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Ionicons name="school-outline" size={18} color={colors.primary} />
                      <ThemedText variant="subtitle" style={[styles.sectionTitle, { color: colors.primary }]}>
                        Education & Career
                      </ThemedText>
                    </View>
                  </View>
                  <View style={styles.infoGrid}>
                    {profile.basic_info?.education?.degree && (
                      <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                        <ThemedText style={styles.infoLabel}>Education</ThemedText>
                        <ThemedText style={styles.infoValue}>
                          {profile.basic_info.education.degree}
                          {profile.basic_info.education.institution &&
                            ` from ${profile.basic_info.education.institution}`}
                          {profile.basic_info.education.year &&
                            ` (${profile.basic_info.education.year})`}
                        </ThemedText>
                      </View>
                    )}
                    {profile.basic_info?.occupation?.title && (
                      <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                        <ThemedText style={styles.infoLabel}>Occupation</ThemedText>
                        <ThemedText style={styles.infoValue}>
                          {profile.basic_info.occupation.title}
                          {profile.basic_info.occupation.company &&
                            ` at ${profile.basic_info.occupation.company}`}
                        </ThemedText>
                      </View>
                    )}
                    {profile.basic_info?.occupation?.industry && (
                      <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                        <ThemedText style={styles.infoLabel}>Industry</ThemedText>
                        <ThemedText style={styles.infoValue}>
                          {profile.basic_info.occupation.industry}
                        </ThemedText>
                      </View>
                    )}
                    {profile.basic_info?.occupation?.income_range && (
                      <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                        <ThemedText style={styles.infoLabel}>Income Range</ThemedText>
                        <ThemedText style={styles.infoValue}>
                          {profile.basic_info.occupation.income_range}
                        </ThemedText>
                      </View>
                    )}
                  </View>
                </View>
              )}

              {/* Family Background */}
              {profile.basic_info?.family && (
                <View style={[styles.sectionContainer, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                  <View style={styles.sectionHeader}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Ionicons name="people-outline" size={18} color={colors.primary} />
                      <ThemedText variant="subtitle" style={[styles.sectionTitle, { color: colors.primary }]}>
                        Family Background
                      </ThemedText>
                    </View>
                  </View>
                  <View style={styles.infoGrid}>
                    {profile.basic_info.family.father_occupation && (
                      <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                        <ThemedText style={styles.infoLabel}>Father's Occupation</ThemedText>
                        <ThemedText style={styles.infoValue}>
                          {profile.basic_info.family.father_occupation}
                        </ThemedText>
                      </View>
                    )}
                    {profile.basic_info.family.mother_occupation && (
                      <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                        <ThemedText style={styles.infoLabel}>Mother's Occupation</ThemedText>
                        <ThemedText style={styles.infoValue}>
                          {profile.basic_info.family.mother_occupation}
                        </ThemedText>
                      </View>
                    )}
                    {profile.basic_info.family.siblings !== undefined && (
                      <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                        <ThemedText style={styles.infoLabel}>Siblings</ThemedText>
                        <ThemedText style={styles.infoValue}>
                          {profile.basic_info.family.siblings}
                        </ThemedText>
                      </View>
                    )}
                    {profile.basic_info.family.family_type && (
                      <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                        <ThemedText style={styles.infoLabel}>Family Type</ThemedText>
                        <ThemedText style={styles.infoValue}>
                          {formatEnumValue(profile.basic_info.family.family_type)}
                        </ThemedText>
                      </View>
                    )}
                  </View>
                  {profile.basic_info.family.family_values && (
                    <View style={styles.familyValues}>
                      <ThemedText style={styles.infoLabel}>Family Values</ThemedText>
                      <ThemedText style={styles.aboutText}>
                        {profile.basic_info.family.family_values}
                      </ThemedText>
                    </View>
                  )}
                </View>
              )}

              {/* Partner Preferences */}
              {profile.preferences && (
                <View style={[styles.sectionContainer, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                  <View style={styles.sectionHeader}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Ionicons name="heart-outline" size={18} color={colors.primary} />
                      <ThemedText variant="subtitle" style={[styles.sectionTitle, { color: colors.primary }]}>
                        Partner Preferences
                      </ThemedText>
                    </View>
                  </View>
                  <View style={styles.infoGrid}>
                    {profile.preferences.age_range && (
                      <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                        <ThemedText style={styles.infoLabel}>Age Range</ThemedText>
                        <ThemedText style={styles.infoValue}>
                          {profile.preferences.age_range.min} - {profile.preferences.age_range.max}{' '}
                          years
                        </ThemedText>
                      </View>
                    )}
                    {profile.preferences.height_range && (
                      <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                        <ThemedText style={styles.infoLabel}>Height Range</ThemedText>
                        <ThemedText style={styles.infoValue}>
                          {profile.preferences.height_range.min} -{' '}
                          {profile.preferences.height_range.max} cm
                        </ThemedText>
                      </View>
                    )}
                    {profile.preferences.location_radius && (
                      <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                        <ThemedText style={styles.infoLabel}>Distance</ThemedText>
                        <ThemedText style={styles.infoValue}>
                          Within {profile.preferences.location_radius} km
                        </ThemedText>
                      </View>
                    )}
                    {profile.preferences.education_level &&
                      profile.preferences.education_level.length > 0 && (
                        <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                          <ThemedText style={styles.infoLabel}>Education Preference</ThemedText>
                          <ThemedText style={styles.infoValue}>
                            {profile.preferences.education_level.join(', ')}
                          </ThemedText>
                        </View>
                      )}
                    {profile.preferences.diet_preference &&
                      profile.preferences.diet_preference.length > 0 && (
                        <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                          <ThemedText style={styles.infoLabel}>Diet Preference</ThemedText>
                          <ThemedText style={styles.infoValue}>
                            {profile.preferences.diet_preference.join(', ')}
                          </ThemedText>
                        </View>
                      )}
                  </View>
                </View>
              )}

              {/* Astrological Information */}
              {profile.astro_details && (
                <View style={[styles.sectionContainer, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                  <View style={styles.sectionHeader}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Ionicons name="sparkles-outline" size={18} color={colors.primary} />
                      <ThemedText variant="subtitle" style={[styles.sectionTitle, { color: colors.primary }]}>
                        Astrological Information
                      </ThemedText>
                    </View>
                  </View>
                  <View style={styles.infoGrid}>
                    {profile.astro_details.birth_date && (
                      <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                        <ThemedText style={styles.infoLabel}>Birth Date</ThemedText>
                        <ThemedText style={styles.infoValue}>
                          {new Date(profile.astro_details.birth_date).toLocaleDateString()}
                        </ThemedText>
                      </View>
                    )}
                    {profile.astro_details.birth_time && (
                      <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                        <ThemedText style={styles.infoLabel}>Birth Time</ThemedText>
                        <ThemedText style={styles.infoValue}>
                          {profile.astro_details.birth_time}
                        </ThemedText>
                      </View>
                    )}
                    {profile.astro_details.birth_place && (
                      <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                        <ThemedText style={styles.infoLabel}>Birth Place</ThemedText>
                        <ThemedText style={styles.infoValue}>
                          {profile.astro_details.birth_place}
                        </ThemedText>
                      </View>
                    )}
                    {profile.astro_details.rashi && (
                      <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                        <ThemedText style={styles.infoLabel}>Rashi</ThemedText>
                        <ThemedText style={styles.infoValue}>
                          {profile.astro_details.rashi}
                        </ThemedText>
                      </View>
                    )}
                    {profile.astro_details.nakshatra && (
                      <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                        <ThemedText style={styles.infoLabel}>Nakshatra</ThemedText>
                        <ThemedText style={styles.infoValue}>
                          {profile.astro_details.nakshatra}
                        </ThemedText>
                      </View>
                    )}
                    <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                      <ThemedText style={styles.infoLabel}>Manglik Status</ThemedText>
                      <ThemedText style={styles.infoValue}>
                        {profile.astro_details.manglik_status ? 'Manglik' : 'Non-Manglik'}
                      </ThemedText>
                    </View>
                    {profile.astro_details.gothra && (
                      <View style={[styles.infoItem, { backgroundColor: colors.surfaceVariant }]}>
                        <ThemedText style={styles.infoLabel}>Gothra</ThemedText>
                        <ThemedText style={styles.infoValue}>
                          {profile.astro_details.gothra}
                        </ThemedText>
                      </View>
                    )}
                  </View>
                </View>
              )}
            </>
          )}

          {/* Profile Completion Suggestions */}
          {profileCompletion < 100 && completionSuggestions.length > 0 && (
            <View style={[styles.suggestionsContainer, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
              <View style={styles.sectionHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Ionicons name="pencil-outline" size={18} color={colors.primary} />
                  <ThemedText variant="subtitle" style={[styles.suggestionsTitle, { color: colors.primary }]}>
                    Complete Your Profile
                  </ThemedText>
                </View>
              </View>
              {completionSuggestions.map((suggestion, index) => (
                <View key={index} style={styles.suggestionItem}>
                  <ThemedText style={styles.suggestionBullet}>•</ThemedText>
                  <ThemedText variant="caption" color="secondary" style={styles.suggestionText}>
                    {suggestion}
                  </ThemedText>
                </View>
              ))}
              <ThemedButton
                title="Complete Profile"
                variant="outline"
                onPress={handleEditProfile}
                style={styles.completeButton}
              />
            </View>
          )}
        </View>
      </ScrollView>

      {/* Photo Upload Modal */}
      <PhotoUploadModal
        visible={uploadModalVisible}
        onClose={() => setUploadModalVisible(false)}
        onUploadSuccess={loadUserPhotos}
        userId={user?.id || ''}
      />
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
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    gap: 0,
  },
  profileBasicInfo: {
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  locationText: {
    fontSize: 14,
    marginLeft: 6,
  },
  occupationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  occupationText: {
    fontSize: 14,
    marginLeft: 6,
    textAlign: 'center',
  },
  educationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  educationText: {
    fontSize: 14,
    marginLeft: 6,
    textAlign: 'center',
  },
  completionCard: {
    padding: 16,
    width: '100%',
    borderTopWidth: 1,
  },
  completionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  completionTitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  completionPercentage: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  progressContainer: {
    marginTop: 8,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingVertical: 20,
    paddingHorizontal: 16,
    justifyContent: 'space-around',
    borderBottomWidth: 1,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 24,
    marginHorizontal: 8,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  sectionContainer: {
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoGrid: {
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: 'bold',
    flex: 2,
    textAlign: 'right',
  },
  aboutText: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'left',
  },
  familyValues: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f5f5f5',
  },
  comingSoonContainer: {
    backgroundColor: 'rgba(140, 63, 65, 0.1)',
    padding: 20,
    borderRadius: 16,
  },
  comingSoonTitle: {
    marginBottom: 12,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    color: '#8c3f41',
  },
  comingSoonText: {
    marginBottom: 6,
    lineHeight: 20,
    color: '#666',
    textAlign: 'center',
  },
  suggestionsContainer: {
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    marginBottom: 16,
  },
  suggestionsTitle: {
    marginBottom: 12,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  suggestionBullet: {
    marginRight: 8,
    color: '#8c3f41',
    fontWeight: 'bold',
  },
  suggestionText: {
    flex: 1,
    lineHeight: 18,
    color: '#666',
  },
  completeButton: {
    marginTop: 12,
    borderColor: '#8c3f41',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  addPhotoButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fdf4f5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5b4b6',
  },
  photosLoading: {
    padding: 20,
    alignItems: 'center',
  },
  // Photo Hero Section Styles
  photoHeroSection: {
    overflow: 'hidden',
    marginBottom: 0,
  },
  photoViewer: {
    position: 'relative',
  },
  photoSlide: {
    width: Dimensions.get('window').width, // Full screen width
    aspectRatio: 1, // Square photos
    position: 'relative',
  },
  heroPhoto: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f0f0f0',
  },
  photoDescriptionOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
  },
  photoDescriptionText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  verificationBadgeHero: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 12,
    padding: 4,
  },
  photoIndicators: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  activeIndicator: {
    backgroundColor: '#fff',
    width: 20,
  },
  addPhotoFloatingButton: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#8c3f41',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  emptyPhotoState: {
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  uploadFirstPhoto: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  uploadFirstPhotoText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
    textAlign: 'center',
  },
  uploadFirstPhotoSubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 20,
  },
  profileInfoCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
})
