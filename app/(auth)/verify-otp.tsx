import React, { useState, useEffect, useRef } from 'react'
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
import { router, useLocalSearchParams } from 'expo-router'
import { ThemedView } from '@/components/ThemedView'
import { ThemedText } from '@/components/ThemedText'
import { useTheme } from '@/contexts/ThemeContext'
import AuthService from '@/services/auth'

export default function VerifyOTPScreen() {
  const { phone } = useLocalSearchParams<{ phone: string }>()
  const [otp, setOTP] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [resendTimer, setResendTimer] = useState(30)
  const inputRefs = useRef<(TextInput | null)[]>([])
  const { colors } = useTheme()

  useEffect(() => {
    const timer = setInterval(() => {
      setResendTimer(prev => (prev > 0 ? prev - 1 : 0))
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const handleOTPChange = (value: string, index: number) => {
    if (value.length > 1) return // Prevent multiple characters

    const newOTP = [...otp]
    newOTP[index] = value

    setOTP(newOTP)

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }

    // Auto-verify when all digits are entered
    if (newOTP.every(digit => digit !== '') && value) {
      verifyOTP(newOTP.join(''))
    }
  }

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const verifyOTP = async (otpCode: string) => {
    if (!phone) return

    setLoading(true)
    try {
      const { session } = await AuthService.verifyOTP(phone, otpCode)

      if (session) {
        // Check if user has completed profile
        const hasProfile = await AuthService.checkProfileCompletion(session.user.id)

        if (hasProfile) {
          router.replace('/(tabs)/discover')
        } else {
          router.replace('/profile-creation')
        }
      }
    } catch (error: any) {
      Alert.alert('Invalid OTP', 'Please check the code and try again')
      setOTP(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
    } finally {
      setLoading(false)
    }
  }

  const handleResendOTP = async () => {
    if (!phone || resendTimer > 0) return

    try {
      await AuthService.signInWithPhone(phone)
      setResendTimer(30)
      Alert.alert('OTP Sent', 'A new verification code has been sent')
    } catch (error: any) {
      Alert.alert('Error', 'Failed to resend OTP')
    }
  }

  const formatPhoneNumber = (phoneNumber: string) => {
    if (phoneNumber.startsWith('+91')) {
      const number = phoneNumber.slice(3)
      return `+91 ${number.slice(0, 5)} ${number.slice(5)}`
    }
    return phoneNumber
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
              Verify Your Phone
            </ThemedText>
            <ThemedText style={styles.subtitle} variant="body" color="secondary">
              Enter the 6-digit code sent to {formatPhoneNumber(phone || '')}
            </ThemedText>
          </View>

          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={ref => {
                  inputRefs.current[index] = ref
                }}
                style={[
                  styles.otpInput,
                  { borderColor: colors.border, color: colors.text },
                  digit ? { borderColor: colors.primary, backgroundColor: colors.surface } : null,
                ]}
                value={digit}
                onChangeText={value => handleOTPChange(value, index)}
                onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
                keyboardType="numeric"
                maxLength={1}
                selectTextOnFocus
              />
            ))}
          </View>

          <TouchableOpacity
            style={[styles.resendContainer, resendTimer > 0 && styles.resendDisabled]}
            onPress={handleResendOTP}
            disabled={resendTimer > 0}
          >
            <ThemedText
              style={styles.resendText}
              color={resendTimer > 0 ? 'secondary' : 'accent'}
              weight="medium"
            >
              {resendTimer > 0 ? `Resend code in ${resendTimer}s` : 'Resend verification code'}
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity style={styles.changeNumberButton} onPress={() => router.back()}>
            <ThemedText style={styles.changeNumberText} color="secondary">
              Change phone number
            </ThemedText>
          </TouchableOpacity>

          {loading && (
            <View style={styles.loadingContainer}>
              <ThemedText style={styles.loadingText} color="accent" weight="medium">
                Verifying...
              </ThemedText>
            </View>
          )}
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
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  otpInput: {
    width: 48,
    height: 56,
    borderWidth: 2,
    borderRadius: 12,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  resendContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  resendDisabled: {
    opacity: 0.5,
  },
  resendText: {
    fontSize: 16,
  },
  changeNumberButton: {
    alignItems: 'center',
    marginBottom: 24,
  },
  changeNumberText: {
    fontSize: 14,
  },
  loadingContainer: {
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
})
