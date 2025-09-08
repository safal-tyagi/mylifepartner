import React from 'react'
import { Text as RNText, TextProps as RNTextProps, TextStyle } from 'react-native'
import { Colors } from '@/constants/Colors'
import { useTheme } from '@/contexts/ThemeContext'

interface ThemedTextProps extends Omit<RNTextProps, 'style'> {
  variant?: 'title' | 'subtitle' | 'body' | 'caption' | 'button'
  color?:
    | 'primary'
    | 'secondary'
    | 'tertiary'
    | 'inverse'
    | 'accent'
    | 'error'
    | 'success'
    | 'warning'
  weight?: 'light' | 'normal' | 'medium' | 'semibold' | 'bold'
  align?: 'left' | 'center' | 'right'
  style?: TextStyle | TextStyle[]
}

export function ThemedText({
  variant = 'body',
  color = 'primary',
  weight = 'normal',
  align = 'left',
  style,
  ...props
}: ThemedTextProps) {
  const { colors, typography } = useTheme()

  const getTextColor = (): string => {
    switch (color) {
      case 'primary':
        return colors.text
      case 'secondary':
        return colors.textSecondary
      case 'tertiary':
        return colors.textTertiary
      case 'inverse':
        return colors.textInverse
      case 'accent':
        return colors.primary
      case 'error':
        return colors.error
      case 'success':
        return colors.success
      case 'warning':
        return colors.warning
      default:
        return colors.text
    }
  }

  const getFontFamily = (): string => {
    switch (weight) {
      case 'light':
        return typography.fontFamily.light
      case 'normal':
        return typography.fontFamily.regular
      case 'medium':
        return typography.fontFamily.medium
      case 'semibold':
        return typography.fontFamily.semiBold
      case 'bold':
        return typography.fontFamily.bold
      default:
        return typography.fontFamily.regular
    }
  }

  const getVariantStyles = (): TextStyle => {
    switch (variant) {
      case 'title':
        return {
          fontSize: typography.fontSize.xxl,
          fontWeight: typography.fontWeight.bold,
          lineHeight: typography.fontSize.xxl * typography.lineHeight.tight,
        }
      case 'subtitle':
        return {
          fontSize: typography.fontSize.lg,
          fontWeight: typography.fontWeight.semibold,
          lineHeight: typography.fontSize.lg * typography.lineHeight.normal,
        }
      case 'body':
        return {
          fontSize: typography.fontSize.md,
          fontWeight: typography.fontWeight.normal,
          lineHeight: typography.fontSize.md * typography.lineHeight.normal,
        }
      case 'caption':
        return {
          fontSize: typography.fontSize.sm,
          fontWeight: typography.fontWeight.normal,
          lineHeight: typography.fontSize.sm * typography.lineHeight.normal,
        }
      case 'button':
        return {
          fontSize: typography.fontSize.md,
          fontWeight: typography.fontWeight.semibold,
          lineHeight: typography.fontSize.md * typography.lineHeight.tight,
        }
      default:
        return {}
    }
  }

  const themedStyle: TextStyle = {
    color: getTextColor(),
    fontFamily: getFontFamily(),
    textAlign: align,
    ...getVariantStyles(),
  }

  return <RNText style={[themedStyle, style]} {...props} />
}
