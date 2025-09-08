import React from 'react'
import {
  TouchableOpacity,
  TouchableOpacityProps,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
  View,
  Text,
} from 'react-native'
import { useTheme } from '@/contexts/ThemeContext'

interface ThemedButtonProps extends Omit<TouchableOpacityProps, 'children'> {
  title: string
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
  size?: 'small' | 'medium' | 'large'
  loading?: boolean
  disabled?: boolean
  fullWidth?: boolean
  icon?: React.ReactNode
  iconPosition?: 'left' | 'right'
}

export function ThemedButton({
  title,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  fullWidth = false,
  icon,
  iconPosition = 'left',
  style,
  ...props
}: ThemedButtonProps) {
  const { colors, spacing, borderRadius, typography } = useTheme()

  const isDisabled = disabled || loading

  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: borderRadius.md,
    }

    // Size styles
    switch (size) {
      case 'small':
        baseStyle.paddingVertical = spacing.sm
        baseStyle.paddingHorizontal = spacing.md
        baseStyle.minHeight = 36
        break
      case 'large':
        baseStyle.paddingVertical = spacing.lg
        baseStyle.paddingHorizontal = spacing.xl
        baseStyle.minHeight = 56
        break
      default: // medium
        baseStyle.paddingVertical = spacing.md
        baseStyle.paddingHorizontal = spacing.lg
        baseStyle.minHeight = 48
    }

    // Variant styles
    switch (variant) {
      case 'primary':
        baseStyle.backgroundColor = isDisabled ? colors.buttonDisabled : colors.buttonPrimary
        break
      case 'secondary':
        baseStyle.backgroundColor = isDisabled ? colors.buttonDisabled : colors.buttonSecondary
        break
      case 'outline':
        baseStyle.backgroundColor = 'transparent'
        baseStyle.borderWidth = 1
        baseStyle.borderColor = isDisabled ? colors.buttonDisabled : colors.buttonPrimary
        break
      case 'ghost':
        baseStyle.backgroundColor = 'transparent'
        break
    }

    if (fullWidth) {
      baseStyle.width = '100%'
    }

    return baseStyle
  }

  const getTextColor = (): string => {
    if (isDisabled) return colors.textTertiary

    switch (variant) {
      case 'primary':
        return colors.textInverse
      case 'secondary':
        return colors.text
      case 'outline':
      case 'ghost':
        return colors.buttonPrimary
      default:
        return colors.textInverse
    }
  }

  const getTextSize = (): number => {
    switch (size) {
      case 'small':
        return typography.fontSize.sm
      case 'large':
        return typography.fontSize.lg
      default:
        return typography.fontSize.md
    }
  }

  const buttonStyle = getButtonStyle()
  const textColor = getTextColor()
  const fontSize = getTextSize()

  return (
    <TouchableOpacity
      style={[buttonStyle, style]}
      disabled={isDisabled}
      activeOpacity={0.7}
      {...props}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <View style={{ marginRight: spacing.xs }}>{icon}</View>
          )}

          <Text
            style={{
              color: textColor,
              fontSize,
              fontWeight: typography.fontWeight.semibold,
            }}
          >
            {title}
          </Text>

          {icon && iconPosition === 'right' && (
            <View style={{ marginLeft: spacing.xs }}>{icon}</View>
          )}
        </>
      )}
    </TouchableOpacity>
  )
}
