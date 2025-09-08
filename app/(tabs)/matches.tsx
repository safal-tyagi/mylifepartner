import React from 'react'
import { View, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { ThemedView } from '@/components/ThemedView'
import { ThemedText } from '@/components/ThemedText'
import { useTheme } from '@/contexts/ThemeContext'

export default function MatchesScreen() {
  const { colors, spacing } = useTheme()

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View style={styles.titleSection}>
          <Ionicons name="heart-outline" size={24} color={colors.primary} />
          <ThemedText variant="title" weight="bold" style={styles.title}>
            Matches
          </ThemedText>
        </View>
      </View>
      <View style={styles.content}>
        <Ionicons name="heart-circle-outline" size={64} color={colors.textSecondary} />
        <ThemedText variant="subtitle" weight="semibold" style={styles.placeholder}>
          No Matches Yet
        </ThemedText>
        <ThemedText variant="body" color="secondary" style={styles.subtext}>
          Keep swiping to find your perfect match!
        </ThemedText>
      </View>
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  titleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 32,
  },
  placeholder: {
    fontSize: 18,
    textAlign: 'center',
  },
  subtext: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
})
