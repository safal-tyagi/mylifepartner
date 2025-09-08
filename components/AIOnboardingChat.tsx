import React, { useState, useEffect, useRef } from 'react'
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native'
import { ThemedView } from './ThemedView'
import { ThemedText } from './ThemedText'
import { ThemedButton } from './ThemedButton'
import { useTheme } from '@/contexts/ThemeContext'
import OpenAIService from '@/services/openai'

const { height: screenHeight } = Dimensions.get('window')

interface Message {
  id: string
  text: string
  isAI: boolean
  timestamp: Date
  suggestions?: string[]
}

interface UserPreferences {
  ageRange: { min: number; max: number }
  location: string
  education: string[]
  religion: string
  diet: string
  smoking: string
  drinking: string
  interests: string[]
  familyValues: string[]
  careerImportance: string
  relationshipGoals: string
}

interface AIOnboardingChatProps {
  onComplete: (preferences: UserPreferences) => void
  onBack: () => void
}

export default function AIOnboardingChat({ onComplete, onBack }: AIOnboardingChatProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputText, setInputText] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [currentTopic, setCurrentTopic] = useState<keyof UserPreferences | 'intro'>('intro')
  const [preferences, setPreferences] = useState<Partial<UserPreferences>>({})
  const [conversationProgress, setConversationProgress] = useState(0)
  const { colors } = useTheme()
  const scrollViewRef = useRef<ScrollView>(null)

  // Topics to cover in conversation
  const conversationFlow: (keyof UserPreferences | 'intro' | 'complete')[] = [
    'intro',
    'ageRange',
    'location',
    'education',
    'religion',
    'diet',
    'interests',
    'familyValues',
    'relationshipGoals',
    'complete',
  ]

  useEffect(() => {
    // Start the conversation
    addAIMessage(
      "Hi! I'm Arya, your AI relationship consultant. 👋\n\nI'm here to understand what you're looking for in a life partner. Think of this as a friendly conversation where I'll ask you about your values, preferences, and what matters most to you.\n\nShall we begin?",
      ["Let's start!", 'Tell me more about this process']
    )
  }, [])

  const addMessage = (text: string, isAI: boolean, suggestions?: string[]) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      isAI,
      timestamp: new Date(),
      suggestions,
    }

    setMessages(prev => [...prev, newMessage])

    // Auto-scroll to bottom
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true })
    }, 100)
  }

  const addAIMessage = (text: string, suggestions?: string[]) => {
    addMessage(text, true, suggestions)
  }

  const addUserMessage = (text: string) => {
    addMessage(text, false)
  }

  const getAIResponse = async (userInput: string, topic: string) => {
    try {
      setIsLoading(true)

      // Create context for the AI based on current topic and conversation history
      const context = {
        currentTopic: topic,
        previousResponses: preferences,
        conversationHistory: messages.slice(-6), // Last 6 messages for context
        userInput,
      }

      const response = await OpenAIService.generateOnboardingResponse(context)

      // Update preferences based on extracted information
      if (response.extractedInfo) {
        setPreferences(prev => ({ ...prev, ...response.extractedInfo }))
      }

      // Move to next topic if current one is complete
      if (response.topicComplete) {
        const currentIndex = conversationFlow.indexOf(currentTopic as any)
        const nextTopic = conversationFlow[currentIndex + 1]

        if (nextTopic === 'complete') {
          handleOnboardingComplete()
        } else {
          setCurrentTopic(nextTopic)
          setConversationProgress(((currentIndex + 1) / (conversationFlow.length - 2)) * 100)
        }
      }

      addAIMessage(response.message, response.suggestions)
    } catch (error: any) {
      console.error('AI Response Error:', error)
      addAIMessage("I'm having trouble processing that. Could you please rephrase your response?", [
        'Try again',
        'Skip this question',
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return

    const userInput = inputText.trim()
    addUserMessage(userInput)
    setInputText('')

    await getAIResponse(userInput, currentTopic as string)
  }

  const handleSuggestionPress = async (suggestion: string) => {
    if (isLoading) return

    addUserMessage(suggestion)

    if (suggestion === 'Skip this question') {
      moveToNextTopic()
    } else {
      await getAIResponse(suggestion, currentTopic as string)
    }
  }

  const moveToNextTopic = () => {
    const currentIndex = conversationFlow.indexOf(currentTopic as any)
    const nextTopic = conversationFlow[currentIndex + 1]

    if (nextTopic === 'complete') {
      handleOnboardingComplete()
    } else {
      setCurrentTopic(nextTopic)
      setConversationProgress(((currentIndex + 1) / (conversationFlow.length - 2)) * 100)

      // Add transition message
      addAIMessage("No worries! Let's move on to the next topic. ✨", [])
    }
  }

  const handleOnboardingComplete = () => {
    // Fill in any missing preferences with defaults
    const completePreferences: UserPreferences = {
      ageRange: preferences.ageRange || { min: 23, max: 32 },
      location: preferences.location || '',
      education: preferences.education || [],
      religion: preferences.religion || '',
      diet: preferences.diet || '',
      smoking: preferences.smoking || 'no',
      drinking: preferences.drinking || 'socially',
      interests: preferences.interests || [],
      familyValues: preferences.familyValues || [],
      careerImportance: preferences.careerImportance || 'important',
      relationshipGoals: preferences.relationshipGoals || 'marriage',
    }

    addAIMessage(
      "Perfect! I have a great understanding of what you're looking for. 🎉\n\nI'll now help you find compatible matches based on our conversation. Your preferences have been saved, and you can always update them later.\n\nReady to discover your potential life partner?",
      ["Let's find my matches!", 'Review my preferences first']
    )

    setTimeout(() => {
      onComplete(completePreferences)
    }, 2000)
  }

  const renderMessage = (message: Message) => (
    <View
      key={message.id}
      style={[
        styles.messageContainer,
        message.isAI ? styles.aiMessageContainer : styles.userMessageContainer,
      ]}
    >
      {message.isAI && (
        <View style={[styles.aiAvatar, { backgroundColor: colors.primary }]}>
          <ThemedText style={styles.avatarText}>🤖</ThemedText>
        </View>
      )}

      <View
        style={[
          styles.messageBubble,
          message.isAI
            ? [styles.aiMessageBubble, { backgroundColor: colors.surface }]
            : [styles.userMessageBubble, { backgroundColor: colors.primary }],
        ]}
      >
        <ThemedText style={styles.messageText} color={message.isAI ? undefined : 'inverse'}>
          {message.text}
        </ThemedText>
      </View>

      {message.suggestions && message.suggestions.length > 0 && (
        <View style={styles.suggestionsContainer}>
          {message.suggestions.map((suggestion, index) => (
            <ThemedButton
              key={index}
              title={suggestion}
              variant="outline"
              onPress={() => handleSuggestionPress(suggestion)}
              style={styles.suggestionButton}
            />
          ))}
        </View>
      )}
    </View>
  )

  return (
    <ThemedView style={styles.container}>
      {/* Header with progress */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View style={styles.headerTop}>
          <ThemedButton title="← Back" variant="ghost" onPress={onBack} style={styles.backButton} />
          <ThemedText variant="subtitle" weight="semibold">
            Getting to Know You
          </ThemedText>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.progressContainer}>
          <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: colors.primary,
                  width: `${conversationProgress}%`,
                },
              ]}
            />
          </View>
          <ThemedText variant="caption" color="secondary">
            {Math.round(conversationProgress)}% Complete
          </ThemedText>
        </View>
      </View>

      {/* Chat Messages */}
      <KeyboardAvoidingView
        style={styles.chatContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {messages.map(renderMessage)}

          {isLoading && (
            <View style={[styles.messageContainer, styles.aiMessageContainer]}>
              <View style={[styles.aiAvatar, { backgroundColor: colors.primary }]}>
                <ThemedText style={styles.avatarText}>🤖</ThemedText>
              </View>
              <View style={[styles.loadingBubble, { backgroundColor: colors.surface }]}>
                <ThemedText variant="caption" color="secondary">
                  Arya is typing...
                </ThemedText>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input Area */}
        <View style={[styles.inputContainer, { backgroundColor: colors.surface }]}>
          <TextInput
            style={[
              styles.textInput,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Type your response..."
            placeholderTextColor={colors.textSecondary}
            multiline
            maxLength={500}
            onSubmitEditing={handleSendMessage}
            blurOnSubmit={false}
          />
          <ThemedButton
            title="Send"
            onPress={handleSendMessage}
            disabled={!inputText.trim() || isLoading}
            style={styles.sendButton}
          />
        </View>
      </KeyboardAvoidingView>
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backButton: {
    paddingHorizontal: 0,
  },
  placeholder: {
    width: 60,
  },
  progressContainer: {
    gap: 8,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  chatContainer: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 20,
    paddingBottom: 100,
  },
  messageContainer: {
    marginBottom: 16,
  },
  aiMessageContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  userMessageContainer: {
    alignItems: 'flex-end',
  },
  aiAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 16,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
  },
  aiMessageBubble: {
    borderBottomLeftRadius: 4,
  },
  userMessageBubble: {
    borderBottomRightRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  loadingBubble: {
    padding: 12,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
  },
  suggestionsContainer: {
    marginTop: 8,
    marginLeft: 44,
    gap: 8,
  },
  suggestionButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    alignItems: 'flex-end',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    maxHeight: 100,
  },
  sendButton: {
    paddingHorizontal: 20,
    borderRadius: 20,
  },
})
