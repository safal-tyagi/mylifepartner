import React, { useState } from 'react'
import { View, StyleSheet, TouchableOpacity, Dimensions, FlatList, Alert } from 'react-native'
import { Image } from 'expo-image'
import { Ionicons } from '@expo/vector-icons'
import { ThemedText } from '@/components/ThemedText'
import { useTheme } from '@/contexts/ThemeContext'
import { UserPhoto } from '@/types/database'
import PhotoViewer from './PhotoViewer'

const { width: SCREEN_WIDTH } = Dimensions.get('window')
const GRID_SPACING = 2
const GRID_COLUMNS = 3
const PHOTO_SIZE = (SCREEN_WIDTH - (GRID_COLUMNS + 1) * GRID_SPACING) / GRID_COLUMNS

interface PhotoGridProps {
  photos: UserPhoto[]
  onPhotoPress?: (index: number) => void
  onAddPhotoPress?: () => void
  canAddPhotos?: boolean
  showAddButton?: boolean
  maxPhotos?: number
}

interface PhotoItemProps {
  photo: UserPhoto
  index: number
  onPress: (index: number) => void
}

const PhotoItem: React.FC<PhotoItemProps> = ({ photo, index, onPress }) => {
  const isProfilePicture = photo.is_profile_picture
  const isVerified = photo.is_verified

  return (
    <TouchableOpacity style={styles.photoItem} onPress={() => onPress(index)} activeOpacity={0.8}>
      <Image
        source={{ uri: photo.public_url }}
        style={styles.photoImage}
        contentFit="cover"
        transition={200}
        placeholder="L6PZfSjE.AyE_3t7t7R%~qnnh+DZ"
      />

      {/* Profile picture badge */}
      {isProfilePicture && (
        <View style={styles.profileBadge}>
          <Ionicons name="person" size={12} color="#fff" />
        </View>
      )}

      {/* Verification status */}
      <View style={styles.statusContainer}>
        {isVerified ? (
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
          </View>
        ) : (
          <View style={styles.pendingBadge}>
            <Ionicons name="time-outline" size={16} color="#FF9800" />
          </View>
        )}
      </View>

      {/* Description indicator */}
      {photo.description && (
        <View style={styles.descriptionIndicator}>
          <Ionicons name="chatbubble" size={12} color="#fff" />
        </View>
      )}
    </TouchableOpacity>
  )
}

const AddPhotoItem: React.FC<{ onPress: () => void }> = ({ onPress }) => {
  const { colors } = useTheme()
  
  return (
    <TouchableOpacity 
      style={[styles.addPhotoItem, { borderColor: colors.border, backgroundColor: colors.surfaceVariant }]} 
      onPress={onPress}
    >
      <Ionicons name="add" size={32} color={colors.primary} />
      <ThemedText style={[styles.addPhotoText, { color: colors.primary }]}>Add Photo</ThemedText>
    </TouchableOpacity>
  )
}

export const PhotoGrid: React.FC<PhotoGridProps> = ({
  photos,
  onPhotoPress,
  onAddPhotoPress,
  canAddPhotos = false,
  showAddButton = false,
  maxPhotos = 20,
}) => {
  const { colors } = useTheme()
  const [viewerVisible, setViewerVisible] = useState(false)
  const [initialViewerIndex, setInitialViewerIndex] = useState(0)

  const handlePhotoPress = (index: number) => {
    if (onPhotoPress) {
      onPhotoPress(index)
    } else {
      setInitialViewerIndex(index)
      setViewerVisible(true)
    }
  }

  const handleAddPhotoPress = () => {
    if (photos.length >= maxPhotos) {
      Alert.alert('Photo Limit Reached', `You can upload a maximum of ${maxPhotos} photos.`, [
        { text: 'OK' },
      ])
      return
    }
    onAddPhotoPress?.()
  }

  const renderPhoto = ({ item, index }: { item: UserPhoto; index: number }) => (
    <PhotoItem photo={item} index={index} onPress={handlePhotoPress} />
  )

  // Prepare data for FlatList
  const gridData = [...photos]
  if (showAddButton && canAddPhotos && photos.length < maxPhotos) {
    gridData.push({ id: 'add-photo', isAddButton: true } as any)
  }

  const renderGridItem = ({ item, index }: { item: any; index: number }) => {
    if (item.isAddButton) {
      return <AddPhotoItem onPress={handleAddPhotoPress} />
    }
    return renderPhoto({ item, index })
  }

  if (photos.length === 0) {
    return (
      <View style={[styles.emptyState, { backgroundColor: colors.surface }]}>
        <Ionicons name="camera-outline" size={48} color={colors.textSecondary} />
        <ThemedText style={[styles.emptyTitle, { color: colors.textSecondary }]}>No Photos Yet</ThemedText>
        <ThemedText variant="caption" color="secondary" style={styles.emptyText}>
          {showAddButton
            ? 'Add your first photo to complete your profile'
            : "This user hasn't uploaded any photos yet"}
        </ThemedText>
        {showAddButton && canAddPhotos && (
          <TouchableOpacity 
            style={[styles.emptyAddButton, { backgroundColor: colors.primary }]} 
            onPress={handleAddPhotoPress}
          >
            <ThemedText style={[styles.emptyAddButtonText, { color: colors.textInverse }]}>Add Photo</ThemedText>
          </TouchableOpacity>
        )}
      </View>
    )
  }

  return (
    <>
      <View style={[styles.container, { backgroundColor: colors.surface }]}>
        <FlatList
          data={gridData}
          renderItem={renderGridItem}
          numColumns={GRID_COLUMNS}
          ItemSeparatorComponent={() => <View style={{ height: GRID_SPACING }} />}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
          scrollEnabled={false}
          keyExtractor={(item, index) => item.id || `photo-${index}`}
        />

        {/* Photo count */}
        <View style={styles.photoCount}>
          <ThemedText variant="caption" color="secondary">
            {photos.length} / {maxPhotos} photos
          </ThemedText>
        </View>
      </View>

      {/* Photo Viewer Modal */}
      {viewerVisible && (
        <PhotoViewer
          photos={photos}
          initialIndex={initialViewerIndex}
          onClose={() => setViewerVisible(false)}
          showDescriptions={true}
        />
      )}
    </>
  )
}

export default PhotoGrid

const styles = StyleSheet.create({
  container: {
    // Theme colors will be applied inline
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: GRID_SPACING,
  },
  photoItem: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    position: 'relative',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  profileBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: '#8c3f41',
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusContainer: {
    position: 'absolute',
    top: 6,
    right: 6,
  },
  verifiedBadge: {
    backgroundColor: 'rgba(76, 175, 80, 0.9)',
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingBadge: {
    backgroundColor: 'rgba(255, 152, 0, 0.9)',
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  descriptionIndicator: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoItem: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoText: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
  photoCount: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  emptyAddButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyAddButtonText: {
    fontWeight: '600',
  },
})
