import { supabase } from './supabase'
import { AuthUser, AuthSession } from '@/types/database'

export class AuthService {
  // Phone authentication
  static async signInWithPhone(phone: string) {
    const { data, error } = await supabase.auth.signInWithOtp({
      phone,
      options: {
        channel: 'sms',
      },
    })

    if (error) throw error
    return data
  }

  // Verify OTP
  static async verifyOTP(phone: string, token: string) {
    const { data, error } = await supabase.auth.verifyOtp({
      phone,
      token,
      type: 'sms',
    })

    if (error) throw error
    return data
  }

  // Email authentication with better handling for development
  static async signInWithEmail(email: string) {
    const { data, error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
      },
    })

    if (error) throw error
    return data
  }

  // Email/Password sign up (more reliable for development)
  static async signUpWithEmail(email: string, password: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) throw error
    return data
  }

  // Email/Password sign in (more reliable for development)
  static async signInWithEmailPassword(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) throw error
    return data
  }

  // Verify Email OTP (if using OTP instead of magic link)
  static async verifyEmailOTP(email: string, token: string) {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    })

    if (error) throw error
    return data
  }

  // Get current session
  static async getSession(): Promise<AuthSession | null> {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession()
    if (error) throw error
    return session
  }

  // Get current user
  static async getCurrentUser(): Promise<AuthUser | null> {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()
    if (error) throw error
    return user
  }

  // Sign out
  static async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }

  // Listen to auth state changes
  static onAuthStateChange(callback: (session: AuthSession | null) => void) {
    return supabase.auth.onAuthStateChange((event, session) => {
      callback(session)
    })
  }

  // Check if user has completed profile
  static async checkProfileCompletion(userId: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('profiles')
      .select('profile_completion')
      .eq('id', userId)
      .single()

    if (error) {
      // Profile doesn't exist yet
      return false
    }

    return (data as { profile_completion: number }).profile_completion >= 70 // Minimum 70% completion
  }
}

export default AuthService
