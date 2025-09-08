import React, { useState, useEffect } from 'react'
import { View, StyleSheet, TextInput, ScrollView, TouchableOpacity } from 'react-native'
import { ThemedView } from '../ThemedView'
import { ThemedText } from '../ThemedText'
import { useTheme } from '@/contexts/ThemeContext'
import { UserPreferences, Profile } from '@/types/database'
import {
  EDUCATION_OPTIONS,
  OCCUPATION_OPTIONS,
  INCOME_RANGES,
  DIET_OPTIONS,
  RELIGION_OPTIONS,
} from '@/constants/ProfileConstants'

interface PreferencesFormProps {
  preferences?: UserPreferences
  onUpdate: (updates: Partial<Profile>) => void
}

export function PreferencesForm({ preferences, onUpdate }: PreferencesFormProps) {
  const { colors } = useTheme()
  const [formData, setFormData] = useState({
    ageMin: preferences?.age_range?.min || 22,
    ageMax: preferences?.age_range?.max || 30,
    heightMin: preferences?.height_range?.min || 150,
    heightMax: preferences?.height_range?.max || 180,
    locationRadius: preferences?.location_radius || 50,
    educationLevel: preferences?.education_level || [],
    occupationTypes: preferences?.occupation_types || [],
    incomeRange: preferences?.income_range || [],
    dietPreference: preferences?.diet_preference || [],
    religionPreference: preferences?.religion_preference || [],
    castePreference: preferences?.caste_preference || [],
  })

  const educationOptions = EDUCATION_OPTIONS

  const occupationOptions = OCCUPATION_OPTIONS

  const incomeRanges = INCOME_RANGES

  const dietOptions = DIET_OPTIONS.map(opt => opt.label)

  const religionOptions = RELIGION_OPTIONS

  const handleMultiSelect = (
    field: keyof typeof formData,
    value: string,
    currentArray: string[]
  ) => {
    const updatedArray = currentArray.includes(value)
      ? currentArray.filter(item => item !== value)
      : [...currentArray, value]

    setFormData({ ...formData, [field]: updatedArray })
  }

  const handleSave = () => {
    const updatedPreferences: UserPreferences = {
      age_range: {
        min: formData.ageMin,
        max: formData.ageMax,
      },
      height_range: {
        min: formData.heightMin,
        max: formData.heightMax,
      },
      location_radius: formData.locationRadius,
      education_level: formData.educationLevel,
      occupation_types: formData.occupationTypes,
      income_range: formData.incomeRange,
      diet_preference: formData.dietPreference,
      religion_preference: formData.religionPreference,
      caste_preference: formData.castePreference,
    }

    onUpdate({ preferences: updatedPreferences })
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Age Preference */}
      <View style={styles.section}>
        <ThemedText variant="subtitle" style={styles.sectionTitle}>
          Age Preference
        </ThemedText>

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <ThemedText style={styles.label} color="secondary">Minimum Age</ThemedText>
            <TextInput
              style={styles.input}
              value={formData.ageMin.toString()}
              onChangeText={text => {
                const age = parseInt(text) || 18
                setFormData({ ...formData, ageMin: Math.max(18, Math.min(50, age)) })
              }}
              keyboardType="numeric"
              placeholderTextColor={colors.textSecondary}
            placeholder="22"
            />
          </View>

          <View style={styles.halfWidth}>
            <ThemedText style={styles.label} color="secondary">Maximum Age</ThemedText>
            <TextInput
              style={styles.input}
              value={formData.ageMax.toString()}
              onChangeText={text => {
                const age = parseInt(text) || 30
                setFormData({ ...formData, ageMax: Math.max(18, Math.min(50, age)) })
              }}
              keyboardType="numeric"
              placeholderTextColor={colors.textSecondary}
            placeholder="30"
            />
          </View>
        </View>
      </View>

      {/* Height Preference */}
      <View style={styles.section}>
        <ThemedText variant="subtitle" style={styles.sectionTitle}>
          Height Preference (cm)
        </ThemedText>

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <ThemedText style={styles.label} color="secondary">Minimum Height</ThemedText>
            <TextInput
              style={styles.input}
              value={formData.heightMin.toString()}
              onChangeText={text => {
                const height = parseInt(text) || 150
                setFormData({ ...formData, heightMin: Math.max(140, Math.min(200, height)) })
              }}
              keyboardType="numeric"
              placeholderTextColor={colors.textSecondary}
            placeholder="150"
            />
          </View>

          <View style={styles.halfWidth}>
            <ThemedText style={styles.label} color="secondary">Maximum Height</ThemedText>
            <TextInput
              style={styles.input}
              value={formData.heightMax.toString()}
              onChangeText={text => {
                const height = parseInt(text) || 180
                setFormData({ ...formData, heightMax: Math.max(140, Math.min(200, height)) })
              }}
              keyboardType="numeric"
              placeholderTextColor={colors.textSecondary}
            placeholder="180"
            />
          </View>
        </View>
      </View>

      {/* Location Radius */}
      <View style={styles.section}>
        <ThemedText variant="subtitle" style={styles.sectionTitle}>
          Location Preference
        </ThemedText>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label} color="secondary">
            Distance Radius: {formData.locationRadius} km
          </ThemedText>
          <View style={styles.sliderContainer}>
            <TouchableOpacity
              style={styles.sliderButton}
              onPress={() =>
                setFormData({
                  ...formData,
                  locationRadius: Math.max(10, formData.locationRadius - 10),
                })
              }
            >
              <ThemedText style={styles.sliderButtonText}>-</ThemedText>
            </TouchableOpacity>

            <View style={styles.sliderValue}>
              <ThemedText style={styles.sliderValueText}>{formData.locationRadius} km</ThemedText>
            </View>

            <TouchableOpacity
              style={styles.sliderButton}
              onPress={() =>
                setFormData({
                  ...formData,
                  locationRadius: Math.min(500, formData.locationRadius + 10),
                })
              }
            >
              <ThemedText style={styles.sliderButtonText}>+</ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Education Preference */}
      <View style={styles.section}>
        <ThemedText variant="subtitle" style={styles.sectionTitle}>
          Education Preference
        </ThemedText>

        <View style={styles.optionsContainer}>
          {educationOptions.map(education => (
            <TouchableOpacity
              key={education}
              style={[
                styles.optionButton,
                formData.educationLevel.includes(education) && styles.selectedOption,
              ]}
              onPress={() =>
                handleMultiSelect('educationLevel', education, formData.educationLevel)
              }
            >
              <ThemedText
                style={[
                  styles.optionText,
                  ...(formData.educationLevel.includes(education)
                    ? [styles.selectedOptionText]
                    : []),
                ]}
              >
                {education}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Occupation Preference */}
      <View style={styles.section}>
        <ThemedText variant="subtitle" style={styles.sectionTitle}>
          Occupation Preference
        </ThemedText>

        <View style={styles.optionsContainer}>
          {occupationOptions.map(occupation => (
            <TouchableOpacity
              key={occupation}
              style={[
                styles.optionButton,
                formData.occupationTypes.includes(occupation) && styles.selectedOption,
              ]}
              onPress={() =>
                handleMultiSelect('occupationTypes', occupation, formData.occupationTypes)
              }
            >
              <ThemedText
                style={[
                  styles.optionText,
                  ...(formData.occupationTypes.includes(occupation)
                    ? [styles.selectedOptionText]
                    : []),
                ]}
              >
                {occupation}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Income Preference */}
      <View style={styles.section}>
        <ThemedText variant="subtitle" style={styles.sectionTitle}>
          Income Preference
        </ThemedText>

        <View style={styles.optionsContainer}>
          {incomeRanges.map(income => (
            <TouchableOpacity
              key={income}
              style={[
                styles.optionButton,
                formData.incomeRange.includes(income) && styles.selectedOption,
              ]}
              onPress={() => handleMultiSelect('incomeRange', income, formData.incomeRange)}
            >
              <ThemedText
                style={[
                  styles.optionText,
                  ...(formData.incomeRange.includes(income) ? [styles.selectedOptionText] : []),
                ]}
              >
                {income}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Diet Preference */}
      <View style={styles.section}>
        <ThemedText variant="subtitle" style={styles.sectionTitle}>
          Diet Preference
        </ThemedText>

        <View style={styles.optionsContainer}>
          {dietOptions.map(diet => (
            <TouchableOpacity
              key={diet}
              style={[
                styles.optionButton,
                formData.dietPreference.includes(diet) && styles.selectedOption,
              ]}
              onPress={() => handleMultiSelect('dietPreference', diet, formData.dietPreference)}
            >
              <ThemedText
                style={[
                  styles.optionText,
                  ...(formData.dietPreference.includes(diet) ? [styles.selectedOptionText] : []),
                ]}
              >
                {diet}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Religion Preference */}
      <View style={styles.section}>
        <ThemedText variant="subtitle" style={styles.sectionTitle}>
          Religion Preference
        </ThemedText>

        <View style={styles.optionsContainer}>
          {religionOptions.map(religion => (
            <TouchableOpacity
              key={religion}
              style={[
                styles.optionButton,
                formData.religionPreference.includes(religion) && styles.selectedOption,
              ]}
              onPress={() =>
                handleMultiSelect('religionPreference', religion, formData.religionPreference)
              }
            >
              <ThemedText
                style={[
                  styles.optionText,
                  ...(formData.religionPreference.includes(religion)
                    ? [styles.selectedOptionText]
                    : []),
                ]}
              >
                {religion}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Caste Preference */}
      <View style={styles.section}>
        <ThemedText variant="subtitle" style={styles.sectionTitle}>
          Caste Preference (Optional)
        </ThemedText>

        <ThemedText style={styles.description}>
          You can specify caste preferences if important to you. Leave blank for no preference.
        </ThemedText>

        <TextInput
          style={[styles.input, styles.textArea]}
          value={formData.castePreference.join(', ')}
          onChangeText={text => {
            const castes = text
              .split(',')
              .map(c => c.trim())
              .filter(c => c.length > 0)
            setFormData({ ...formData, castePreference: castes })
          }}
          placeholderTextColor={colors.textSecondary}
            placeholder="Enter preferred castes separated by commas (optional)"
          multiline
          numberOfLines={2}
          textAlignVertical="top"
        />
      </View>

      {/* Save Button */}
      <View style={styles.saveButtonContainer}>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <ThemedText style={styles.saveButtonText}>Save Preferences</ThemedText>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#8c3f41',
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    color: '#333',
  },
  description: {
    fontSize: 12,
    color: '#666',
    marginBottom: 12,
    lineHeight: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  textArea: {
    height: 60,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  halfWidth: {
    flex: 1,
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  sliderButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#8c3f41',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  sliderValue: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  sliderValueText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  selectedOption: {
    backgroundColor: '#8c3f41',
    borderColor: '#8c3f41',
  },
  optionText: {
    fontSize: 14,
    color: '#333',
  },
  selectedOptionText: {
    color: '#fff',
    fontWeight: '500',
  },
  saveButtonContainer: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    paddingTop: 16,
  },
  saveButton: {
    backgroundColor: '#8c3f41',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
})
