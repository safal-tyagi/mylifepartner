import React, { useEffect, useState } from 'react'
import { View, StyleSheet, Alert } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { ThemedView } from '@/components/ThemedView'
import { ThemedText } from '@/components/ThemedText'
import { ThemedButton } from '@/components/ThemedButton'
import { useTheme } from '@/contexts/ThemeContext'
import AuthService from '@/services/auth'

export default function EmailVerificationScreen() {
  const [checkingAuth, setCheckingAuth] = useState(false)
  const { colors } = useTheme()
  const params = useLocalSearchParams()
  const email = params.email as string

  useEffect(() => {
    // Set up auth state listener
    const {
      data: { subscription },
    } = AuthService.onAuthStateChange(async session => {
      if (session?.user) {
        // User has been authenticated via magic link
        try {
          const profileComplete = await AuthService.checkProfileCompletion(session.user.id)

          if (profileComplete) {
            router.replace('/(tabs)/discover')
          } else {
            router.replace('/onboarding')
          }
        } catch (error) {
          console.error('Profile check error:', error)
          router.replace('/(tabs)/discover')
        }
      }
    })

    return () => {
      subscription?.unsubscribe()
    }
  }, [])

  const handleCheckAuth = async () => {
    setCheckingAuth(true)
    try {
      const session = await AuthService.getSession()

      if (session?.user) {
        const profileComplete = await AuthService.checkProfileCompletion(session.user.id)

        if (profileComplete) {
          router.replace('/(tabs)/discover')
        } else {
          router.replace('/onboarding')
        }
      } else {
        Alert.alert(
          'Not signed in yet',
          'Please check your email and click the magic link to continue.'
        )
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to check authentication status')
    } finally {
      setCheckingAuth(false)
    }
  }

  const handleResendEmail = async () => {
    if (!email) {
      Alert.alert('Error', 'Email address not found. Please go back and try again.')
      return
    }

    try {
      await AuthService.signInWithEmail(email)
      Alert.alert('Success', 'Magic link sent again! Check your email.')
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to resend magic link')
    }
  }

  const handleBackToAuth = () => {
    router.back()
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <ThemedText style={styles.icon}>📧</ThemedText>
        </View>

        <ThemedText style={styles.title} variant="title">
          Check Your Email
        </ThemedText>

        <ThemedText style={styles.subtitle} variant="body" color="secondary">
          We've sent a magic link to:
        </ThemedText>

        <ThemedText style={styles.email} variant="subtitle">
          {email || 'your email address'}
        </ThemedText>

        <ThemedText style={styles.instructions} variant="body" color="secondary">
          Click the link in your email to sign in. The link will expire in 1 hour.
        </ThemedText>

        <View style={styles.buttonContainer}>
          <ThemedButton
            title={checkingAuth ? 'Checking...' : "I've Clicked the Link"}
            onPress={handleCheckAuth}
            disabled={checkingAuth}
            style={styles.primaryButton}
          />

          <ThemedButton
            title="Resend Email"
            onPress={handleResendEmail}
            variant="outline"
            style={styles.secondaryButton}
          />

          <ThemedButton
            title="Back to Sign In"
            onPress={handleBackToAuth}
            variant="ghost"
            style={styles.ghostButton}
          />
        </View>

        <View style={styles.tipsContainer}>
          <ThemedText style={styles.tipsTitle} variant="body" weight="semibold">
            💡 Tips:
          </ThemedText>
          <ThemedText style={styles.tipText} variant="caption" color="secondary">
            • Check your spam/junk folder
          </ThemedText>
          <ThemedText style={styles.tipText} variant="caption" color="secondary">
            • Make sure you're checking the correct email
          </ThemedText>
          <ThemedText style={styles.tipText} variant="caption" color="secondary">
            • The link only works once
          </ThemedText>
        </View>
      </View>
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 80,
    paddingBottom: 40,
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 24,
  },
  icon: {
    fontSize: 64,
  },
  title: {
    marginBottom: 16,
    textAlign: 'center',
  },
  subtitle: {
    marginBottom: 8,
    textAlign: 'center',
  },
  email: {
    marginBottom: 24,
    textAlign: 'center',
  },
  instructions: {
    marginBottom: 40,
    textAlign: 'center',
    lineHeight: 22,
  },
  buttonContainer: {
    width: '100%',
    marginBottom: 40,
  },
  primaryButton: {
    marginBottom: 16,
  },
  secondaryButton: {
    marginBottom: 16,
  },
  ghostButton: {
    marginBottom: 0,
  },
  tipsContainer: {
    backgroundColor: 'rgba(188, 85, 88, 0.1)',
    padding: 16,
    borderRadius: 12,
    width: '100%',
  },
  tipsTitle: {
    marginBottom: 8,
  },
  tipText: {
    marginBottom: 4,
    lineHeight: 18,
  },
})
