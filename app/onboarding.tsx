import React, { useState, useEffect } from 'react'
import { View, StyleSheet, ScrollView, Alert } from 'react-native'
import { router } from 'expo-router'
import { ThemedView } from '@/components/ThemedView'
import { ThemedText } from '@/components/ThemedText'
import { ThemedButton } from '@/components/ThemedButton'
import { AIOnboardingChat } from '@/components'
import { useAuth } from '@/contexts/AuthContext'
import { useProfileStore } from '@/stores/profileStore'
import AuthService from '@/services/auth'

type OnboardingStep = 'welcome' | 'ai_chat' | 'basic_info' | 'preferences' | 'complete'

export default function OnboardingScreen() {
  const [currentStep, setCurrentStep] = useState<OnboardingStep>('welcome')
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()
  const { profile, setProfileCompletion } = useProfileStore()

  useEffect(() => {
    // Check if user already has a profile
    if (user && !profile) {
      checkExistingProfile()
    }
  }, [user])

  const checkExistingProfile = async () => {
    if (!user) return

    try {
      const hasProfile = await AuthService.checkProfileCompletion(user.id)
      if (hasProfile) {
        // User already has a profile, redirect to main app
        router.replace('/(tabs)/discover')
      }
    } catch (error) {
      console.error('Error checking profile:', error)
    }
  }

  const handleStartOnboarding = () => {
    setCurrentStep('ai_chat')
  }

  const handleAIChatComplete = (preferences: any) => {
    // Save preferences to profile store
    // TODO: Update profile with collected preferences
    setProfileCompletion(75) // Higher completion after AI chat
    setCurrentStep('complete')
  }

  const handleBackFromAI = () => {
    setCurrentStep('welcome')
  }

  const handleCompleteOnboarding = () => {
    setProfileCompletion(25) // Basic completion for now
    router.replace('/(tabs)/discover')
  }

  const handleSkip = () => {
    Alert.alert(
      'Skip Profile Creation?',
      "You'll have limited access to matches without completing your profile. You can complete it later from your profile page.",
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Skip',
          style: 'destructive',
          onPress: () => {
            setProfileCompletion(10) // Minimal completion
            router.replace('/(tabs)/discover')
          },
        },
      ]
    )
  }

  const renderWelcome = () => (
    <View style={styles.stepContainer}>
      <View style={styles.welcomeIconContainer}>
        <ThemedText style={styles.welcomeIcon}>🤖✨</ThemedText>
      </View>

      <ThemedText style={styles.stepTitle} variant="title">
        Welcome to MyLifePartner! 🎉
      </ThemedText>

      <ThemedText style={styles.stepSubtitle} variant="body" color="secondary">
        I'm your AI assistant, and I'll help you create a personalized profile through a friendly
        conversation.
      </ThemedText>

      <View style={styles.featuresList}>
        <View style={styles.featureItem}>
          <ThemedText style={styles.featureIcon}>💬</ThemedText>
          <ThemedText style={styles.featureText} variant="caption">
            Natural conversation to understand your values
          </ThemedText>
        </View>
        <View style={styles.featureItem}>
          <ThemedText style={styles.featureIcon}>🧠</ThemedText>
          <ThemedText style={styles.featureText} variant="caption">
            AI-powered personality analysis
          </ThemedText>
        </View>
        <View style={styles.featureItem}>
          <ThemedText style={styles.featureIcon}>🎯</ThemedText>
          <ThemedText style={styles.featureText} variant="caption">
            Smart compatibility matching
          </ThemedText>
        </View>
        <View style={styles.featureItem}>
          <ThemedText style={styles.featureIcon}>🔒</ThemedText>
          <ThemedText style={styles.featureText} variant="caption">
            Privacy-first with verified profiles
          </ThemedText>
        </View>
      </View>

      <View style={styles.timeEstimate}>
        <ThemedText style={styles.timeText} variant="caption" color="secondary">
          ⏱️ This will take about 10-15 minutes
        </ThemedText>
      </View>

      <View style={styles.buttonContainer}>
        <ThemedButton
          title="Start AI Conversation"
          onPress={handleStartOnboarding}
          style={styles.primaryButton}
        />

        <ThemedButton
          title="Skip for Now"
          onPress={handleSkip}
          variant="ghost"
          style={styles.secondaryButton}
        />
      </View>
    </View>
  )

  const renderComplete = () => (
    <View style={styles.stepContainer}>
      <View style={styles.welcomeIconContainer}>
        <ThemedText style={styles.welcomeIcon}>🎉✨</ThemedText>
      </View>

      <ThemedText style={styles.stepTitle} variant="title">
        Profile Created Successfully! 🌟
      </ThemedText>

      <ThemedText style={styles.stepSubtitle} variant="body" color="secondary">
        Your AI-powered profile is ready! I've analyzed your responses and created a comprehensive
        personality profile to help find your perfect match.
      </ThemedText>

      <View style={styles.featuresList}>
        <View style={styles.featureItem}>
          <ThemedText style={styles.featureIcon}>🧠</ThemedText>
          <ThemedText style={styles.featureText} variant="caption">
            Personality insights generated
          </ThemedText>
        </View>
        <View style={styles.featureItem}>
          <ThemedText style={styles.featureIcon}>💝</ThemedText>
          <ThemedText style={styles.featureText} variant="caption">
            Match preferences saved
          </ThemedText>
        </View>
        <View style={styles.featureItem}>
          <ThemedText style={styles.featureIcon}>🎯</ThemedText>
          <ThemedText style={styles.featureText} variant="caption">
            Compatibility algorithm activated
          </ThemedText>
        </View>
        <View style={styles.featureItem}>
          <ThemedText style={styles.featureIcon}>✨</ThemedText>
          <ThemedText style={styles.featureText} variant="caption">
            Ready to discover matches
          </ThemedText>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <ThemedButton
          title="Start Discovering Matches! 💕"
          onPress={handleCompleteOnboarding}
          style={styles.primaryButton}
        />
      </View>
    </View>
  )

  const renderAIChat = () => (
    <AIOnboardingChat onComplete={handleAIChatComplete} onBack={handleBackFromAI} />
  )

  const renderBasicInfo = () => (
    <View style={styles.stepContainer}>
      <ThemedText style={styles.stepTitle} variant="title">
        Basic Information
      </ThemedText>

      <ThemedText style={styles.stepSubtitle} variant="body" color="secondary">
        Let's start with some basic details about you.
      </ThemedText>

      <View style={styles.comingSoonContainer}>
        <ThemedText style={styles.comingSoonTitle} variant="subtitle">
          Form fields coming soon:
        </ThemedText>
        <ThemedText style={styles.comingSoonText} variant="caption" color="secondary">
          • Age, height, location
        </ThemedText>
        <ThemedText style={styles.comingSoonText} variant="caption" color="secondary">
          • Education and occupation
        </ThemedText>
        <ThemedText style={styles.comingSoonText} variant="caption" color="secondary">
          • Family background
        </ThemedText>
        <ThemedText style={styles.comingSoonText} variant="caption" color="secondary">
          • Religion and lifestyle
        </ThemedText>
      </View>

      <View style={styles.buttonContainer}>
        <ThemedButton
          title="Continue to Preferences"
          onPress={() => setCurrentStep('preferences')}
          style={styles.primaryButton}
        />

        <ThemedButton
          title="Back"
          onPress={() => setCurrentStep('ai_chat')}
          variant="outline"
          style={styles.secondaryButton}
        />
      </View>
    </View>
  )

  const renderPreferences = () => (
    <View style={styles.stepContainer}>
      <ThemedText style={styles.stepTitle} variant="title">
        Partner Preferences
      </ThemedText>

      <ThemedText style={styles.stepSubtitle} variant="body" color="secondary">
        Help us understand what you're looking for in a life partner.
      </ThemedText>

      <View style={styles.comingSoonContainer}>
        <ThemedText style={styles.comingSoonTitle} variant="subtitle">
          Preference settings:
        </ThemedText>
        <ThemedText style={styles.comingSoonText} variant="caption" color="secondary">
          • Age and height range
        </ThemedText>
        <ThemedText style={styles.comingSoonText} variant="caption" color="secondary">
          • Location preferences
        </ThemedText>
        <ThemedText style={styles.comingSoonText} variant="caption" color="secondary">
          • Education and career
        </ThemedText>
        <ThemedText style={styles.comingSoonText} variant="caption" color="secondary">
          • Lifestyle compatibility
        </ThemedText>
      </View>

      <View style={styles.buttonContainer}>
        <ThemedButton
          title="Complete Setup"
          onPress={handleCompleteOnboarding}
          style={styles.primaryButton}
        />

        <ThemedButton
          title="Back"
          onPress={() => setCurrentStep('basic_info')}
          variant="outline"
          style={styles.secondaryButton}
        />
      </View>
    </View>
  )

  const renderStepContent = () => {
    switch (currentStep) {
      case 'welcome':
        return renderWelcome()
      case 'ai_chat':
        return renderAIChat()
      case 'basic_info':
        return renderBasicInfo()
      case 'preferences':
        return renderPreferences()
      case 'complete':
        return renderComplete()
      default:
        return renderWelcome()
    }
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Progress indicator */}
        <View style={styles.progressContainer}>
          {['welcome', 'ai_chat', 'basic_info', 'preferences'].map((step, index) => (
            <View
              key={step}
              style={[
                styles.progressDot,
                currentStep === step && styles.progressDotActive,
                ['welcome', 'ai_chat', 'basic_info', 'preferences'].indexOf(currentStep) > index &&
                  styles.progressDotComplete,
              ]}
            />
          ))}
        </View>

        {renderStepContent()}
      </ScrollView>
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 20,
    gap: 8,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ddd',
  },
  progressDotActive: {
    backgroundColor: '#8c3f41',
    width: 24,
    borderRadius: 4,
  },
  progressDotComplete: {
    backgroundColor: '#4ade80',
  },
  stepContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },
  welcomeIconContainer: {
    marginBottom: 24,
  },
  welcomeIcon: {
    fontSize: 48,
    textAlign: 'center',
  },
  stepTitle: {
    marginBottom: 16,
    textAlign: 'center',
  },
  stepSubtitle: {
    marginBottom: 32,
    textAlign: 'center',
    lineHeight: 22,
  },
  featuresList: {
    width: '100%',
    marginBottom: 32,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  featureIcon: {
    fontSize: 20,
    marginRight: 12,
    width: 32,
    textAlign: 'center',
  },
  featureText: {
    flex: 1,
    lineHeight: 20,
  },
  timeEstimate: {
    backgroundColor: 'rgba(188, 85, 88, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 32,
  },
  timeText: {
    textAlign: 'center',
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
  },
  primaryButton: {
    marginBottom: 0,
  },
  secondaryButton: {
    marginBottom: 0,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 80,
    paddingBottom: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    marginBottom: 16,
    textAlign: 'center',
  },
  subtitle: {
    marginBottom: 40,
    textAlign: 'center',
    lineHeight: 22,
  },
  comingSoonContainer: {
    width: '100%',
    backgroundColor: 'rgba(188, 85, 88, 0.1)',
    padding: 20,
    borderRadius: 16,
    marginBottom: 32,
  },
  comingSoonTitle: {
    marginBottom: 16,
    textAlign: 'center',
  },
  comingSoonText: {
    marginBottom: 8,
    lineHeight: 20,
  },
  continueButton: {
    width: '100%',
  },
})
