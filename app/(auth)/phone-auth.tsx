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

export default function PhoneAuthScreen() {
  const [phone, setPhone] = useState('')
  const [countryCode, setCountryCode] = useState('+91')
  const [loading, setLoading] = useState(false)
  const { colors } = useTheme()

  const formatPhoneNumber = (text: string) => {
    // Remove non-numeric characters
    const cleaned = text.replace(/\D/g, '')

    // Limit to 10 digits for Indian numbers
    if (cleaned.length <= 10) {
      setPhone(cleaned)
    }
  }

  const validatePhone = () => {
    if (phone.length !== 10) {
      Alert.alert('Invalid Phone Number', 'Please enter a valid 10-digit phone number')
      return false
    }
    return true
  }

  const handleSendOTP = async () => {
    if (!validatePhone()) return

    setLoading(true)
    try {
      const fullPhoneNumber = countryCode + phone
      await AuthService.signInWithPhone(fullPhoneNumber)

      router.push({
        pathname: '/verify-otp',
        params: { phone: fullPhoneNumber },
      })
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to send OTP')
    } finally {
      setLoading(false)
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
              Enter Your Phone Number
            </ThemedText>
            <ThemedText style={styles.subtitle} variant="subtitle">
              We'll send you a verification code to confirm your identity
            </ThemedText>
          </View>

          <View style={[styles.phoneInputContainer, { borderColor: colors.border }]}>
            <View style={[styles.countryCodeContainer, { backgroundColor: colors.surface }]}>
              <ThemedText style={styles.countryCode}>{countryCode}</ThemedText>
            </View>
            <TextInput
              style={[styles.phoneInput, { color: colors.text }]}
              placeholder="Phone Number"
              placeholderTextColor={colors.textSecondary}
              value={phone}
              onChangeText={formatPhoneNumber}
              keyboardType="numeric"
              maxLength={10}
              autoFocus
            />
          </View>

          <ThemedButton
            title={loading ? 'Sending...' : 'Send OTP'}
            onPress={handleSendOTP}
            disabled={loading || phone.length !== 10}
            style={styles.sendButton}
          />

          <View style={styles.alternativeContainer}>
            <ThemedText style={styles.alternativeText} variant="body" weight="semibold">
              Or sign in with email
            </ThemedText>
            <TouchableOpacity
              onPress={() => {
                router.push('/email-auth')
              }}
            >
              <ThemedText style={[styles.emailLink, { color: colors.primary }]}>
                Use Email Instead
              </ThemedText>
            </TouchableOpacity>
          </View>

          <View style={styles.securityNote}>
            <ThemedText style={styles.securityText} variant="caption">
              🔒 Your phone number is secured with end-to-end encryption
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
  phoneInputContainer: {
    flexDirection: 'row',
    marginBottom: 32,
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  countryCodeContainer: {
    paddingHorizontal: 16,
    paddingVertical: 18,
    borderRightWidth: 1,
    borderRightColor: '#ddd',
  },
  countryCode: {
    fontWeight: '500',
  },
  phoneInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 18,
    fontSize: 16,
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
  emailLink: {
    fontWeight: '500',
  },
  securityNote: {
    alignItems: 'center',
  },
  securityText: {
    textAlign: 'center',
  },
})
