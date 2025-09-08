import React, { useState, useEffect } from 'react'
import { View, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { ThemedView } from '@/components/ThemedView'
import { ThemedText } from '@/components/ThemedText'
import { ThemedButton } from '@/components/ThemedButton'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { useProfileStore } from '@/stores/profileStore'
import { ProfileEditForm } from '@/components/ProfileEditForm'
import { Profile, BasicInfo, UserPreferences, AstroDetails } from '@/types/database'

export default function ProfileEditScreen() {
  const { user } = useAuth()
  const { colors } = useTheme()
  const { profile, saveProfile, setLoading, isLoading } = useProfileStore()
  const [activeSection, setActiveSection] = useState<'basic' | 'preferences' | 'astro'>('basic')
  const [hasChanges, setHasChanges] = useState(false)
  const [pendingUpdates, setPendingUpdates] = useState<Partial<Profile>>({})

  const handleUpdate = async (updates: Partial<Profile>) => {
    if (!user?.id) return

    console.log('ProfileEdit received updates:', updates)
    setHasChanges(true)
    setPendingUpdates(prev => ({ ...prev, ...updates }))
  }

  const handleSave = async () => {
    if (!user?.id) {
      Alert.alert('Error', 'User not authenticated')
      return
    }

    if (!hasChanges) {
      router.back()
      return
    }

    try {
      setLoading(true)
      const success = await saveProfile(user.id, pendingUpdates)

      if (success) {
        Alert.alert('Success', 'Profile updated successfully!')
        setHasChanges(false)
        setPendingUpdates({})
        router.back()
      } else {
        Alert.alert('Error', 'Failed to update profile. Please try again.')
      }
    } catch (error) {
      console.error('Error saving profile:', error)
      Alert.alert('Error', 'Failed to update profile. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    if (hasChanges) {
      Alert.alert(
        'Unsaved Changes',
        'You have unsaved changes. Are you sure you want to go back?',
        [
          { text: 'Stay', style: 'cancel' },
          { text: 'Discard Changes', style: 'destructive', onPress: () => router.back() },
        ]
      )
    } else {
      router.back()
    }
  }

  const sections = [
    { key: 'basic', title: 'Basic Info', icon: 'person-outline' },
    { key: 'preferences', title: 'Preferences', icon: 'heart-outline' },
    { key: 'astro', title: 'Astrology', icon: 'sparkles-outline' },
  ]

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ThemedView style={styles.container}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <ThemedButton
            title="Cancel"
            variant="ghost"
            onPress={handleCancel}
            style={styles.headerButton}
          />
          <ThemedText variant="title" style={styles.headerTitle}>
            Edit Profile
          </ThemedText>
          <ThemedButton
            title="Save"
            variant="ghost"
            onPress={handleSave}
            style={styles.headerButton}
            disabled={isLoading}
          />
        </View>

        {/* Section Tabs */}
        <View style={[styles.tabsContainer, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          {sections.map(section => (
            <TouchableOpacity 
              key={section.key}
              style={[
                styles.tabButton, 
                { 
                  backgroundColor: activeSection === section.key ? colors.primary : 'transparent',
                  borderColor: colors.primary,
                  borderWidth: 1,
                  borderRadius: 8,
                  alignItems: 'center',
                  justifyContent: 'center'
                }
              ]}
              onPress={() => setActiveSection(section.key as any)}
            >
              <View style={styles.tabContent}>
                <Ionicons 
                  name={section.icon as any} 
                  size={16} 
                  color={activeSection === section.key ? 'white' : colors.primary} 
                />
                <ThemedText 
                  variant="caption" 
                  style={{ 
                    color: activeSection === section.key ? 'white' : colors.primary,
                    fontSize: 12,
                    fontWeight: '500'
                  }}
                >
                  {section.title}
                </ThemedText>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Content */}
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <ProfileEditForm section={activeSection} profile={profile} onUpdate={handleUpdate} />
        </ScrollView>
      </ThemedView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerButton: {
    paddingHorizontal: 0,
    minWidth: 80,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    borderBottomWidth: 1,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  tabContent: {
    alignItems: 'center',
    gap: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
})
