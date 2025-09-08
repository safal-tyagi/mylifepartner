import React from 'react'
import { StyleSheet } from 'react-native'
import { router } from 'expo-router'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { ThemedView, ThemedText, ThemedButton } from '@/components'

export default function WelcomeScreen() {
  const { user } = useAuth()
  const { colors, spacing } = useTheme()

  // Redirect if already authenticated
  React.useEffect(() => {
    if (user) {
      router.replace('/(tabs)')
    }
  }, [user])

  const handleGetStarted = () => {
    // Navigate to email auth instead of directly to tabs
    router.push('/(auth)/email-auth')
  }

  const styles = createStyles(colors, spacing)

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedView style={styles.logoContainer}>
          <ThemedText style={styles.logo}>💕</ThemedText>
          <ThemedText variant="title" align="center">
            MyLifePartner.ai
          </ThemedText>
          <ThemedText variant="subtitle" color="secondary" align="center" style={styles.subtitle}>
            AI-Powered Matrimonial Platform
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.featuresContainer}>
          <FeatureItem
            icon="🔍"
            title="Smart Matching"
            description="AI finds your perfect life partner based on compatibility"
          />
          <FeatureItem
            icon="🛡️"
            title="Verified Profiles"
            description="Multi-tier verification ensures authentic connections"
          />
          <FeatureItem
            icon="👪"
            title="Family Inclusive"
            description="Parents can participate with your consent"
          />
          <FeatureItem
            icon="⭐"
            title="Astro Compatibility"
            description="Traditional matching with modern AI insights"
          />
        </ThemedView>

        <ThemedButton
          title="Get Started"
          variant="primary"
          size="large"
          fullWidth
          onPress={handleGetStarted}
          style={styles.getStartedButton}
        />

        <ThemedText variant="caption" color="tertiary" align="center" style={styles.disclaimer}>
          By continuing, you agree to our Terms of Service and Privacy Policy
        </ThemedText>
      </ThemedView>
    </ThemedView>
  )
}

interface FeatureItemProps {
  icon: string
  title: string
  description: string
}

function FeatureItem({ icon, title, description }: FeatureItemProps) {
  const { spacing } = useTheme()

  return (
    <ThemedView style={[styles.featureItem, { marginBottom: spacing.lg }]}>
      <ThemedText style={styles.featureIcon}>{icon}</ThemedText>
      <ThemedView style={styles.featureContent}>
        <ThemedText variant="subtitle" weight="semibold" style={styles.featureTitle}>
          {title}
        </ThemedText>
        <ThemedText variant="body" color="secondary" style={styles.featureDescription}>
          {description}
        </ThemedText>
      </ThemedView>
    </ThemedView>
  )
}

const createStyles = (colors: any, spacing: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      flex: 1,
      paddingHorizontal: spacing.lg,
      paddingTop: 80,
      paddingBottom: spacing.xl,
    },
    logoContainer: {
      alignItems: 'center',
      marginBottom: 60,
    },
    logo: {
      fontSize: 60,
      marginBottom: spacing.md,
    },
    subtitle: {
      marginTop: spacing.sm,
    },
    featuresContainer: {
      flex: 1,
      marginBottom: spacing.xl,
    },
    featureItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.md,
    },
    featureIcon: {
      fontSize: 32,
      marginRight: spacing.md,
    },
    featureContent: {
      flex: 1,
    },
    featureTitle: {
      marginBottom: spacing.xs,
    },
    featureDescription: {
      lineHeight: 20,
    },
    getStartedButton: {
      marginBottom: spacing.md,
    },
    disclaimer: {
      lineHeight: 16,
    },
  })

const styles = StyleSheet.create({
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureIcon: {
    fontSize: 32,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {},
  featureDescription: {},
})
