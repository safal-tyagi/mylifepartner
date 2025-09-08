import { create } from 'zustand'
import { Message, Conversation } from '@/types/database'

interface ChatState {
  // Current conversation data
  currentConversation: Conversation | null
  messages: Message[]

  // UI state
  isLoadingMessages: boolean
  isSendingMessage: boolean

  // Message input
  messageText: string
  isTyping: boolean

  // Progressive disclosure state
  photosRevealed: boolean
  contactExchanged: boolean

  // Actions
  setCurrentConversation: (conversation: Conversation | null) => void
  setMessages: (messages: Message[]) => void
  addMessage: (message: Message) => void
  updateMessage: (messageId: string, updates: Partial<Message>) => void
  setLoadingMessages: (loading: boolean) => void
  setSendingMessage: (sending: boolean) => void
  setMessageText: (text: string) => void
  setTyping: (typing: boolean) => void
  setPhotosRevealed: (revealed: boolean) => void
  setContactExchanged: (exchanged: boolean) => void
  markMessageAsRead: (messageId: string) => void
  clearCurrentChat: () => void
}

export const useChatStore = create<ChatState>((set, get) => ({
  // Initial state
  currentConversation: null,
  messages: [],
  isLoadingMessages: false,
  isSendingMessage: false,
  messageText: '',
  isTyping: false,
  photosRevealed: false,
  contactExchanged: false,

  // Actions
  setCurrentConversation: conversation =>
    set({
      currentConversation: conversation,
      photosRevealed: conversation?.photos_revealed || false,
      contactExchanged: conversation?.contact_exchanged || false,
    }),

  setMessages: messages => set({ messages }),

  addMessage: message =>
    set(state => ({
      messages: [...state.messages, message],
    })),

  updateMessage: (messageId, updates) =>
    set(state => ({
      messages: state.messages.map(message =>
        message.id === messageId ? { ...message, ...updates } : message
      ),
    })),

  setLoadingMessages: loading => set({ isLoadingMessages: loading }),

  setSendingMessage: sending => set({ isSendingMessage: sending }),

  setMessageText: text => set({ messageText: text }),

  setTyping: typing => set({ isTyping: typing }),

  setPhotosRevealed: revealed => set({ photosRevealed: revealed }),

  setContactExchanged: exchanged => set({ contactExchanged: exchanged }),

  markMessageAsRead: messageId =>
    set(state => ({
      messages: state.messages.map(message =>
        message.id === messageId ? { ...message, read_at: new Date().toISOString() } : message
      ),
    })),

  clearCurrentChat: () =>
    set({
      currentConversation: null,
      messages: [],
      messageText: '',
      isTyping: false,
      photosRevealed: false,
      contactExchanged: false,
    }),
}))

// Selectors
export const useUnreadMessages = () => {
  const messages = useChatStore(state => state.messages)
  return messages.filter(message => !message.read_at)
}

export const useCanRevealPhotos = () => {
  const { currentConversation, messages } = useChatStore()
  if (!currentConversation || currentConversation.photos_revealed) return false

  // Can reveal after exchanging at least 5 messages each
  const messagesByUser = messages.reduce((acc, message) => {
    acc[message.sender_id] = (acc[message.sender_id] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const messageCounts = Object.values(messagesByUser)
  return messageCounts.length >= 2 && messageCounts.every(count => count >= 5)
}

export const useCanExchangeContact = () => {
  const { currentConversation, photosRevealed } = useChatStore()
  if (!currentConversation || currentConversation.contact_exchanged) return false

  // Must have photos revealed and be actively chatting for 3+ days
  const conversationAge = Date.now() - new Date(currentConversation.created_at).getTime()
  const threeDaysInMs = 3 * 24 * 60 * 60 * 1000

  return photosRevealed && conversationAge >= threeDaysInMs
}
