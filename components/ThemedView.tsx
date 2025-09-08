import React from 'react'
import { View as RNView, ViewProps as RNViewProps, ViewStyle } from 'react-native'
import { Colors } from '@/constants/Colors'
import { useTheme } from '@/contexts/ThemeContext'

interface ThemedViewProps extends Omit<RNViewProps, 'style'> {
  variant?: 'default' | 'surface' | 'card' | 'overlay'
  padding?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  margin?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  borderRadius?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full'
  shadow?: 'none' | 'small' | 'medium' | 'large'
  style?: ViewStyle | ViewStyle[]
}

export function ThemedView({
  variant = 'default',
  padding = 'none',
  margin = 'none',
  borderRadius = 'none',
  shadow = 'none',
  style,
  ...props
}: ThemedViewProps) {
  const { colors, spacing, borderRadius: radius, shadows } = useTheme()

  const getBackgroundColor = (): string => {
    switch (variant) {
      case 'surface':
        return colors.surface
      case 'card':
        return colors.surface
      case 'overlay':
        return colors.overlay
      default:
        return 'transparent'
    }
  }

  const getPadding = (): number => {
    switch (padding) {
      case 'xs':
        return spacing.xs
      case 'sm':
        return spacing.sm
      case 'md':
        return spacing.md
      case 'lg':
        return spacing.lg
      case 'xl':
        return spacing.xl
      default:
        return 0
    }
  }

  const getMargin = (): number => {
    switch (margin) {
      case 'xs':
        return spacing.xs
      case 'sm':
        return spacing.sm
      case 'md':
        return spacing.md
      case 'lg':
        return spacing.lg
      case 'xl':
        return spacing.xl
      default:
        return 0
    }
  }

  const getBorderRadius = (): number => {
    switch (borderRadius) {
      case 'xs':
        return radius.xs
      case 'sm':
        return radius.sm
      case 'md':
        return radius.md
      case 'lg':
        return radius.lg
      case 'xl':
        return radius.xl
      case 'full':
        return radius.full
      default:
        return 0
    }
  }

  const getShadow = () => {
    switch (shadow) {
      case 'small':
        return shadows.small
      case 'medium':
        return shadows.medium
      case 'large':
        return shadows.large
      default:
        return {}
    }
  }

  const themedStyle: ViewStyle = {
    backgroundColor: getBackgroundColor(),
    padding: getPadding(),
    margin: getMargin(),
    borderRadius: getBorderRadius(),
    ...getShadow(),
  }

  return <RNView style={[themedStyle, style]} {...props} />
}
