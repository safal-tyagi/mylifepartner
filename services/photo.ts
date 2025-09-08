import { supabase } from './supabase'
import { UserPhoto, PhotoPrivacySettings, PhotoUploadData } from '@/types/database'
import * as ImagePicker from 'expo-image-picker'
import * as ImageManipulator from 'expo-image-manipulator'

export class PhotoService {
  private static readonly MAX_PHOTOS = 20
  private static readonly MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
  private static readonly COMPRESSION_QUALITY = 0.85
  private static readonly SQUARE_SIZE = 800 // Standard square size for processed images

  /**
   * Get user's photos
   */
  static async getUserPhotos(userId: string): Promise<UserPhoto[]> {
    try {
      const { data, error } = await supabase
        .from('user_photos')
        .select('*')
        .eq('user_id', userId)
        .order('upload_order', { ascending: true })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error fetching user photos:', error)
      throw error
    }
  }

  /**
   * Get user's profile picture
   */
  static async getProfilePicture(userId: string): Promise<UserPhoto | null> {
    try {
      const { data, error } = await supabase
        .from('user_photos')
        .select('*')
        .eq('user_id', userId)
        .eq('is_profile_picture', true)
        .single()

      if (error && error.code !== 'PGRST116') throw error
      return data || null
    } catch (error) {
      console.error('Error fetching profile picture:', error)
      throw error
    }
  }

  /**
   * Get visible photos for other users to view
   */
  static async getVisiblePhotos(userId: string): Promise<UserPhoto[]> {
    try {
      const { data, error } = await supabase
        .from('user_photos')
        .select('*')
        .eq('user_id', userId)
        .eq('is_visible', true)
        .eq('is_verified', true)
        .order('upload_order', { ascending: true })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error fetching visible photos:', error)
      throw error
    }
  }

  /**
   * Request camera/gallery permissions
   */
  static async requestPermissions(): Promise<boolean> {
    try {
      const cameraPermission = await ImagePicker.requestCameraPermissionsAsync()
      const mediaPermission = await ImagePicker.requestMediaLibraryPermissionsAsync()

      return cameraPermission.granted && mediaPermission.granted
    } catch (error) {
      console.error('Error requesting permissions:', error)
      return false
    }
  }

  /**
   * Pick image from camera or gallery
   */
  static async pickImage(source: 'camera' | 'gallery'): Promise<PhotoUploadData | null> {
    try {
      const hasPermissions = await this.requestPermissions()
      if (!hasPermissions) {
        throw new Error('Camera and media library permissions required')
      }

      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1], // Square aspect ratio
        quality: this.COMPRESSION_QUALITY,
        base64: false,
      }

      let result: ImagePicker.ImagePickerResult

      if (source === 'camera') {
        result = await ImagePicker.launchCameraAsync(options)
      } else {
        result = await ImagePicker.launchImageLibraryAsync(options)
      }

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return null
      }

      const asset = result.assets[0]

      // Validate file size
      if (asset.fileSize && asset.fileSize > this.MAX_FILE_SIZE) {
        throw new Error('File size too large. Maximum 10MB allowed.')
      }

      // Process and compress image
      const processedImage = await this.processImage(asset.uri)

      // Ensure proper MIME type
      const mimeType = 'image/jpeg' // Since we're processing as JPEG

      // Try to get actual file size of processed image
      let processedSize = 0
      try {
        const response = await fetch(processedImage.uri)
        const blob = await response.blob()
        processedSize = blob.size
      } catch (error) {
        console.warn('Could not get processed image size, using original:', error)
        processedSize = asset.fileSize || 0
      }

      return {
        uri: processedImage.uri,
        type: mimeType,
        name: `photo_${Date.now()}.jpg`,
        size: processedSize,
        width: asset.width || this.SQUARE_SIZE,
        height: asset.height || this.SQUARE_SIZE,
      }
    } catch (error) {
      console.error('Error picking image:', error)
      throw error
    }
  }

  /**
   * Process image: compress, resize to square, optimize
   */
  private static async processImage(uri: string): Promise<ImageManipulator.ImageResult> {
    try {
      const result = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: this.SQUARE_SIZE, height: this.SQUARE_SIZE } }],
        {
          compress: this.COMPRESSION_QUALITY,
          format: ImageManipulator.SaveFormat.JPEG,
          base64: false,
        }
      )

      return result
    } catch (error) {
      console.error('Error processing image:', error)
      throw error
    }
  }

  /**
   * Upload photo to Supabase Storage
   */
  static async uploadPhoto(
    userId: string,
    photoData: PhotoUploadData,
    description?: string,
    isProfilePicture: boolean = false
  ): Promise<UserPhoto> {
    try {
      // Check photo count limit
      const existingPhotos = await this.getUserPhotos(userId)
      if (existingPhotos.length >= this.MAX_PHOTOS) {
        throw new Error(`Maximum ${this.MAX_PHOTOS} photos allowed`)
      }

      // If setting as profile picture, unset existing profile picture
      if (isProfilePicture) {
        await this.updateProfilePictureStatus(userId, false)
      }

      // Generate unique filename with organized folder structure
      const timestamp = Date.now()
      const filename = `photo_${timestamp}.jpg`
      const filePath = `${userId}/profile-photos/${filename}`

      // For React Native, we need to read the file as ArrayBuffer
      let fileData: ArrayBuffer

      try {
        const response = await fetch(photoData.uri)
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        fileData = await response.arrayBuffer()

        if (fileData.byteLength === 0) {
          throw new Error('File data is empty')
        }
      } catch (fetchError) {
        // Fallback to XMLHttpRequest for React Native
        try {
          fileData = await new Promise<ArrayBuffer>((resolve, reject) => {
            const xhr = new XMLHttpRequest()
            xhr.open('GET', photoData.uri, true)
            xhr.responseType = 'arraybuffer'

            xhr.onload = () => {
              if (xhr.status === 200) {
                resolve(xhr.response)
              } else {
                reject(new Error(`Failed to load file: ${xhr.status}`))
              }
            }

            xhr.onerror = () => reject(new Error('Network error'))
            xhr.send()
          })

          if (fileData.byteLength === 0) {
            throw new Error('File data is empty')
          }
        } catch (xhrError) {
          console.error('Both fetch and XHR failed:', xhrError)
          throw new Error('Failed to read file data')
        }
      }

      // Upload to Supabase Storage using ArrayBuffer
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('profiles')
        .upload(filePath, fileData, {
          contentType: 'image/jpeg',
          cacheControl: '3600',
          upsert: false,
        })

      if (uploadError) {
        console.error('Upload error details:', uploadError)
        throw uploadError
      }

      // Get public URL
      const { data: urlData } = supabase.storage.from('profiles').getPublicUrl(filePath)

      // Get image dimensions from the upload data
      const dimensions = {
        width: photoData.width || this.SQUARE_SIZE,
        height: photoData.height || this.SQUARE_SIZE,
      }

      // Determine upload order
      const uploadOrder = existingPhotos.length

      // Save photo metadata to database
      const photoRecord: Omit<UserPhoto, 'id' | 'created_at'> = {
        user_id: userId,
        file_path: filePath,
        public_url: urlData.publicUrl,
        is_profile_picture: isProfilePicture,
        description: description || undefined,
        upload_order: uploadOrder,
        is_verified: false, // Always starts as unverified
        is_visible: true, // Default visible (can be changed by user)
        dimensions,
        file_size: fileData.byteLength, // Use actual uploaded file size
        mime_type: 'image/jpeg', // Always JPEG since we process as JPEG
      }

      const { data, error } = await supabase
        .from('user_photos')
        .insert(photoRecord)
        .select()
        .single()

      if (error) throw error

      return data
    } catch (error) {
      console.error('Error uploading photo:', error)
      throw error
    }
  }

  /**
   * Update photo details
   */
  static async updatePhoto(
    photoId: string,
    updates: {
      description?: string
      is_visible?: boolean
      is_profile_picture?: boolean
      upload_order?: number
    }
  ): Promise<UserPhoto> {
    try {
      const { data, error } = await supabase
        .from('user_photos')
        .update(updates)
        .eq('id', photoId)
        .select()
        .single()

      if (error) throw error

      return data
    } catch (error) {
      console.error('Error updating photo:', error)
      throw error
    }
  }

  /**
   * Delete photo
   */
  static async deletePhoto(photoId: string): Promise<void> {
    try {
      // Get photo data first
      const { data: photo, error: fetchError } = await supabase
        .from('user_photos')
        .select('*')
        .eq('id', photoId)
        .single()

      if (fetchError) throw fetchError

      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from('profiles')
        .remove([photo.file_path])

      if (storageError) console.warn('Storage deletion warning:', storageError)

      // Delete from database
      const { error: dbError } = await supabase.from('user_photos').delete().eq('id', photoId)

      if (dbError) throw dbError
    } catch (error) {
      console.error('Error deleting photo:', error)
      throw error
    }
  }

  /**
   * Reorder photos
   */
  static async reorderPhotos(userId: string, photoIds: string[]): Promise<void> {
    try {
      const updates = photoIds.map((photoId, index) => ({
        id: photoId,
        upload_order: index,
      }))

      for (const update of updates) {
        await supabase
          .from('user_photos')
          .update({ upload_order: update.upload_order })
          .eq('id', update.id)
          .eq('user_id', userId)
      }
    } catch (error) {
      console.error('Error reordering photos:', error)
      throw error
    }
  }

  /**
   * Set profile picture
   */
  static async setProfilePicture(userId: string, photoId: string): Promise<void> {
    try {
      // Unset current profile picture
      await this.updateProfilePictureStatus(userId, false)

      // Set new profile picture
      await supabase
        .from('user_photos')
        .update({ is_profile_picture: true })
        .eq('id', photoId)
        .eq('user_id', userId)
    } catch (error) {
      console.error('Error setting profile picture:', error)
      throw error
    }
  }

  /**
   * Helper to update profile picture status
   */
  private static async updateProfilePictureStatus(
    userId: string,
    isProfilePicture: boolean
  ): Promise<void> {
    await supabase
      .from('user_photos')
      .update({ is_profile_picture: isProfilePicture })
      .eq('user_id', userId)
      .eq('is_profile_picture', !isProfilePicture)
  }

  /**
   * Get user's photo privacy settings
   */
  static async getPhotoPrivacySettings(userId: string): Promise<PhotoPrivacySettings> {
    try {
      const { data, error } = await supabase
        .from('photo_privacy_settings')
        .select('*')
        .eq('user_id', userId)
        .single()

      if (error && error.code === 'PGRST116') {
        // No settings found, create default
        return await this.createDefaultPhotoPrivacySettings(userId)
      }

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error fetching photo privacy settings:', error)
      throw error
    }
  }

  /**
   * Update photo privacy settings
   */
  static async updatePhotoPrivacySettings(
    userId: string,
    settings: Partial<Omit<PhotoPrivacySettings, 'user_id' | 'created_at' | 'updated_at'>>
  ): Promise<PhotoPrivacySettings> {
    try {
      const { data, error } = await supabase
        .from('photo_privacy_settings')
        .upsert({ user_id: userId, ...settings })
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error updating photo privacy settings:', error)
      throw error
    }
  }

  /**
   * Create default photo privacy settings
   */
  private static async createDefaultPhotoPrivacySettings(
    userId: string
  ): Promise<PhotoPrivacySettings> {
    const defaultSettings = {
      user_id: userId,
      default_visibility: true,
      profile_picture_required: true,
      blur_unverified_photos: false,
      allow_download: false,
    }

    const { data, error } = await supabase
      .from('photo_privacy_settings')
      .insert(defaultSettings)
      .select()
      .single()

    if (error) throw error
    return data
  }

  /**
   * Generate thumbnail URL for Supabase Storage
   */
  static getThumbnailUrl(filePath: string, size: number = 300): string {
    const { data } = supabase.storage.from('profiles').getPublicUrl(filePath, {
      transform: {
        width: size,
        height: size,
        resize: 'cover',
      },
    })

    return data.publicUrl
  }

  /**
   * Check if user can upload more photos
   */
  static async canUploadMorePhotos(userId: string): Promise<boolean> {
    try {
      const photos = await this.getUserPhotos(userId)
      return photos.length < this.MAX_PHOTOS
    } catch (error) {
      console.error('Error checking photo upload limit:', error)
      return false
    }
  }
}

export default PhotoService
