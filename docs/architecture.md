# MyLifePartner.ai - Scalable Architecture Documentation

## 📁 Project Structure

```
mylifepartner/
├── app/                        # Expo Router pages
│   ├── (auth)/                # Authentication flow
│   ├── (tabs)/                # Main app navigation
│   ├── _layout.tsx            # Root layout with providers
│   └── index.tsx              # App entry point
├── components/                 # Reusable UI components
│   ├── ui/                    # Basic UI components
│   ├── forms/                 # Form-specific components
│   ├── modals/                # Modal components
│   └── index.ts               # Component exports
├── contexts/                   # React contexts
│   ├── AuthContext.tsx        # Authentication state
│   ├── ThemeContext.tsx       # Theme management
│   └── index.ts               # Context exports
├── services/                   # External service integrations
│   ├── supabase.ts            # Supabase client
│   ├── auth.ts                # Authentication service
│   ├── openai.ts              # OpenAI integration
│   └── storage.ts             # File storage service
├── stores/                     # State management (Zustand)
│   ├── authStore.ts           # Authentication store
│   ├── profileStore.ts        # Profile management
│   ├── matchesStore.ts        # Matches and recommendations
│   └── index.ts               # Store exports
├── hooks/                      # Custom React hooks
│   ├── useAuth.ts             # Authentication hook
│   ├── useTheme.ts            # Theme hook
│   ├── useProfile.ts          # Profile management
│   └── index.ts               # Hook exports
├── types/                      # TypeScript type definitions
│   ├── database.ts            # Supabase database types
│   ├── auth.ts                # Authentication types
│   ├── profile.ts             # Profile-related types
│   └── index.ts               # Type exports
├── constants/                  # App constants
│   ├── Colors.ts              # Theme colors and design tokens
│   ├── Config.ts              # App configuration
│   └── index.ts               # Constants exports
├── utils/                      # Utility functions
│   ├── validation.ts          # Form validation
│   ├── formatting.ts          # Data formatting
│   ├── encryption.ts          # Data encryption
│   └── index.ts               # Utils exports
├── assets/                     # Static assets
│   ├── images/                # Image assets
│   ├── fonts/                 # Custom fonts
│   └── icons/                 # App icons
├── supabase/                   # Database and backend
│   ├── schema.sql             # Database schema
│   ├── migrations/            # Database migrations
│   └── functions/             # Edge functions
└── docs/                       # Documentation
    ├── api.md                 # API documentation
    ├── deployment.md          # Deployment guide
    └── architecture.md        # This file
```

## 🎨 Theme System

### Color Palette
- **Light Mode**: `#fffff0`, `#fcddc5`, `#bc5558`, `#8c3f41`, `#540f12`
- **Dark Mode**: Auto-generated complementary colors for accessibility

### Design Tokens
- **Spacing**: Consistent spacing scale (4px base)
- **Typography**: Hierarchical text styles with semantic naming
- **Shadows**: Platform-specific shadow system
- **Border Radius**: Consistent corner radius system

### Implementation
```typescript
// Theme context provides:
const { colors, spacing, typography, shadows } = useTheme()

// Themed components:
<ThemedView variant="card" padding="md" shadow="small">
  <ThemedText variant="title" color="primary">
    Content
  </ThemedText>
</ThemedView>
```

## 🏗️ Architecture Principles

### 1. Component Architecture
- **Atomic Design**: Atoms → Molecules → Organisms → Templates → Pages
- **Composition over Inheritance**: Use composition patterns
- **Single Responsibility**: Each component has one clear purpose
- **Props Interface**: Strongly typed props with sensible defaults

### 2. State Management
- **Local State**: React hooks for component-specific state
- **Global State**: Zustand for app-wide state management
- **Server State**: Supabase real-time subscriptions
- **Form State**: React Hook Form with validation

### 3. Data Flow
```
User Action → Store Action → Service Call → Database Update → Real-time Update → UI Update
```

### 4. Error Handling
- **Boundary Components**: Error boundaries for component trees
- **Service Layer**: Consistent error handling across services
- **User Feedback**: Toast notifications and error states
- **Logging**: Structured logging for debugging

## 🔐 Security Architecture

### Authentication Flow
1. **Phone Verification**: OTP-based primary authentication
2. **Session Management**: Secure token storage with auto-refresh
3. **Profile Verification**: Multi-tier verification system
4. **Parent Access**: Separate authentication with restricted permissions

### Data Protection
- **Row Level Security**: Database-level access control
- **Encryption**: Sensitive data encrypted at rest
- **HTTPS**: All communications encrypted in transit
- **File Storage**: Secure file uploads with access control

## 📱 Performance Optimization

### Code Splitting
- **Route-based**: Automatic code splitting via Expo Router
- **Component-based**: Lazy loading for heavy components
- **Asset optimization**: Optimized images and fonts

### Caching Strategy
- **API Responses**: Cache frequently accessed data
- **Images**: Progressive image loading with placeholders
- **Offline Support**: Cache critical app data locally

### Bundle Optimization
- **Tree Shaking**: Remove unused code
- **Bundle Analysis**: Monitor bundle size
- **Compression**: Gzip compression for static assets

## Photo Upload & Verification System

### Overview
Comprehensive photo management system with Instagram-style UI, Supabase storage, and manual admin verification.

### Features
- **Multiple Photo Upload**: Users can upload up to 20 photos with descriptions
- **Profile Picture**: One photo can be designated as the main profile picture
- **Instagram-style Viewer**: Square photos with pinch-zoom, swipe navigation, and gradient description overlay
- **Manual Verification**: Admin verification workflow with verification badges
- **Privacy Controls**: User-configurable photo visibility settings
- **Supabase Storage**: Photos stored in organized user folders under 'profiles' bucket

### Implementation Status
✅ **Completed**:
- Database schema (user_photos, photo_privacy_settings tables)
- PhotoService class for upload/management operations
- PhotoViewer component with gesture handling
- PhotoUploadModal for image selection and description
- PhotoGrid component with verification status display
- Profile screen integration with photo state management
- RLS policies for secure access
- Storage bucket configuration
- Package installations (expo-image-picker, react-native-gesture-handler, etc.)

### Database Schema
```sql
-- User photos table
CREATE TABLE user_photos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  description TEXT,
  is_verified BOOLEAN DEFAULT false,
  is_profile_picture BOOLEAN DEFAULT false,
  upload_order INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Photo privacy settings
CREATE TABLE photo_privacy_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  show_to_matches_only BOOLEAN DEFAULT false,
  require_verification BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);
```

### Storage Configuration
- **Bucket**: `profiles`
- **Organization**: `profiles/{user_id}/photo_{timestamp}.jpg`
- **Image Processing**: Auto-resize to square format (800x800px) with quality optimization
- **Security**: RLS policies ensure users can only access their own photos

### API Endpoints
PhotoService provides methods for:
- `pickImage()` - Image selection from camera/gallery
- `uploadPhoto()` - Upload with processing and metadata
- `getUserPhotos()` - Fetch user's photo collection
- `setProfilePicture()` - Designate main profile photo
- `deletePhoto()` - Remove photo and cleanup storage
- `updatePhotoPrivacy()` - Configure visibility settings

### UI Components
1. **PhotoViewer**: Full-screen Instagram-style viewer with gestures
2. **PhotoUploadModal**: Upload interface with camera/gallery picker
3. **PhotoGrid**: 3-column grid with verification badges and add button
4. **Profile Integration**: Seamless integration into profile screen

### Security Features
- Row Level Security (RLS) policies
- User-specific storage folders
- Permission checks for camera/gallery access
- Secure upload with metadata validation

### Next Steps for Production
1. Set up Supabase storage bucket 'profiles' in dashboard
2. Configure environment variables for Supabase URL/keys
3. Implement admin verification interface
4. Add photo moderation/content filtering
5. Optimize image compression settings
6. Add photo analytics and insights


### Photo Types & Management
```typescript
interface PhotoData {
  id: string
  user_id: string
  file_path: string      // Supabase storage path
  public_url: string     // CDN URL
  is_profile_picture: boolean
  description?: string   // User-added description
  upload_order: number   // Display order (0-19)
  is_verified: boolean   // Manual verification status
  is_visible: boolean    // User visibility toggle
  dimensions: {          // Image metadata
    width: number
    height: number
  }
  created_at: timestamp
  verified_at?: timestamp
}
```

### Instagram-Style Viewer Features
- **Square Aspect Ratio**: All images displayed as width×width squares
- **Swipe Navigation**: Horizontal swipe between images
- **Overlay Descriptions**: Dark gradient overlay with description text
- **Smooth Transitions**: Page-based swiper with momentum
- **Zoom Capability**: Pinch-to-zoom for detailed viewing
- **Loading States**: Progressive loading with blur placeholders

### Upload & Verification Workflow
```
Upload Flow:
1. Image selection (camera/gallery)
2. Automatic compression & resizing
3. Upload to Supabase Storage
4. Generate thumbnail versions
5. Save metadata to database
6. Update profile completion

Verification Process:
1. Images uploaded with is_verified: false
2. Admin dashboard review queue
3. Manual verification by moderators
4. Status update: verified/rejected
5. User notification of status change
```

### Privacy & Visibility Controls
```typescript
interface PhotoPrivacySettings {
  default_visibility: boolean     // New photos visible by default
  profile_picture_required: boolean
  blur_unverified_photos: boolean  // Blur until verified
  allow_download: boolean          // Prevent screenshot attempts
}
```

### Storage Optimization
- **Image Compression**: Automatic quality optimization (85% JPEG)
- **Progressive Loading**: Load thumbnails first, full resolution on demand
- **CDN Integration**: Supabase CDN for global image delivery
- **Cache Headers**: Optimal browser/app caching strategies

## 🧪 Testing Strategy

### Unit Testing
- **Components**: Test component behavior and props
- **Services**: Test API integrations and data transformations
- **Utils**: Test utility functions and business logic
- **Hooks**: Test custom hook behavior

### Integration Testing
- **User Flows**: Test complete user journeys
- **API Integration**: Test service integrations
- **Database**: Test database operations

### E2E Testing
- **Critical Paths**: Authentication, profile creation, matching
- **Cross-platform**: Test on iOS and Android
- **Performance**: Test app performance under load

## 🚀 Deployment Pipeline

### Development
```bash
npm start          # Local development
npm run type-check # TypeScript validation
npm run lint       # Code linting
npm test          # Run test suite
```

### Staging
- **EAS Build**: Create development builds
- **Internal Testing**: TestFlight/Internal App Sharing
- **Performance Monitoring**: Track metrics and crashes

### Production
- **EAS Submit**: Submit to app stores
- **Gradual Rollout**: Phased release to users
- **Monitoring**: Real-time monitoring and alerts
- **Rollback**: Quick rollback capability

## 📊 Monitoring & Analytics

### Performance Monitoring
- **Crash Reporting**: Sentry integration
- **Performance Metrics**: App load time, API response time
- **User Experience**: Navigation patterns and user flows

### Business Analytics
- **User Engagement**: DAU, retention, session length
- **Feature Usage**: Profile completion, matching success
- **Conversion Metrics**: Registration to profile completion

## 🔄 State Management Pattern

### Zustand Store Structure
```typescript
interface AppState {
  // Auth slice
  auth: {
    user: User | null
    session: Session | null
    loading: boolean
  }
  
  // Profile slice
  profile: {
    data: Profile | null
    completion: number
    preferences: Preferences
  }
  
  // Matches slice
  matches: {
    recommendations: Match[]
    mutual: Match[]
    blocked: string[]
  }
}
```

### Action Patterns
- **Async Actions**: Handle loading states and errors
- **Optimistic Updates**: Update UI immediately, sync with server
- **Data Normalization**: Store entities in normalized format

## 🎯 Scalability Considerations

### Database Scaling
- **Read Replicas**: Scale read operations
- **Connection Pooling**: Efficient database connections
- **Query Optimization**: Indexed queries and materialized views

### API Scaling
- **Edge Functions**: Serverless compute for AI operations
- **Caching**: Redis for frequently accessed data
- **Rate Limiting**: Prevent abuse and ensure fair usage

### Mobile App Scaling
- **Bundle Splitting**: Keep app bundle size manageable
- **Memory Management**: Efficient memory usage patterns
- **Background Tasks**: Handle background processing efficiently

## 🛠️ Development Workflow

### Git Strategy
- **Main Branch**: Production-ready code
- **Develop Branch**: Integration branch for features
- **Feature Branches**: Individual feature development
- **Release Branches**: Prepare releases with version bumps

### Code Quality
- **ESLint**: Code style and quality enforcement
- **Prettier**: Consistent code formatting
- **Husky**: Pre-commit hooks for quality checks
- **TypeScript**: Static type checking

### Review Process
- **Pull Requests**: Code review required for all changes
- **Automated Checks**: CI/CD pipeline validation
- **Manual Testing**: Feature testing before merge
- **Documentation**: Update docs with significant changes

## 📚 Learning Resources

### React Native & Expo
- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)

### State Management
- [Zustand Documentation](https://zustand-demo.pmnd.rs/)

### Backend Services
- [Supabase Documentation](https://supabase.com/docs)
- [OpenAI API Documentation](https://platform.openai.com/docs)

### Design System
- [Design Tokens Documentation](https://design-tokens.github.io/community-group/)
- [Atomic Design Methodology](https://atomicdesign.bradfrost.com/)
