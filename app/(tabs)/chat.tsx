import React from 'react'
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { ThemedView } from '@/components/ThemedView'
import { ThemedText } from '@/components/ThemedText'
import { ThemedButton } from '@/components/ThemedButton'
import { useTheme } from '@/contexts/ThemeContext'

export default function ChatScreen() {
  const { colors, spacing, shadows } = useTheme()

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} stickyHeaderIndices={[0]}>
        <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <View style={styles.titleSection}>
            <Ionicons name="chatbubbles-outline" size={24} color={colors.primary} />
            <ThemedText variant="title" weight="bold" style={styles.title}>
              Messages
            </ThemedText>
          </View>
          <TouchableOpacity style={[styles.searchButton, { backgroundColor: colors.surfaceVariant }]}>
            <Ionicons name="search-outline" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={styles.placeholder}>
            <Ionicons name="chatbubble-outline" size={48} color={colors.textSecondary} />
            <ThemedText variant="subtitle" weight="semibold" style={styles.placeholderTitle}>
              No Conversations Yet
            </ThemedText>
            <ThemedText variant="body" color="secondary" style={styles.placeholderText}>
              Start conversations with your matches to get to know each other better.
            </ThemedText>

            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: colors.primary, ...shadows.medium }]}
              onPress={() => {
                // TODO: Navigate to discover screen
                console.log('Navigate to discover')
              }}
            >
              <Ionicons name="search" size={16} color="white" />
              <ThemedText variant="caption" color="inverse" weight="semibold" style={styles.buttonText}>
                Find Matches
              </ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  searchButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  placeholder: {
    alignItems: 'center',
    paddingVertical: 80,
    gap: 16,
  },
  placeholderTitle: {
    fontSize: 18,
    textAlign: 'center',
  },
  placeholderText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 240,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
    marginTop: 8,
  },
  buttonText: {
    fontSize: 14,
  },
})
