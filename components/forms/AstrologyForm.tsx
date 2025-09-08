import React, { useState, useEffect } from 'react'
import { View, StyleSheet, TextInput, ScrollView, TouchableOpacity, Alert } from 'react-native'
import { ThemedView } from '../ThemedView'
import { ThemedText } from '../ThemedText'
import { useTheme } from '@/contexts/ThemeContext'
import { AstroDetails, Profile } from '@/types/database'

interface AstrologyFormProps {
  astroDetails?: AstroDetails
  onUpdate: (updates: Partial<Profile>) => void
}

export function AstrologyForm({ astroDetails, onUpdate }: AstrologyFormProps) {
  const { colors } = useTheme()
  const [formData, setFormData] = useState({
    birthDate: astroDetails?.birth_date || '',
    birthTime: astroDetails?.birth_time || '',
    birthPlace: astroDetails?.birth_place || '',
    rashi: astroDetails?.rashi || '',
    nakshatra: astroDetails?.nakshatra || '',
    manglikStatus: astroDetails?.manglik_status || false,
    gothra: astroDetails?.gothra || '',
  })

  const rashiOptions = [
    'Aries (Mesh)',
    'Taurus (Vrishabh)',
    'Gemini (Mithun)',
    'Cancer (Kark)',
    'Leo (Simha)',
    'Virgo (Kanya)',
    'Libra (Tula)',
    'Scorpio (Vrishchik)',
    'Sagittarius (Dhanu)',
    'Capricorn (Makar)',
    'Aquarius (Kumbh)',
    'Pisces (Meen)',
  ]

  const nakshatraOptions = [
    'Ashwini',
    'Bharani',
    'Krittika',
    'Rohini',
    'Mrigashirsha',
    'Ardra',
    'Punarvasu',
    'Pushya',
    'Ashlesha',
    'Magha',
    'Purva Phalguni',
    'Uttara Phalguni',
    'Hasta',
    'Chitra',
    'Swati',
    'Vishakha',
    'Anuradha',
    'Jyeshtha',
    'Mula',
    'Purva Ashadha',
    'Uttara Ashadha',
    'Shravana',
    'Dhanishta',
    'Shatabhisha',
    'Purva Bhadrapada',
    'Uttara Bhadrapada',
    'Revati',
  ]

  const handleSave = () => {
    const updatedAstroDetails: AstroDetails = {
      birth_date: formData.birthDate,
      birth_time: formData.birthTime,
      birth_place: formData.birthPlace,
      rashi: formData.rashi,
      nakshatra: formData.nakshatra,
      manglik_status: formData.manglikStatus,
      gothra: formData.gothra,
    }

    onUpdate({ astro_details: updatedAstroDetails })
  }

  // Auto-save when form data changes
  useEffect(() => {
    const timer = setTimeout(() => {
      handleSave()
    }, 1000)

    return () => clearTimeout(timer)
  }, [formData])

  const validateDate = (date: string) => {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/
    return dateRegex.test(date)
  }

  const validateTime = (time: string) => {
    const timeRegex = /^\d{2}:\d{2}$/
    return timeRegex.test(time)
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Introduction */}
      <View style={styles.section}>
        <ThemedText variant="subtitle" style={styles.sectionTitle}>
          Astrological Information ✨
        </ThemedText>
        <ThemedText style={styles.description}>
          Astrological details help us find compatibility based on traditional Vedic astrology. All
          fields are optional, but providing accurate birth details enables better Guna Milan
          matching.
        </ThemedText>
      </View>

      {/* Birth Details */}
      <View style={styles.section}>
        <ThemedText variant="subtitle" style={styles.sectionTitle}>
          Birth Details
        </ThemedText>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label} color="secondary">Birth Date</ThemedText>
          <TextInput
            style={styles.input}
            value={formData.birthDate}
            onChangeText={text => setFormData({ ...formData, birthDate: text })}
            placeholderTextColor={colors.textSecondary}
            placeholder="YYYY-MM-DD (e.g., 1995-06-15)"
            keyboardType="numeric"
          />
          {formData.birthDate && !validateDate(formData.birthDate) && (
            <ThemedText style={styles.errorText}>Please enter date in YYYY-MM-DD format</ThemedText>
          )}
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label} color="secondary">Birth Time</ThemedText>
          <TextInput
            style={styles.input}
            value={formData.birthTime}
            onChangeText={text => setFormData({ ...formData, birthTime: text })}
            placeholderTextColor={colors.textSecondary}
            placeholder="HH:MM (e.g., 14:30 for 2:30 PM)"
            keyboardType="numeric"
          />
          {formData.birthTime && !validateTime(formData.birthTime) && (
            <ThemedText style={styles.errorText}>
              Please enter time in HH:MM format (24-hour)
            </ThemedText>
          )}
          <ThemedText style={styles.helpText}>
            Exact birth time is important for accurate calculations
          </ThemedText>
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label} color="secondary">Birth Place</ThemedText>
          <TextInput
            style={styles.input}
            value={formData.birthPlace}
            onChangeText={text => setFormData({ ...formData, birthPlace: text })}
            placeholderTextColor={colors.textSecondary}
            placeholder="City, State, Country (e.g., Mumbai, Maharashtra, India)"
          />
          <ThemedText style={styles.helpText}>
            Enter the exact place of birth for precise calculations
          </ThemedText>
        </View>
      </View>

      {/* Astrological Details */}
      <View style={styles.section}>
        <ThemedText variant="subtitle" style={styles.sectionTitle}>
          Astrological Details
        </ThemedText>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label} color="secondary">Rashi (Moon Sign)</ThemedText>
          <View style={styles.optionsContainer}>
            {rashiOptions.map(rashi => (
              <TouchableOpacity
                key={rashi}
                style={[styles.optionButton, formData.rashi === rashi && styles.selectedOption]}
                onPress={() => setFormData({ ...formData, rashi })}
              >
                <ThemedText
                  style={[
                    styles.optionText,
                    ...(formData.rashi === rashi ? [styles.selectedOptionText] : []),
                  ]}
                >
                  {rashi}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label} color="secondary">Nakshatra (Birth Star)</ThemedText>
          <View style={styles.optionsContainer}>
            {nakshatraOptions.map(nakshatra => (
              <TouchableOpacity
                key={nakshatra}
                style={[
                  styles.optionButton,
                  formData.nakshatra === nakshatra && styles.selectedOption,
                ]}
                onPress={() => setFormData({ ...formData, nakshatra })}
              >
                <ThemedText
                  style={[
                    styles.optionText,
                    ...(formData.nakshatra === nakshatra ? [styles.selectedOptionText] : []),
                  ]}
                >
                  {nakshatra}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label} color="secondary">Manglik Status</ThemedText>
          <View style={styles.manglikContainer}>
            <TouchableOpacity
              style={[
                styles.manglikOption,
                !formData.manglikStatus && styles.selectedManglikOption,
              ]}
              onPress={() => setFormData({ ...formData, manglikStatus: false })}
            >
              <ThemedText
                style={[
                  styles.manglikText,
                  ...(!formData.manglikStatus ? [styles.selectedManglikText] : []),
                ]}
              >
                Non-Manglik
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.manglikOption, formData.manglikStatus && styles.selectedManglikOption]}
              onPress={() => setFormData({ ...formData, manglikStatus: true })}
            >
              <ThemedText
                style={[
                  styles.manglikText,
                  ...(formData.manglikStatus ? [styles.selectedManglikText] : []),
                ]}
              >
                Manglik
              </ThemedText>
            </TouchableOpacity>
          </View>
          <ThemedText style={styles.helpText}>
            Manglik status affects compatibility in traditional Hindu astrology
          </ThemedText>
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label} color="secondary">Gothra (Optional)</ThemedText>
          <TextInput
            style={styles.input}
            value={formData.gothra}
            onChangeText={text => setFormData({ ...formData, gothra: text })}
            placeholderTextColor={colors.textSecondary}
            placeholder="Enter your gothra"
          />
          <ThemedText style={styles.helpText}>
            Gothra is important for traditional Hindu marriages
          </ThemedText>
        </View>
      </View>

      {/* Privacy Note */}
      <View style={styles.section}>
        <View style={styles.privacyNote}>
          <ThemedText style={styles.privacyTitle}>🔒 Privacy & Usage</ThemedText>
          <ThemedText style={styles.privacyText}>
            • Astrological information is used only for compatibility matching
          </ThemedText>
          <ThemedText style={styles.privacyText}>
            • This data is visible only to potential matches after mutual interest
          </ThemedText>
          <ThemedText style={styles.privacyText}>
            • You can choose to hide astrological details from your profile
          </ThemedText>
          <ThemedText style={styles.privacyText}>
            • All calculations are based on traditional Vedic astrology principles
          </ThemedText>
        </View>
      </View>

      {/* Auto-calculate Option */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.calculateButton}
          onPress={() => {
            if (!formData.birthDate || !formData.birthTime || !formData.birthPlace) {
              Alert.alert(
                'Missing Information',
                'Please enter complete birth details (date, time, and place) to auto-calculate astrological information.'
              )
              return
            }

            Alert.alert(
              'Auto-Calculate',
              'This feature will be available soon! Our astrology experts are working on accurate calculations based on your birth details.'
            )
          }}
        >
          <ThemedText style={styles.calculateButtonText}>
            🔮 Auto-Calculate from Birth Details
          </ThemedText>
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
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 8,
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
  helpText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    lineHeight: 16,
  },
  errorText: {
    fontSize: 12,
    color: '#f44336',
    marginTop: 4,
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
  manglikContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  manglikOption: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  selectedManglikOption: {
    backgroundColor: '#8c3f41',
    borderColor: '#8c3f41',
  },
  manglikText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  selectedManglikText: {
    color: '#fff',
  },
  privacyNote: {
    backgroundColor: 'rgba(188, 85, 88, 0.1)',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#8c3f41',
  },
  privacyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8c3f41',
    marginBottom: 8,
  },
  privacyText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
    marginBottom: 4,
  },
  calculateButton: {
    backgroundColor: '#8c3f41',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  calculateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
})
