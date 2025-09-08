import React, { useState, useRef } from 'react'
import {
  View,
  StyleSheet,
  Dimensions,
  Modal,
  TouchableOpacity,
  FlatList,
  ViewToken,
} from 'react-native'
import {
  PanGestureHandler,
  PinchGestureHandler,
  State,
  GestureHandlerRootView,
} from 'react-native-gesture-handler'
import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { ThemedText } from '@/components/ThemedText'
import { UserPhoto, PhotoViewerProps } from '@/types/database'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated'

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window')

interface PhotoItemProps {
  photo: UserPhoto
  isActive: boolean
  showDescription: boolean
}

const PhotoItem: React.FC<PhotoItemProps> = ({ photo, isActive, showDescription }) => {
  const scale = useSharedValue(1)
  const translateX = useSharedValue(0)
  const translateY = useSharedValue(0)

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
  }))

  const onPinchEvent = (event: any) => {
    scale.value = event.nativeEvent.scale
  }

  const onPinchStateChange = (event: any) => {
    if (event.nativeEvent.oldState === State.ACTIVE) {
      if (scale.value < 1) {
        scale.value = withSpring(1)
      } else if (scale.value > 3) {
        scale.value = withSpring(3)
      }
    }
  }

  const onPanEvent = (event: any) => {
    if (scale.value > 1) {
      translateX.value = event.nativeEvent.translationX
      translateY.value = event.nativeEvent.translationY
    }
  }

  const onPanStateChange = (event: any) => {
    if (event.nativeEvent.oldState === State.ACTIVE && scale.value <= 1) {
      translateX.value = withSpring(0)
      translateY.value = withSpring(0)
    }
  }

  const resetZoom = () => {
    scale.value = withSpring(1)
    translateX.value = withSpring(0)
    translateY.value = withSpring(0)
  }

  return (
    <GestureHandlerRootView style={styles.photoContainer}>
      <PinchGestureHandler onGestureEvent={onPinchEvent} onHandlerStateChange={onPinchStateChange}>
        <Animated.View style={styles.photoWrapper}>
          <PanGestureHandler
            onGestureEvent={onPanEvent}
            onHandlerStateChange={onPanStateChange}
            minPointers={1}
            maxPointers={1}
          >
            <Animated.View style={[styles.imageContainer, animatedStyle]}>
              <TouchableOpacity onPress={resetZoom} activeOpacity={1} style={styles.imageTouchable}>
                <Image
                  source={{ uri: photo.public_url }}
                  style={styles.image}
                  contentFit="cover"
                  transition={300}
                  placeholder="L6PZfSjE.AyE_3t7t7R%~qnnh+DZ"
                />
              </TouchableOpacity>
            </Animated.View>
          </PanGestureHandler>
        </Animated.View>
      </PinchGestureHandler>

      {/* Instagram-style description overlay */}
      {showDescription && photo.description && (
        <View style={styles.descriptionOverlay}>
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={styles.gradient}>
            <View style={styles.descriptionContainer}>
              <ThemedText style={styles.descriptionText}>{photo.description}</ThemedText>
            </View>
          </LinearGradient>
        </View>
      )}

      {/* Verification badge */}
      {photo.is_verified && (
        <View style={styles.verificationBadge}>
          <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
        </View>
      )}
    </GestureHandlerRootView>
  )
}

export const PhotoViewer: React.FC<PhotoViewerProps> = ({
  photos,
  initialIndex = 0,
  onClose,
  onPhotoChange,
  showDescriptions = true,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  const flatListRef = useRef<FlatList>(null)
  const opacity = useSharedValue(1)

  const animatedModalStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }))

  const handleClose = () => {
    opacity.value = withTiming(0, { duration: 200 }, () => {
      runOnJS(onClose)()
    })
  }

  const handleViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0) {
      const newIndex = viewableItems[0].index || 0
      setCurrentIndex(newIndex)
      onPhotoChange?.(newIndex)
    }
  }).current

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current

  const renderPhoto = ({ item, index }: { item: UserPhoto; index: number }) => (
    <PhotoItem photo={item} isActive={index === currentIndex} showDescription={showDescriptions} />
  )

  const goToPrevious = () => {
    if (currentIndex > 0) {
      flatListRef.current?.scrollToIndex({ index: currentIndex - 1, animated: true })
    }
  }

  const goToNext = () => {
    if (currentIndex < photos.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true })
    }
  }

  return (
    <Modal visible={true} animationType="fade" statusBarTranslucent style={styles.modal}>
      <Animated.View style={[styles.container, animatedModalStyle]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>

          <View style={styles.photoCounter}>
            <ThemedText style={styles.counterText}>
              {currentIndex + 1} of {photos.length}
            </ThemedText>
          </View>

          <View style={styles.headerRight}>{/* Placeholder for additional actions */}</View>
        </View>

        {/* Photo list */}
        <FlatList
          ref={flatListRef}
          data={photos}
          renderItem={renderPhoto}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={initialIndex}
          getItemLayout={(_, index) => ({
            length: SCREEN_WIDTH,
            offset: SCREEN_WIDTH * index,
            index,
          })}
          onViewableItemsChanged={handleViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          keyExtractor={item => item.id}
        />

        {/* Navigation arrows (for larger screens) */}
        {photos.length > 1 && (
          <>
            {currentIndex > 0 && (
              <TouchableOpacity style={styles.navLeft} onPress={goToPrevious}>
                <Ionicons name="chevron-back" size={32} color="#fff" />
              </TouchableOpacity>
            )}

            {currentIndex < photos.length - 1 && (
              <TouchableOpacity style={styles.navRight} onPress={goToNext}>
                <Ionicons name="chevron-forward" size={32} color="#fff" />
              </TouchableOpacity>
            )}
          </>
        )}

        {/* Bottom indicators */}
        {photos.length > 1 && (
          <View style={styles.indicators}>
            {photos.map((_, index) => (
              <View
                key={index}
                style={[styles.indicator, index === currentIndex && styles.activeIndicator]}
              />
            ))}
          </View>
        )}
      </Animated.View>
    </Modal>
  )
}

export default PhotoViewer

const styles = StyleSheet.create({
  modal: {
    margin: 0,
  },
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 10,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoCounter: {
    flex: 1,
    alignItems: 'center',
  },
  counterText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  headerRight: {
    width: 44,
  },
  photoContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    position: 'relative',
  },
  photoWrapper: {
    flex: 1,
  },
  imageContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageTouchable: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH, // Square aspect ratio
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 0,
  },
  descriptionOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
  },
  gradient: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  descriptionContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  descriptionText: {
    color: '#fff',
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
  },
  verificationBadge: {
    position: 'absolute',
    top: 60,
    right: 20,
    backgroundColor: 'rgba(76, 175, 80, 0.9)',
    borderRadius: 16,
    padding: 4,
  },
  navLeft: {
    position: 'absolute',
    left: 20,
    top: '50%',
    transform: [{ translateY: -16 }],
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navRight: {
    position: 'absolute',
    right: 20,
    top: '50%',
    transform: [{ translateY: -16 }],
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicators: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  activeIndicator: {
    backgroundColor: '#fff',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
})
