import React, { useState } from 'react'
import {
  View,
  StyleSheet,
  Alert,
  Modal,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { Image } from 'expo-image'
import { ThemedView } from '@/components/ThemedView'
import { ThemedText } from '@/components/ThemedText'
import { ThemedButton } from '@/components/ThemedButton'
import { useTheme } from '@/contexts/ThemeContext'
import PhotoService from '@/services/photo'
import { PhotoUploadData } from '@/types/database'

interface PhotoUploadModalProps {
  visible: boolean
  onClose: () => void
  onUploadSuccess: () => void
  userId: string
}

export const PhotoUploadModal: React.FC<PhotoUploadModalProps> = ({
  visible,
  onClose,
  onUploadSuccess,
  userId,
}) => {
  const { colors } = useTheme()
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoUploadData | null>(null)
  const [description, setDescription] = useState('')
  const [isProfilePicture, setIsProfilePicture] = useState(false)
  const [uploading, setUploading] = useState(false)

  const handlePickFromCamera = async () => {
    try {
      const photoData = await PhotoService.pickImage('camera')
      if (photoData) {
        setSelectedPhoto(photoData)
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to access camera. Please try again.')
      console.error('Camera error:', error)
    }
  }

  const handlePickFromGallery = async () => {
    try {
      const photoData = await PhotoService.pickImage('gallery')
      if (photoData) {
        setSelectedPhoto(photoData)
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to access photo gallery. Please try again.')
      console.error('Gallery error:', error)
    }
  }

  const handleUpload = async () => {
    if (!selectedPhoto) return

    setUploading(true)
    try {
      await PhotoService.uploadPhoto(
        userId,
        selectedPhoto,
        description.trim() || undefined,
        isProfilePicture
      )

      Alert.alert('Success', 'Photo uploaded successfully!')
      onUploadSuccess()
      handleClose()
    } catch (error: any) {
      Alert.alert('Upload Failed', error.message || 'Failed to upload photo. Please try again.')
      console.error('Upload error:', error)
    } finally {
      setUploading(false)
    }
  }

  const handleClose = () => {
    setSelectedPhoto(null)
    setDescription('')
    setIsProfilePicture(false)
    onClose()
  }

  const showImagePicker = () => {
    Alert.alert(
      'Select Photo',
      'Choose how you want to add a photo',
      [
        { text: 'Camera', onPress: handlePickFromCamera },
        { text: 'Photo Library', onPress: handlePickFromGallery },
        { text: 'Cancel', style: 'cancel' },
      ],
      { cancelable: true }
    )
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={[styles.container, { backgroundColor: colors.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ThemedView style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={handleClose}>
            <Ionicons name="close" size={24} color={colors.textSecondary} />
          </TouchableOpacity>
          <ThemedText variant="title" style={styles.title}>
            Add Photo
          </ThemedText>
          <View style={{ width: 24 }} />
        </ThemedView>

        <View style={styles.content}>
          {/* Photo preview or picker */}
          {selectedPhoto ? (
            <View style={styles.photoPreview}>
              <Image
                source={{ uri: selectedPhoto.uri }}
                style={styles.previewImage}
                contentFit="cover"
              />
              <TouchableOpacity 
                style={[styles.changePhotoButton, { backgroundColor: colors.surfaceVariant, borderColor: colors.border }]} 
                onPress={showImagePicker}
              >
                <Ionicons name="camera" size={20} color={colors.primary} />
                <ThemedText style={[styles.changePhotoText, { color: colors.primary }]}>Change Photo</ThemedText>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity 
              style={[styles.photoPicker, { borderColor: colors.border, backgroundColor: colors.surfaceVariant }]} 
              onPress={showImagePicker}
            >
              <Ionicons name="camera-outline" size={48} color={colors.textSecondary} />
              <ThemedText style={[styles.pickerText, { color: colors.textSecondary }]}>Tap to add photo</ThemedText>
              <ThemedText variant="caption" color="secondary" style={styles.pickerHint}>
                Square photos work best
              </ThemedText>
            </TouchableOpacity>
          )}

          {/* Description input */}
          <View style={styles.inputSection}>
            <ThemedText style={styles.inputLabel}>Description (Optional)</ThemedText>
            <TextInput
              style={[styles.textInput, { 
                borderColor: colors.border,
                backgroundColor: colors.inputBackground,
                color: colors.text
              }]}
              value={description}
              onChangeText={setDescription}
              placeholder="Add a description for your photo..."
              placeholderTextColor={colors.inputPlaceholder}
              multiline
              numberOfLines={3}
              maxLength={200}
              textAlignVertical="top"
            />
            <ThemedText variant="caption" color="secondary" style={styles.charCount}>
              {description.length}/200
            </ThemedText>
          </View>

          {/* Profile picture toggle */}
          <TouchableOpacity
            style={styles.toggleOption}
            onPress={() => setIsProfilePicture(!isProfilePicture)}
          >
            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <ThemedText style={styles.toggleTitle}>Set as Profile Picture</ThemedText>
                <ThemedText variant="caption" color="secondary">
                  This will be your main profile photo
                </ThemedText>
              </View>
              <View style={[
                styles.toggle, 
                { backgroundColor: isProfilePicture ? colors.primary : colors.border },
                isProfilePicture && styles.toggleActive
              ]}>
                {isProfilePicture && <View style={[styles.toggleIndicator, { backgroundColor: colors.surface }]} />}
              </View>
            </View>
          </TouchableOpacity>

          {/* Upload info */}
          <View style={[styles.uploadInfo, { backgroundColor: colors.surfaceVariant }]}>
            <View style={styles.infoRow}>
              <Ionicons name="information-circle-outline" size={16} color={colors.textSecondary} />
              <ThemedText variant="caption" color="secondary" style={styles.infoText}>
                Photos will be reviewed and verified by our team
              </ThemedText>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="eye-outline" size={16} color={colors.textSecondary} />
              <ThemedText variant="caption" color="secondary" style={styles.infoText}>
                Only verified photos are visible to other users
              </ThemedText>
            </View>
          </View>
        </View>

        {/* Upload button */}
        <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
          <ThemedButton
            title={uploading ? 'Uploading...' : 'Upload Photo'}
            onPress={handleUpload}
            disabled={!selectedPhoto || uploading}
            loading={uploading}
            style={[styles.uploadButton, { backgroundColor: colors.primary }]}
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

export default PhotoUploadModal

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  photoPicker: {
    height: 200,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  pickerText: {
    fontSize: 16,
    marginTop: 12,
    fontWeight: '500',
  },
  pickerHint: {
    marginTop: 4,
    textAlign: 'center',
  },
  photoPreview: {
    alignItems: 'center',
    marginBottom: 24,
  },
  previewImage: {
    width: 200,
    height: 200,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
  },
  changePhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  changePhotoText: {
    marginLeft: 8,
    fontWeight: '500',
  },
  inputSection: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    minHeight: 80,
  },
  charCount: {
    textAlign: 'right',
    marginTop: 4,
  },
  toggleOption: {
    marginBottom: 24,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleInfo: {
    flex: 1,
  },
  toggleTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  toggle: {
    width: 50,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingHorizontal: 2,
  },
  toggleActive: {
    alignItems: 'flex-start',
  },
  toggleIndicator: {
    width: 26,
    height: 26,
    borderRadius: 13,
  },
  uploadInfo: {
    padding: 16,
    borderRadius: 8,
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    marginLeft: 8,
    flex: 1,
    lineHeight: 18,
  },
  footer: {
    padding: 20,
    paddingTop: 16,
    borderTopWidth: 1,
  },
  uploadButton: {
    // Theme colors will be applied inline
  },
})
