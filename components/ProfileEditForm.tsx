import React from 'react'
import { View, StyleSheet, TextInput, Alert } from 'react-native'
import { ThemedView } from './ThemedView'
import { ThemedText } from './ThemedText'
import { ThemedButton } from './ThemedButton'
import { Profile, BasicInfo, UserPreferences, AstroDetails } from '@/types/database'
import { BasicInfoForm } from '@/components/forms/BasicInfoForm'
import { PreferencesForm } from '@/components/forms/PreferencesForm'
import { AstrologyForm } from '@/components/forms/AstrologyForm'

interface ProfileEditFormProps {
  section: 'basic' | 'preferences' | 'astro'
  profile: Profile | null
  onUpdate: (updates: Partial<Profile>) => void
}

export function ProfileEditForm({ section, profile, onUpdate }: ProfileEditFormProps) {
  switch (section) {
    case 'basic':
      return (
        <BasicInfoForm
          basicInfo={profile?.basic_info}
          aboutMe={profile?.about_me}
          onUpdate={onUpdate}
        />
      )
    case 'preferences':
      return <PreferencesForm preferences={profile?.preferences} onUpdate={onUpdate} />
    case 'astro':
      return <AstrologyForm astroDetails={profile?.astro_details} onUpdate={onUpdate} />
    default:
      return (
        <ThemedView style={styles.container}>
          <ThemedText>Select a section to edit</ThemedText>
        </ThemedView>
      )
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
