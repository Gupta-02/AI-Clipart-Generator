# AI Clipart Generator

A production-quality Android mobile app that transforms user photos into 5 unique artistic clipart styles using AI.

## Features

- **Multiple Artistic Styles**: Generate 5 different clipart versions:
  -  Cartoon (Pixar-style with bold outlines)
  -  Anime (Studio Ghibli inspired)
  -  Pixel Art (16-bit retro gaming)
  -  Sketch (Hand-drawn pencil art)
  -  Flat (Modern vector illustration)

- **Smart Image Upload**:
  - Camera capture
  - Gallery selection
  - Automatic image compression and optimization
  - Preview before generation

- **Batch AI Generation**:
  - Parallel processing of all 5 styles
  - Real-time progress tracking
  - Skeleton loaders during processing

- **Intuitive Results Display**:
  - Full-screen carousel navigation
  - Compare with original image
  - Style indicators and pagination

- **Download & Share**:
  - Save images to device gallery
  - Native share sheet integration
  - PNG format output

## 🏗️ Architecture

```
├── app/                      # Expo Router pages
│   ├── index.tsx            # Home screen (upload)
│   ├── generate.tsx         # Generation & results
│   └── _layout.tsx          # Root layout
├── components/
│   ├── ui/                  # Reusable UI components
│   │   ├── Button.tsx
│   │   └── SkeletonLoader.tsx
│   └── feature/             # Feature-specific components
│       ├── ImageUploadCard.tsx
│       ├── GenerationProgress.tsx
│       └── ResultCarousel.tsx
├── services/                # Data layer
│   ├── clipartService.ts   # AI generation API calls
│   └── imageService.ts     # Image processing
├── hooks/                   # Business logic
│   ├── useImagePicker.ts
│   └── useClipartGeneration.ts
├── constants/               # Design system
│   ├── theme.ts
│   └── styles.ts
└── supabase/functions/      # Backend edge functions
    └── generate-clipart/
```

##  Tech Stack

### Frontend
- **Framework**: React Native (Expo SDK 52)
- **Language**: TypeScript
- **Routing**: Expo Router (file-based routing)
- **UI Libraries**:
  - expo-image (optimized image rendering)
  - expo-image-picker (camera & gallery)
  - expo-image-manipulator (compression)
  - expo-sharing (share sheet)
  - expo-media-library (save to gallery)
  - @expo/vector-icons (Material Icons)

### Backend
- **Platform**: OnSpace Cloud (Supabase-compatible)
- **Database**: PostgreSQL with Row Level Security
- **Storage**: Supabase Storage (public bucket)
- **Edge Functions**: Deno-based serverless functions

### AI Service
- **Provider**: OnSpace AI (built-in)
- **Model**: google/gemini-2.5-flash-image
- **Configuration**:
  - Aspect ratio: 1:1
  - Image size: 2K
  - No API keys required (managed by platform)

##  Installation & Setup

### Prerequisites
- Node.js 18+
- OnSpace Account
- Android device or emulator

### Local Development

1. **Clone the repository**
```bash
git clone <repository-url>
cd ai-clipart-generator
```

2. **Install dependencies**
```bash
npm install
```

3. **Start development server**
```bash
npx expo start
```

4. **Preview on device**
- Download OnSpace mobile app
- Scan QR code
- Or use Android emulator

### Backend Setup (Already Configured)

The backend is pre-configured with:
-  Storage bucket: `clipart-images` (public read)
-  Database table: `clipart_images`
-  Edge Function: `generate-clipart`
-  OnSpace AI integration

No manual backend setup required.

## 🚀 Building APK

### Method 1: OnSpace Platform (Recommended)
1. Click **Download** button (top-right toolbar)
2. Select **Android APK**
3. Wait for build completion
4. Download APK file

### Method 2: EAS Build (Manual)
```bash
npm install -g eas-cli
eas build --platform android --profile preview
```

##  App Usage Flow

1. **Upload Image**
   - Take photo with camera OR
   - Select from gallery
   - Preview selected image

2. **Generate Cliparts**
   - Click "Generate Cliparts"
   - Watch progress indicator (0-100%)
   - See skeleton loaders for 5 styles

3. **View Results**
   - Swipe carousel to compare styles
   - View style name and emoji
   - Compare with original thumbnail

4. **Download/Share**
   - Tap **Download** to save to gallery
   - Tap **Share** to open share sheet
   - Try another image anytime

## Video Recording





https://github.com/user-attachments/assets/34dbe77f-e697-44cd-824c-58d6da7cd5a8


##  Performance Optimizations

- **Image Compression**: Auto-resize to max 2048px before upload
- **Parallel Generation**: All 5 styles generated simultaneously
- **Lazy Loading**: Images loaded with expo-image (caching enabled)
- **Progress Feedback**: Smooth skeleton loaders and progress bar
- **Error Handling**: Graceful fallbacks for failed generations

## Security Features

- ✅ No API keys exposed in frontend
- ✅ Backend proxy via Edge Functions
- ✅ Row Level Security on database
- ✅ Public storage with signed uploads
- ✅ Input validation and sanitization

##  Design System

### Color Palette
- **Primary**: #8B5CF6 (Purple)
- **Background**: #0F0F0F (Dark)
- **Surface**: #1A1A1A (Card backgrounds)
- **Text**: #FFFFFF (Primary text)

### Typography
- **Title**: 30px / Bold
- **Heading**: 20px / Semi-bold
- **Body**: 16px / Regular
- **Caption**: 14px / Regular

### Spacing
- Base grid: 8pt
- Padding: 16-24px
- Gaps: 8-16px

##  API Reference

### Edge Function: `generate-clipart`

**Endpoint**: `POST /functions/v1/generate-clipart`

**Request Body**:
```json
{
  "image": "data:image/jpeg;base64,...",
  "style": "cartoon" // cartoon | anime | pixel_art | sketch | flat
}
```

**Response**:
```json
{
  "imageUrl": "https://.../clipart-images/...",
  "fileName": "user-id/uuid.png",
  "style": "cartoon"
}
```

**Error Response**:
```json
{
  "error": "Error message"
}
```

##  Testing Checklist

- [x] Camera capture works
- [x] Gallery selection works
- [x] Image compression (large images)
- [x] All 5 styles generate correctly
- [x] Progress indicator updates
- [x] Carousel navigation smooth
- [x] Download saves to gallery
- [x] Share sheet opens
- [x] Error handling (no internet)
- [x] Permissions handling
- [x] Loading states visible
- [x] Responsive on different screen sizes

##  Known Limitations

- **Web Preview**: Camera/Gallery/MediaLibrary features don't work in OnSpace web preview. Must test on real device or APK.
- **iOS**: Full functionality available on iOS, but assignment requires Android APK.
- **Generation Time**: Each style takes ~5-15 seconds depending on AI service load.
- **Image Size**: Maximum 2048px per dimension to prevent timeout.

##  Technical Decisions & Tradeoffs

### Why OnSpace AI instead of Replicate/Stability AI?
- No API key management required
-  Built-in cost optimization
-  Faster integration (no backend auth needed)
-  Professional quality results
-  Less control over specific models

### Why Batch Generation?
-  Better UX (show all options immediately)
-  Faster perceived performance (parallel requests)
-  Reduced user friction (no style selection needed)
-  Higher initial wait time vs sequential

### Why Expo instead of Native Android?
-  Faster development (72-hour constraint)
-  Cross-platform ready (bonus)
-  Rich ecosystem (image picker, sharing, etc.)
-  Slightly larger APK size

### Why Carousel instead of Grid?
-  Immersive full-screen comparison
-  Focus on one style at a time
-  Better for detailed artwork viewing
-  Takes more swipes to see all results

## License

This project was built as an assignment for demonstration purposes.

##  Developer Notes

**Time Spent**: ~6 hours
- Architecture & setup: 1 hour
- UI components: 2 hours
- AI integration: 1.5 hours
- Testing & polish: 1.5 hours

**Challenges Overcome**:
1. Image compression for large photos
2. Parallel AI generation error handling
3. Smooth carousel pagination
4. Permission flow for camera/gallery

**Future Enhancements**:
- [ ] User authentication
- [ ] Save generation history
- [ ] Custom prompt editor
- [ ] Before/after slider
- [ ] Background removal
- [ ] SVG export option
