import React, { useEffect, useState } from 'react'
import { View, StyleSheet, ActivityIndicator } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { ThemedView } from '@/components/ThemedView'
import { ThemedText } from '@/components/ThemedText'
import { ThemedButton } from '@/components/ThemedButton'
import { useTheme } from '@/contexts/ThemeContext'
import AuthService from '@/services/auth'

export default function AuthCallbackScreen() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { colors } = useTheme()
  const params = useLocalSearchParams()

  useEffect(() => {
    handleAuthCallback()
  }, [])

  const handleAuthCallback = async () => {
    try {
      // Check if user is authenticated
      const session = await AuthService.getSession()

      if (session?.user) {
        // Check if user has completed profile
        const profileComplete = await AuthService.checkProfileCompletion(session.user.id)

        if (profileComplete) {
          // Navigate to main app
          router.replace('/(tabs)/discover')
        } else {
          // Navigate to profile completion
          router.replace('/onboarding')
        }
      } else {
        setError('Authentication failed. Please try again.')
      }
    } catch (err: any) {
      console.error('Auth callback error:', err)
      setError(err.message || 'Something went wrong during authentication.')
    } finally {
      setLoading(false)
    }
  }

  const handleRetry = () => {
    router.replace('/welcome')
  }

  if (loading) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <ThemedText style={styles.loadingText} variant="subtitle">
            Signing you in...
          </ThemedText>
        </View>
      </ThemedView>
    )
  }

  if (error) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.errorContainer}>
          <ThemedText style={styles.errorTitle} variant="title">
            Authentication Error
          </ThemedText>
          <ThemedText style={styles.errorMessage} variant="body" color="secondary">
            {error}
          </ThemedText>
          <ThemedButton title="Try Again" onPress={handleRetry} style={styles.retryButton} />
        </View>
      </ThemedView>
    )
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.successContainer}>
        <ThemedText style={styles.successTitle} variant="title">
          Welcome!
        </ThemedText>
        <ThemedText style={styles.successMessage} variant="body" color="secondary">
          You have been successfully authenticated.
        </ThemedText>
      </View>
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  loadingContainer: {
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    textAlign: 'center',
  },
  errorContainer: {
    alignItems: 'center',
    maxWidth: 300,
  },
  errorTitle: {
    marginBottom: 16,
    textAlign: 'center',
  },
  errorMessage: {
    marginBottom: 32,
    textAlign: 'center',
    lineHeight: 22,
  },
  retryButton: {
    width: '100%',
  },
  successContainer: {
    alignItems: 'center',
    maxWidth: 300,
  },
  successTitle: {
    marginBottom: 16,
    textAlign: 'center',
  },
  successMessage: {
    textAlign: 'center',
    lineHeight: 22,
  },
})
