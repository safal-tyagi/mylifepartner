import { CONFIG } from '@/constants/Config'

// OpenAI API types
interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string
    }
  }>
}

interface EmbeddingResponse {
  data: Array<{
    embedding: number[]
  }>
}

interface ModerationResponse {
  results: Array<{
    flagged: boolean
    categories: Record<string, boolean>
    category_scores: Record<string, number>
  }>
}

class OpenAIService {
  private apiKey: string
  private baseUrl = 'https://api.openai.com/v1'

  constructor() {
    this.apiKey = CONFIG.OPENAI_API_KEY
    if (!this.apiKey) {
      console.warn('OpenAI API key not configured')
    }
  }

  private async makeRequest(endpoint: string, body: any) {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`)
    }

    return response.json()
  }

  // Generate conversational onboarding response
  async generateOnboardingResponse(context: {
    currentTopic: string
    previousResponses: any
    conversationHistory: any[]
    userInput: string
  }): Promise<{
    message: string
    suggestions?: string[]
    extractedInfo?: any
    topicComplete: boolean
  }> {
    const messages: OpenAIMessage[] = [
      {
        role: 'system',
        content: `You are Arya, a warm and empathetic AI relationship consultant for MyLifePartner.ai. 
        You're having a conversation to understand the user's preferences for finding their life partner.
        
        Current topic: ${context.currentTopic}
        Previous responses collected: ${JSON.stringify(context.previousResponses)}
        
        Guidelines:
        - Be conversational, warm, and encouraging
        - Ask follow-up questions naturally
        - Extract key information from user responses
        - Provide 2-3 quick response suggestions when appropriate
        - Keep cultural sensitivity in mind for Indian matrimonial context
        - Mark topic as complete when you have enough information
        
        Response format should be JSON:
        {
          "message": "Your conversational response",
          "suggestions": ["Quick reply 1", "Quick reply 2"],
          "extractedInfo": { "field": "value" },
          "topicComplete": true/false
        }`,
      },
      {
        role: 'user',
        content: `User said: "${context.userInput}". Please respond appropriately for the ${context.currentTopic} topic.`,
      },
    ]

    const response: OpenAIResponse = await this.makeRequest('/chat/completions', {
      model: 'gpt-4o-mini',
      messages,
      max_tokens: 400,
      temperature: 0.7,
    })

    try {
      const content = response.choices[0]?.message.content || ''
      return JSON.parse(content)
    } catch (error) {
      // Fallback if JSON parsing fails
      return {
        message: response.choices[0]?.message.content || "I'd love to hear more about that!",
        suggestions: ['Tell me more', 'That sounds great', 'What else?'],
        topicComplete: false,
      }
    }
  }
  async generateOnboardingQuestions(previousResponses: string[] = []): Promise<string> {
    const messages: OpenAIMessage[] = [
      {
        role: 'system',
        content: `You are an AI matchmaker for MyLifePartner.ai, an Indian matrimonial platform. 
        Your goal is to ask thoughtful, culturally sensitive questions to understand the user's personality, values, and partner preferences.
        
        Ask ONE question at a time that feels natural and conversational. Focus on:
        - Life goals and career aspirations
        - Family values and traditions
        - Lifestyle preferences
        - Relationship expectations
        - Cultural and religious views
        
        Keep questions warm, respectful, and engaging. Avoid overly personal questions early on.
        Make it feel like a caring friend helping them find their life partner.`,
      },
    ]

    if (previousResponses.length === 0) {
      messages.push({
        role: 'user',
        content: 'Start the onboarding conversation for a new user.',
      })
    } else {
      messages.push({
        role: 'user',
        content: `Based on these previous responses: ${previousResponses.join(
          '. '
        )}, what should I ask next?`,
      })
    }

    const response: OpenAIResponse = await this.makeRequest('/chat/completions', {
      model: 'gpt-4o-mini',
      messages,
      max_tokens: 200,
      temperature: 0.7,
    })

    return response.choices[0]?.message.content || ''
  }

  // Generate personality embeddings from user responses
  async generatePersonalityEmbedding(responses: string[]): Promise<number[]> {
    const text = responses.join(' ')

    const response: EmbeddingResponse = await this.makeRequest('/embeddings', {
      model: 'text-embedding-3-large',
      input: text,
      dimensions: 1536,
    })

    return response.data[0]?.embedding || []
  }

  // Generate match explanation using AI
  async generateMatchExplanation(
    userProfile: any,
    matchProfile: any,
    compatibilityScore: number
  ): Promise<{
    summary: string
    commonalities: string[]
    differences: string[]
    conversationStarters: string[]
    potentialChallenges: string[]
  }> {
    const messages: OpenAIMessage[] = [
      {
        role: 'system',
        content: `You are an AI matchmaker analyzing compatibility between two Indian matrimonial profiles.
        Provide a thoughtful analysis that considers cultural values, lifestyle compatibility, and relationship potential.
        
        Return a JSON response with:
        - summary: 2-3 sentence overview of compatibility
        - commonalities: Array of 3-4 shared interests/values
        - differences: Array of 2-3 key differences that could be growth areas
        - conversationStarters: Array of 3-4 personalized ice-breaker questions
        - potentialChallenges: Array of 2-3 areas that might need discussion
        
        Be positive but realistic. Focus on genuine compatibility factors.`,
      },
      {
        role: 'user',
        content: `Analyze compatibility between these profiles:
        
        User 1: ${JSON.stringify(userProfile)}
        User 2: ${JSON.stringify(matchProfile)}
        Compatibility Score: ${compatibilityScore}/100
        
        Provide analysis in JSON format.`,
      },
    ]

    const response: OpenAIResponse = await this.makeRequest('/chat/completions', {
      model: 'gpt-4o-mini',
      messages,
      max_tokens: 500,
      temperature: 0.3,
    })

    try {
      return JSON.parse(response.choices[0]?.message.content || '{}')
    } catch (error) {
      console.error('Failed to parse AI response:', error)
      return {
        summary: 'Compatible profiles with good potential for connection.',
        commonalities: ['Shared values', 'Similar backgrounds'],
        differences: ['Different perspectives'],
        conversationStarters: ['What inspired your career choice?'],
        potentialChallenges: ['Communication styles'],
      }
    }
  }

  // Generate personalized conversation starters
  async generateConversationStarters(senderProfile: any, receiverProfile: any): Promise<string[]> {
    const messages: OpenAIMessage[] = [
      {
        role: 'system',
        content: `Generate 3-4 personalized conversation starters for an Indian matrimonial chat.
        The messages should be warm, respectful, and reference shared interests or values.
        Keep them culturally appropriate and engaging.
        Return as a JSON array of strings.`,
      },
      {
        role: 'user',
        content: `Create conversation starters for:
        Sender: ${JSON.stringify(senderProfile)}
        Receiver: ${JSON.stringify(receiverProfile)}`,
      },
    ]

    const response: OpenAIResponse = await this.makeRequest('/chat/completions', {
      model: 'gpt-4o-mini',
      messages,
      max_tokens: 300,
      temperature: 0.7,
    })

    try {
      return JSON.parse(response.choices[0]?.message.content || '[]')
    } catch (error) {
      console.error('Failed to parse AI response:', error)
      return [
        'Hi! I noticed we have similar values. Would love to know more about your perspective on family traditions.',
        'Your profile caught my attention. What inspires you most about your career?',
        'Hello! I see we share some common interests. How important is maintaining cultural traditions to you?',
      ]
    }
  }

  // Content moderation for messages
  async moderateContent(text: string): Promise<{
    flagged: boolean
    categories: string[]
    severity: 'low' | 'medium' | 'high'
  }> {
    const response: ModerationResponse = await this.makeRequest('/moderations', {
      input: text,
    })

    const result = response.results[0]
    const flaggedCategories = Object.entries(result.categories)
      .filter(([_, flagged]) => flagged)
      .map(([category]) => category)

    const maxScore = Math.max(...Object.values(result.category_scores))
    const severity = maxScore > 0.8 ? 'high' : maxScore > 0.4 ? 'medium' : 'low'

    return {
      flagged: result.flagged,
      categories: flaggedCategories,
      severity,
    }
  }

  // Generate AI introduction message
  async generateIntroductionMessage(
    senderProfile: any,
    receiverProfile: any,
    matchExplanation: any
  ): Promise<string> {
    const messages: OpenAIMessage[] = [
      {
        role: 'system',
        content: `Create a warm, personalized introduction message for an Indian matrimonial platform.
        The message should:
        - Be 2-3 sentences long
        - Reference specific shared interests or values
        - Feel genuine and personal
        - Be culturally appropriate
        - End with a thoughtful question
        
        Write from the sender's perspective to the receiver.`,
      },
      {
        role: 'user',
        content: `Create introduction message:
        Sender: ${JSON.stringify(senderProfile)}
        Receiver: ${JSON.stringify(receiverProfile)}
        Match insights: ${JSON.stringify(matchExplanation)}`,
      },
    ]

    const response: OpenAIResponse = await this.makeRequest('/chat/completions', {
      model: 'gpt-4o-mini',
      messages,
      max_tokens: 150,
      temperature: 0.7,
    })

    return (
      response.choices[0]?.message.content ||
      "Hi! I noticed we have some wonderful things in common. I'd love to get to know you better. What's something that always makes you smile?"
    )
  }
}

export default new OpenAIService()
