import React, { useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { router } from 'expo-router'
import { ThemedView } from '@/components/ThemedView'
import { ThemedText } from '@/components/ThemedText'
import { ThemedButton } from '@/components/ThemedButton'
import { useTheme } from '@/contexts/ThemeContext'
import AuthService from '@/services/auth'

export default function EmailAuthScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [useMagicLink, setUseMagicLink] = useState(false)
  const [loading, setLoading] = useState(false)
  const { colors } = useTheme()

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const handleAuthentication = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email address')
      return
    }

    if (!validateEmail(email)) {
      Alert.alert('Error', 'Please enter a valid email address')
      return
    }

    if (useMagicLink) {
      await handleMagicLink()
    } else {
      if (!password.trim()) {
        Alert.alert('Error', 'Please enter your password')
        return
      }
      await handleEmailPassword()
    }
  }

  const handleMagicLink = async () => {
    setLoading(true)
    try {
      await AuthService.signInWithEmail(email.toLowerCase().trim())

      // Navigate to verification screen with email parameter
      router.push({
        pathname: '/email-verification',
        params: { email: email.toLowerCase().trim() },
      })
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to send magic link')
    } finally {
      setLoading(false)
    }
  }

  const handleEmailPassword = async () => {
    setLoading(true)
    try {
      const emailTrimmed = email.toLowerCase().trim()

      if (isSignUp) {
        const result = await AuthService.signUpWithEmail(emailTrimmed, password)
        if (result.user && !result.session) {
          Alert.alert(
            'Check Your Email',
            "We've sent you a confirmation email. Please click the link to verify your account.",
            [{ text: 'OK', onPress: () => router.push('/welcome') }]
          )
        } else if (result.session && result.user) {
          // User is automatically signed in
          checkUserProfileAndNavigate(result.user.id)
        }
      } else {
        const result = await AuthService.signInWithEmailPassword(emailTrimmed, password)
        if (result.user) {
          checkUserProfileAndNavigate(result.user.id)
        }
      }
    } catch (error: any) {
      if (error.message.includes('Invalid login credentials')) {
        Alert.alert('Error', 'Invalid email or password. Please try again.')
      } else if (error.message.includes('User already registered')) {
        Alert.alert('Account Exists', 'This email is already registered. Try signing in instead.')
        setIsSignUp(false)
      } else {
        Alert.alert('Error', error.message || `Failed to ${isSignUp ? 'sign up' : 'sign in'}`)
      }
    } finally {
      setLoading(false)
    }
  }

  const checkUserProfileAndNavigate = async (userId: string) => {
    try {
      const hasProfile = await AuthService.checkProfileCompletion(userId)
      if (hasProfile) {
        router.replace('/(tabs)/discover')
      } else {
        router.replace('/onboarding')
      }
    } catch (error) {
      // If profile check fails, go to onboarding
      router.replace('/onboarding')
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ThemedView style={styles.content}>
          <View style={styles.header}>
            <ThemedText style={styles.title} variant="title">
              {isSignUp ? 'Create Account' : 'Sign In'}
            </ThemedText>
            <ThemedText style={styles.subtitle} variant="subtitle">
              {useMagicLink
                ? "We'll send you a magic link to sign in securely"
                : `Enter your email and password to ${isSignUp ? 'create account' : 'sign in'}`}
            </ThemedText>
          </View>

          {/* Auth Method Toggle */}
          <View style={styles.toggleContainer}>
            <TouchableOpacity
              style={[styles.toggleButton, !useMagicLink && styles.toggleButtonActive]}
              onPress={() => setUseMagicLink(false)}
            >
              <ThemedText
                style={[styles.toggleText, !useMagicLink ? styles.toggleTextActive : {}]}
                variant="caption"
              >
                Email & Password
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleButton, useMagicLink && styles.toggleButtonActive]}
              onPress={() => setUseMagicLink(true)}
            >
              <ThemedText
                style={[styles.toggleText, useMagicLink ? styles.toggleTextActive : {}]}
                variant="caption"
              >
                Magic Link
              </ThemedText>
            </TouchableOpacity>
          </View>

          {/* Email Input */}
          <View style={[styles.emailInputContainer, { borderColor: colors.border }]}>
            <TextInput
              style={[styles.emailInput, { color: colors.text }]}
              placeholder="Enter your email address"
              placeholderTextColor={colors.textSecondary}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoFocus
            />
          </View>

          {/* Password Input (only for email/password mode) */}
          {!useMagicLink && (
            <View style={[styles.emailInputContainer, { borderColor: colors.border }]}>
              <TextInput
                style={[styles.emailInput, { color: colors.text }]}
                placeholder="Enter your password"
                placeholderTextColor={colors.textSecondary}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          )}

          {/* Sign Up/Sign In Toggle (only for email/password mode) */}
          {!useMagicLink && (
            <View style={styles.modeToggleContainer}>
              <TouchableOpacity onPress={() => setIsSignUp(!isSignUp)}>
                <ThemedText style={[styles.modeToggleText, { color: colors.primary }]}>
                  {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
                </ThemedText>
              </TouchableOpacity>
            </View>
          )}

          <ThemedButton
            title={
              loading
                ? 'Please wait...'
                : useMagicLink
                ? 'Send Magic Link'
                : isSignUp
                ? 'Sign Up'
                : 'Sign In'
            }
            onPress={handleAuthentication}
            disabled={loading || !email.trim() || (!useMagicLink && !password.trim())}
            style={styles.sendButton}
          />

          <View style={styles.alternativeContainer}>
            <ThemedText style={styles.alternativeText} variant="body" weight="semibold">
              Or sign in with phone
            </ThemedText>
            <TouchableOpacity
              onPress={() => {
                router.back()
              }}
            >
              <ThemedText style={[styles.phoneLink, { color: colors.primary }]}>
                Use Phone Instead
              </ThemedText>
            </TouchableOpacity>
          </View>

          <View style={styles.securityNote}>
            <ThemedText style={styles.securityText} variant="caption">
              🔒 Your email is secured with end-to-end encryption
            </ThemedText>
          </View>

          <View style={styles.infoContainer}>
            <ThemedText style={styles.infoText} variant="caption">
              💡 Magic links are a secure way to sign in without passwords. Check your email and
              click the link to continue.
            </ThemedText>
          </View>
        </ThemedView>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 80,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 40,
  },
  title: {
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    lineHeight: 22,
  },
  emailInputContainer: {
    marginBottom: 16,
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  emailInput: {
    paddingHorizontal: 16,
    paddingVertical: 18,
    fontSize: 16,
  },
  toggleContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    borderRadius: 8,
    backgroundColor: 'rgba(140, 63, 65, 0.1)',
    padding: 4,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: '#8c3f41',
  },
  toggleText: {
    fontWeight: '500',
  },
  toggleTextActive: {
    color: '#ffffff',
  },
  modeToggleContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  modeToggleText: {
    fontWeight: '500',
    textAlign: 'center',
  },
  sendButton: {
    marginBottom: 32,
  },
  alternativeContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  alternativeText: {
    marginBottom: 8,
  },
  phoneLink: {
    fontWeight: '500',
  },
  securityNote: {
    alignItems: 'center',
    marginBottom: 20,
  },
  securityText: {
    textAlign: 'center',
  },
  infoContainer: {
    backgroundColor: 'rgba(188, 85, 88, 0.1)',
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
  },
  infoText: {
    textAlign: 'center',
    lineHeight: 18,
  },
})
