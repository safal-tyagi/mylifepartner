import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { useColorScheme } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Colors, getColors, Spacing, BorderRadius, Typography, Shadows } from '@/constants/Colors'

type ThemeMode = 'light' | 'dark' | 'system'

interface ThemeContextType {
  // Theme state
  themeMode: ThemeMode
  isDark: boolean
  colors: typeof Colors.light | typeof Colors.dark

  // Theme actions
  setThemeMode: (mode: ThemeMode) => void
  toggleTheme: () => void

  // Design tokens
  spacing: typeof Spacing
  borderRadius: typeof BorderRadius
  typography: typeof Typography
  shadows: typeof Shadows.light | typeof Shadows.dark
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

const THEME_STORAGE_KEY = 'app_theme_preference'

interface ThemeProviderProps {
  children: ReactNode
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const systemColorScheme = useColorScheme()
  const [themeMode, setThemeModeState] = useState<ThemeMode>('system')
  const [isReady, setIsReady] = useState(false)

  // Determine if dark mode should be active
  const isDark = themeMode === 'dark' || (themeMode === 'system' && systemColorScheme === 'dark')

  // Get current colors based on theme
  const colors = getColors(isDark)
  const shadows = isDark ? Shadows.dark : Shadows.light

  // Load saved theme preference on mount
  useEffect(() => {
    loadThemePreference()
  }, [])

  // Save theme preference when it changes
  useEffect(() => {
    if (isReady) {
      saveThemePreference(themeMode)
    }
  }, [themeMode, isReady])

  const loadThemePreference = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY)
      if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
        setThemeModeState(savedTheme as ThemeMode)
      }
    } catch (error) {
      console.warn('Failed to load theme preference:', error)
    } finally {
      setIsReady(true)
    }
  }

  const saveThemePreference = async (mode: ThemeMode) => {
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, mode)
    } catch (error) {
      console.warn('Failed to save theme preference:', error)
    }
  }

  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode)
  }

  const toggleTheme = () => {
    const newMode = isDark ? 'light' : 'dark'
    setThemeMode(newMode)
  }

  const value: ThemeContextType = {
    themeMode,
    isDark,
    colors,
    setThemeMode,
    toggleTheme,
    spacing: Spacing,
    borderRadius: BorderRadius,
    typography: Typography,
    shadows,
  }

  // Don't render until theme is loaded
  if (!isReady) {
    return null
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}

// Hook for creating themed styles
export function useThemedStyles<T>(styleFactory: (theme: ThemeContextType) => T): T {
  const theme = useTheme()
  return styleFactory(theme)
}
