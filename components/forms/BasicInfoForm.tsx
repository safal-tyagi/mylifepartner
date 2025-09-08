import React, { useState, useEffect } from 'react'
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
} from 'react-native'
import { ThemedText } from '@/components/ThemedText'
import { useTheme } from '@/contexts/ThemeContext'
import { BasicInfo, Profile } from '@/types/database'
import {
  EDUCATION_OPTIONS,
  OCCUPATION_OPTIONS,
  INDUSTRY_OPTIONS,
  INCOME_RANGES,
  RELIGION_OPTIONS,
  CASTE_OPTIONS,
  DIET_OPTIONS,
  MOTHER_TONGUE_OPTIONS,
  CITY_OPTIONS,
  STATE_OPTIONS,
  COUNTRY_OPTIONS,
  FAMILY_TYPE_OPTIONS,
  SMOKING_OPTIONS,
  DRINKING_OPTIONS,
} from '@/constants/ProfileConstants'

interface BasicInfoFormProps {
  basicInfo?: BasicInfo
  aboutMe?: string
  onUpdate: (updates: Partial<Profile>) => void
}

interface DropdownProps {
  label: string
  value: string
  options: readonly string[] | readonly { label: string; value: any }[]
  onSelect: (value: any) => void
  placeholder?: string
}

const Dropdown: React.FC<DropdownProps> = ({ label, value, options, onSelect, placeholder }) => {
  const { colors } = useTheme()
  const [modalVisible, setModalVisible] = useState(false)

  const displayValue = () => {
    if (!value) return placeholder || 'Select...'

    if (typeof options[0] === 'object') {
      const option = (options as { label: string; value: any }[]).find(opt => opt.value === value)
      return option?.label || value
    }
    return value
  }

  const handleSelect = (item: any) => {
    const selectedValue = typeof item === 'object' ? item.value : item
    onSelect(selectedValue)
    setModalVisible(false)
  }

  return (
    <View style={styles.formGroup}>
      <ThemedText style={styles.label} color="secondary">{label}</ThemedText>
      <TouchableOpacity style={[styles.dropdown, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={() => setModalVisible(true)}>
        <ThemedText style={[styles.dropdownText, ...(value ? [] : [styles.placeholderText])]}>
          {displayValue()}
        </ThemedText>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <ThemedText style={styles.modalTitle}>Select {label}</ThemedText>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <ThemedText style={styles.modalClose}>✕</ThemedText>
            </TouchableOpacity>
          </View>
          <FlatList
            data={options as any[]}
            keyExtractor={(item, index) => `${index}`}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.modalItem} onPress={() => handleSelect(item)}>
                <ThemedText style={styles.modalItemText}>
                  {typeof item === 'object' && item !== null && 'label' in item
                    ? item.label
                    : String(item)}
                </ThemedText>
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>
    </View>
  )
}

export function BasicInfoForm({ basicInfo, aboutMe, onUpdate }: BasicInfoFormProps) {
  const { colors } = useTheme()
  const [formData, setFormData] = useState({
    age: basicInfo?.age || 25,
    height: basicInfo?.height || 165,
    city: basicInfo?.location?.city || '',
    state: basicInfo?.location?.state || '',
    country: basicInfo?.location?.country || 'India',
    degree: basicInfo?.education?.degree || '',
    institution: basicInfo?.education?.institution || '',
    year: basicInfo?.education?.year || new Date().getFullYear(),
    jobTitle: basicInfo?.occupation?.title || '',
    company: basicInfo?.occupation?.company || '',
    industry: basicInfo?.occupation?.industry || '',
    incomeRange: basicInfo?.occupation?.income_range || '',
    fatherOccupation: basicInfo?.family?.father_occupation || '',
    motherOccupation: basicInfo?.family?.mother_occupation || '',
    siblings: basicInfo?.family?.siblings || 0,
    familyType: basicInfo?.family?.family_type || 'nuclear',
    familyValues: basicInfo?.family?.family_values || '',
    religion: basicInfo?.religion || '',
    caste: basicInfo?.caste || '',
    motherTongue: basicInfo?.mother_tongue || '',
    diet: basicInfo?.diet || 'vegetarian',
    smoking: basicInfo?.smoking || false,
    drinking: basicInfo?.drinking || false,
    aboutMe: aboutMe || '',
  })

  const heightOptions = Array.from({ length: 61 }, (_, i) => (140 + i).toString())
  const ageOptions = Array.from({ length: 33 }, (_, i) => (18 + i).toString())
  const yearOptions = Array.from({ length: 30 }, (_, i) =>
    (new Date().getFullYear() - i).toString()
  )
  const siblingsOptions = Array.from({ length: 11 }, (_, i) => i.toString())

  const handleSave = () => {
    const updatedBasicInfo: BasicInfo = {
      age: formData.age,
      height: formData.height,
      location: {
        city: formData.city,
        state: formData.state,
        country: formData.country,
      },
      education: {
        degree: formData.degree,
        institution: formData.institution,
        year: formData.year,
      },
      occupation: {
        title: formData.jobTitle,
        company: formData.company,
        industry: formData.industry,
        income_range: formData.incomeRange,
      },
      family: {
        father_occupation: formData.fatherOccupation,
        mother_occupation: formData.motherOccupation,
        siblings: formData.siblings,
        family_type: formData.familyType as 'nuclear' | 'joint',
        family_values: formData.familyValues,
      },
      religion: formData.religion,
      caste: formData.caste,
      mother_tongue: formData.motherTongue,
      diet: formData.diet as 'vegetarian' | 'non_vegetarian' | 'vegan' | 'jain',
      smoking: formData.smoking,
      drinking: formData.drinking,
    }

    onUpdate({
      basic_info: updatedBasicInfo,
      about_me: formData.aboutMe,
    })
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Personal Details */}
      <View style={[styles.section, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <ThemedText variant="subtitle" style={[styles.sectionTitle, { color: colors.primary }]}>
          Personal Details
        </ThemedText>

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Dropdown
              label="Age"
              value={formData.age.toString()}
              options={ageOptions}
              onSelect={value => setFormData({ ...formData, age: parseInt(value) })}
              placeholder="Select age"
            />
          </View>

          <View style={styles.halfWidth}>
            <Dropdown
              label="Height (cm)"
              value={formData.height.toString()}
              options={heightOptions}
              onSelect={value => setFormData({ ...formData, height: parseInt(value) })}
                placeholder="Select height"
            />
          </View>
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label} color="secondary">About Me</ThemedText>
                    <TextInput
            style={[styles.input, styles.textArea, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
            value={formData.aboutMe}
            onChangeText={text => setFormData({ ...formData, aboutMe: text })}
                placeholder="Tell us about yourself, your interests, values, and what you're looking for in a partner..."
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>
      </View>

      {/* Location */}
      <View style={[styles.section, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <ThemedText variant="subtitle" style={[styles.sectionTitle, { color: colors.primary }]}>
          Location
        </ThemedText>

        <Dropdown
          label="City"
          value={formData.city}
          options={CITY_OPTIONS}
          onSelect={value => setFormData({ ...formData, city: value })}
                placeholder="Select city"
        />

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Dropdown
              label="State"
              value={formData.state}
              options={STATE_OPTIONS}
              onSelect={value => setFormData({ ...formData, state: value })}
                placeholder="Select state"
            />
          </View>

          <View style={styles.halfWidth}>
            <Dropdown
              label="Country"
              value={formData.country}
              options={COUNTRY_OPTIONS}
              onSelect={value => setFormData({ ...formData, country: value })}
                placeholder="Select country"
            />
          </View>
        </View>
      </View>

      {/* Education */}
      <View style={[styles.section, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <ThemedText variant="subtitle" style={[styles.sectionTitle, { color: colors.primary }]}>
          Education
        </ThemedText>

        <Dropdown
          label="Degree"
          value={formData.degree}
          options={EDUCATION_OPTIONS}
          onSelect={value => setFormData({ ...formData, degree: value })}
                placeholder="Select education level"
        />

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <View style={styles.formGroup}>
              <ThemedText style={styles.label} color="secondary">Institution</ThemedText>
              <TextInput
                style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
                value={formData.institution}
                onChangeText={text => setFormData({ ...formData, institution: text })}
                placeholder="e.g., IIT Delhi, Mumbai University"
              />
            </View>
          </View>

          <View style={styles.halfWidth}>
            <Dropdown
              label="Year"
              value={formData.year.toString()}
              options={yearOptions}
              onSelect={value => setFormData({ ...formData, year: parseInt(value) })}
                placeholder="Select year"
            />
          </View>
        </View>
      </View>

      {/* Occupation */}
      <View style={[styles.section, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <ThemedText variant="subtitle" style={[styles.sectionTitle, { color: colors.primary }]}>
          Occupation
        </ThemedText>

        <Dropdown
          label="Job Title"
          value={formData.jobTitle}
          options={OCCUPATION_OPTIONS}
          onSelect={value => setFormData({ ...formData, jobTitle: value })}
                placeholder="Select occupation"
        />

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <View style={styles.formGroup}>
              <ThemedText style={styles.label} color="secondary">Company</ThemedText>
              <TextInput
                style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
                value={formData.company}
                onChangeText={text => setFormData({ ...formData, company: text })}
                placeholder="e.g., Google, TCS, Self-employed"
              />
            </View>
          </View>

          <View style={styles.halfWidth}>
            <Dropdown
              label="Industry"
              value={formData.industry}
              options={INDUSTRY_OPTIONS}
              onSelect={value => setFormData({ ...formData, industry: value })}
                placeholder="Select industry"
            />
          </View>
        </View>

        <Dropdown
          label="Income Range"
          value={formData.incomeRange}
          options={INCOME_RANGES}
          onSelect={value => setFormData({ ...formData, incomeRange: value })}
                placeholder="Select income range"
        />
      </View>

      {/* Family */}
      <View style={[styles.section, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <ThemedText variant="subtitle" style={[styles.sectionTitle, { color: colors.primary }]}>
          Family Background
        </ThemedText>

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Dropdown
              label="Father's Occupation"
              value={formData.fatherOccupation}
              options={OCCUPATION_OPTIONS}
              onSelect={value => setFormData({ ...formData, fatherOccupation: value })}
                placeholder="Father's occupation"
            />
          </View>

          <View style={styles.halfWidth}>
            <Dropdown
              label="Mother's Occupation"
              value={formData.motherOccupation}
              options={[...OCCUPATION_OPTIONS, 'Homemaker']}
              onSelect={value => setFormData({ ...formData, motherOccupation: value })}
                placeholder="Mother's occupation"
            />
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Dropdown
              label="Siblings"
              value={formData.siblings.toString()}
              options={siblingsOptions}
              onSelect={value => setFormData({ ...formData, siblings: parseInt(value) })}
                placeholder="Number of siblings"
            />
          </View>

          <View style={styles.halfWidth}>
            <Dropdown
              label="Family Type"
              value={formData.familyType}
              options={FAMILY_TYPE_OPTIONS}
              onSelect={value => setFormData({ ...formData, familyType: value })}
                placeholder="Family type"
            />
          </View>
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label} color="secondary">Family Values</ThemedText>
          <TextInput
            style={[styles.input, styles.textArea, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
            value={formData.familyValues}
            onChangeText={text => setFormData({ ...formData, familyValues: text })}
                placeholder="Describe your family's values and traditions..."
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>
      </View>

      {/* Religious & Cultural */}
      <View style={[styles.section, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <ThemedText variant="subtitle" style={[styles.sectionTitle, { color: colors.primary }]}>
          Religious & Cultural Background
        </ThemedText>

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Dropdown
              label="Religion"
              value={formData.religion}
              options={RELIGION_OPTIONS}
              onSelect={value => setFormData({ ...formData, religion: value })}
                placeholder="Select religion"
            />
          </View>

          <View style={styles.halfWidth}>
            <Dropdown
              label="Caste (Optional)"
              value={formData.caste}
              options={CASTE_OPTIONS}
              onSelect={value => setFormData({ ...formData, caste: value })}
                placeholder="Select caste"
            />
          </View>
        </View>

        <Dropdown
          label="Mother Tongue"
          value={formData.motherTongue}
          options={MOTHER_TONGUE_OPTIONS}
          onSelect={value => setFormData({ ...formData, motherTongue: value })}
                placeholder="Select mother tongue"
        />
      </View>

      {/* Lifestyle */}
      <View style={[styles.section, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <ThemedText variant="subtitle" style={[styles.sectionTitle, { color: colors.primary }]}>
          Lifestyle
        </ThemedText>

        <Dropdown
          label="Diet"
          value={formData.diet}
          options={DIET_OPTIONS}
          onSelect={value => setFormData({ ...formData, diet: value })}
                placeholder="Select diet preference"
        />

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Dropdown
              label="Smoking"
              value={formData.smoking.toString()}
              options={SMOKING_OPTIONS}
              onSelect={value => setFormData({ ...formData, smoking: value })}
                placeholder="Smoking habit"
            />
          </View>

          <View style={styles.halfWidth}>
            <Dropdown
              label="Drinking"
              value={formData.drinking.toString()}
              options={DRINKING_OPTIONS}
              onSelect={value => setFormData({ ...formData, drinking: value })}
                placeholder="Drinking habit"
            />
          </View>
        </View>
      </View>

      {/* Save Button */}
      <View style={styles.saveButtonContainer}>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <ThemedText style={styles.saveButtonText}>Save Profile</ThemedText>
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
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    borderRadius: 8,
  },
  textArea: {
    height: 80,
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
  dropdown: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: 8,
  },
  dropdownText: {
    fontSize: 16,
  },
  placeholderText: {
    opacity: 0.6,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingTop: 60,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  modalClose: {
    fontSize: 24,
    color: '#8c3f41',
  },
  modalItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalItemText: {
    fontSize: 16,
    color: '#333',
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
