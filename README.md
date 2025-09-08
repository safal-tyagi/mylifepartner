# MyLifePartner.ai - MVP Development

An AI-powered matrimonial platform for Indians and NRIs built with the latest React Native and Expo technologies.

## 🚀 Tech Stack

- **Frontend**: Expo 53 + React Native 0.81.0 + React 19.1.0
- **Language**: TypeScript 5.6
- **Routing**: Expo Router 4.0
- **Backend**: Supabase (PostgreSQL + Edge Functions + Storage)
- **AI**: OpenAI APIs (GPT-4o-mini, text-embedding-3-large)
- **State Management**: Zustand 5.0
- **Styling**: Custom Theme System with Design Tokens
- **Animation**: React Native Reanimated 4.0

## 🎨 Design System

### Color Palette
```typescript
// Light Mode
primary: '#8c3f41'
primaryLight: '#bc5558'
primaryDark: '#540f12'
accent: '#fcddc5'
background: '#fffff0'

// Dark Mode (Auto-generated)
primary: '#d4696c'
primaryLight: '#e89fa2'
primaryDark: '#9e4347'
accent: '#3d2f28'
background: '#0f0f0a'
```

### Themed Components
```tsx
import { ThemedView, ThemedText, ThemedButton } from '@/components'

<ThemedView variant="card" padding="md" shadow="small">
  <ThemedText variant="title" color="primary">
    AI-Powered Matching
  </ThemedText>
  <ThemedButton 
    title="Get Started" 
    variant="primary" 
    size="large" 
    fullWidth 
  />
</ThemedView>
```

## � Scalable Architecture

```
mylifepartner/
├── app/                    # Expo Router pages
├── components/             # Reusable UI components
├── contexts/              # React contexts (Auth, Theme)
├── services/              # External APIs (Supabase, OpenAI)
├── stores/                # Zustand state management
├── hooks/                 # Custom React hooks
├── types/                 # TypeScript definitions
├── constants/             # Design tokens & config
├── utils/                 # Helper functions
└── docs/                  # Documentation
```

## 🛠️ Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g @expo/cli`
- Supabase account
- OpenAI API key

## ⚡ Quick Start

### 1. Installation
```bash
git clone <repository>
cd mylifepartner
npm install
```

### 2. Environment Setup
```bash
cp .env.example .env
```

Configure your environment variables:
```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
EXPO_PUBLIC_OPENAI_API_KEY=your_openai_api_key
```

### 3. Database Setup
1. Create a Supabase project
2. Run the SQL schema: `supabase/schema.sql`
3. Enable phone authentication
4. Create storage buckets: `profile-photos`, `verification-docs`

### 4. Development
```bash
# Start development server
npm start

# Platform-specific
npm run ios      # iOS simulator
npm run android  # Android emulator
npm run web      # Web browser

# Code quality
npm run lint     # ESLint
npm run type-check # TypeScript validation
```

## 🎯 Development Milestones

### ✅ Milestone 1: Foundation (Completed)
- [x] Latest Expo 53 + React Native 0.81 setup
- [x] Comprehensive theme system with design tokens
- [x] Scalable architecture with TypeScript
- [x] Authentication flow with phone verification
- [x] Database schema with RLS policies
- [x] Themed component library

### 🚧 Milestone 2: AI Profile Creation (Week 3-4)
- [ ] Conversational AI onboarding
- [ ] OpenAI embeddings integration
- [ ] Photo upload with optimization
- [ ] Profile completion tracking
- [ ] Verification document upload

### � Milestone 3: Smart Matching (Week 5-6)
- [ ] Vector similarity search
- [ ] AI match explanations
- [ ] Compatibility scoring
- [ ] Match discovery interface
- [ ] Interest expression system

### 📱 Milestone 4: Communication (Week 7-8)
- [ ] Real-time messaging with Supabase
- [ ] Progressive photo reveal
- [ ] AI content moderation
- [ ] Voice/video calling integration
- [ ] Safety reporting system

### 👨‍👩‍👧‍� Milestone 5: Family Features (Week 9-10)
- [ ] Parent seat functionality
- [ ] Multi-language support
- [ ] Consent management system
- [ ] Activity logs and permissions
- [ ] Astrological compatibility

### � Milestone 6: Monetization (Week 11-12)
- [ ] Subscription management
- [ ] Payment integration (Razorpay)
- [ ] Feature gating
- [ ] Analytics dashboard
- [ ] Performance optimization

## 🔐 Security Features

- **Row Level Security**: Database-level access control
- **Multi-tier Verification**: Phone → Selfie → Documents → Professional
- **Encrypted Storage**: Sensitive data protection
- **Progressive Disclosure**: Consent-based information sharing
- **AI Moderation**: Content safety with OpenAI

## 📊 Performance Optimizations

- **Bundle Splitting**: Route-based code splitting
- **Image Optimization**: Progressive loading with placeholders
- **Caching Strategy**: Smart data caching with TTL
- **Background Processing**: Non-blocking operations
- **Memory Management**: Efficient component lifecycle

## 🧪 Testing Strategy

```bash
# Unit Tests
npm test

# Type Checking
npm run type-check

# Linting
npm run lint

# Build Validation
npm run build
```

## 📱 Deployment

### EAS Build & Submit
```bash
# Install EAS CLI
npm install -g eas-cli

# Configure EAS
eas build:configure

# Development Build
eas build --platform all --profile development

# Production Build
eas build --platform all --profile production

# Submit to Stores
eas submit --platform all
```

## 🎨 Component Documentation

### ThemedText
```tsx
<ThemedText 
  variant="title"           // title, subtitle, body, caption, button
  color="primary"          // primary, secondary, accent, error, etc.
  weight="semibold"        // normal, medium, semibold, bold
  align="center"           // left, center, right
>
  Content
</ThemedText>
```

### ThemedView
```tsx
<ThemedView 
  variant="card"           // default, surface, card, overlay
  padding="md"             // none, xs, sm, md, lg, xl
  margin="sm"              // none, xs, sm, md, lg, xl
  borderRadius="md"        // none, xs, sm, md, lg, xl, full
  shadow="small"           // none, small, medium, large
>
  Content
</ThemedView>
```

### ThemedButton
```tsx
<ThemedButton 
  title="Click Me"
  variant="primary"        // primary, secondary, outline, ghost
  size="large"             // small, medium, large
  loading={false}
  disabled={false}
  fullWidth={true}
  icon={<Icon />}
  iconPosition="left"      // left, right
  onPress={handlePress}
/>
```

## 🎯 AI Integration Points

1. **Profile Creation**: GPT-4o-mini for conversational onboarding
2. **Embeddings**: text-embedding-3-large for personality vectors
3. **Matching**: Vector similarity with AI explanations
4. **Moderation**: Content safety and spam detection
5. **Introductions**: Personalized conversation starters
6. **Astrology**: Traditional compatibility calculations

## 📈 Monitoring & Analytics

- **Crash Reporting**: Sentry integration
- **Performance**: Custom metrics and monitoring
- **User Analytics**: Engagement and conversion tracking
- **Business Metrics**: Subscription and matching success rates

## � Contributing

1. **Code Style**: Follow Prettier and ESLint configurations
2. **Commits**: Use conventional commit format
3. **Branches**: Feature branches from `develop`
4. **Testing**: Add tests for new features
5. **Documentation**: Update relevant documentation

## 📚 Resources

- [Expo 53 Documentation](https://docs.expo.dev/)
- [React Native 0.81 Guide](https://reactnative.dev/)
- [Supabase Documentation](https://supabase.com/docs)
- [OpenAI API Reference](https://platform.openai.com/docs)
- [Architecture Documentation](./docs/architecture.md)

## 📄 License

This project is proprietary and confidential.

---

**Built with ❤️ for the Indian matrimonial community**
