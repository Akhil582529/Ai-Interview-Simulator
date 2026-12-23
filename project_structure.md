# 📁 ai-project - Project Structure

*Generated on: 23/12/2026, 20:16:26*

## 📋 Quick Overview

| Metric | Value |
|--------|-------|
| 📄 Total Files | 103 |
| 📁 Total Folders | 27 |
| 🌳 Max Depth | 3 levels |
| 🛠️ Tech Stack | React, Next.js, TypeScript, CSS, Node.js |

## ⭐ Important Files

- 🟡 🚫 **.gitignore** - Git ignore rules
- 🔴 📖 **README.md** - Project documentation
- 🔵 🔍 **eslint.config.mjs** - ESLint config
- 🟡 ▲ **next.config.ts** - Next.js config
- 🟡 🔒 **package-lock.json** - Dependency lock
- 🔴 📦 **package.json** - Package configuration
- 🟡 🔷 **tsconfig.json** - TypeScript config

## 📊 File Statistics

### By File Type

- ⚛️ **.tsx** (React TypeScript files): 36 files (35.0%)
- 🔷 **.ts** (TypeScript files): 28 files (27.2%)
- 🖼️ **.png** (PNG images): 17 files (16.5%)
- 🎨 **.svg** (SVG images): 11 files (10.7%)
- ⚙️ **.json** (JSON files): 4 files (3.9%)
- 📖 **.md** (Markdown files): 2 files (1.9%)
- 📄 **.mjs** (Other files): 2 files (1.9%)
- 🚫 **.gitignore** (Git ignore): 1 files (1.0%)
- 🎨 **.css** (Stylesheets): 1 files (1.0%)
- 📄 **.tsbuildinfo** (Other files): 1 files (1.0%)

### By Category

- **React**: 36 files (35.0%)
- **TypeScript**: 28 files (27.2%)
- **Assets**: 28 files (27.2%)
- **Config**: 4 files (3.9%)
- **Other**: 3 files (2.9%)
- **Docs**: 2 files (1.9%)
- **DevOps**: 1 files (1.0%)
- **Styles**: 1 files (1.0%)

### 📁 Largest Directories

- **root**: 103 files
- **public**: 28 files
- **components**: 27 files
- **app**: 16 files
- **public/covers**: 13 files

## 🌳 Directory Structure

```
ai-project/
├── 🟡 🚫 **.gitignore**
├── 🚀 app/
│   ├── 📂 (auth)/
│   │   ├── ⚛️ layout.tsx
│   │   ├── 📂 sign-in/
│   │   │   └── ⚛️ page.tsx
│   │   ├── 📂 sign-up/
│   │   │   └── ⚛️ page.tsx
│   │   └── ⚛️ template.tsx
│   ├── 📂 (root)/
│   │   ├── 📂 interview/
│   │   │   └── ⚛️ page.tsx
│   │   ├── ⚛️ layout.tsx
│   │   └── ⚛️ page.tsx
│   ├── 🔌 api/
│   │   ├── 📂 analyze-resume/
│   │   │   └── 🔷 route.ts
│   │   ├── 📂 elevenlabs-stt/
│   │   │   └── 🔷 route.ts
│   │   ├── 📂 generate-feedback/
│   │   │   └── 🔷 route.ts
│   │   ├── 📂 generate-interview/
│   │   │   └── 🔷 route.ts
│   │   ├── 📂 realtime-sessions/
│   │   │   └── 🔷 route.ts
│   │   └── 📂 text-to-speech/
│   │   │   └── 🔷 route.ts
│   ├── 🎨 globals.css
│   ├── ⚛️ layout.tsx
│   └── 📂 test-tts/
│   │   └── ⚛️ page.tsx
├── 🧩 components/
│   ├── ⚛️ AuthForm.tsx
│   ├── ⚛️ CreateInterviewDialog.tsx
│   ├── ⚛️ CustomFormField.tsx
│   ├── ⚛️ FadeIn.tsx
│   ├── ⚛️ FeedbackScreen.tsx
│   ├── ⚛️ GazeTracker.tsx
│   ├── ⚛️ Header.tsx
│   ├── ⚛️ InterviewCard.tsx
│   ├── ⚛️ InterviewDetails.tsx
│   ├── ⚛️ InterviewList.tsx
│   ├── ⚛️ LoadingScreen.tsx
│   ├── ⚛️ PracticeMode.tsx
│   ├── ⚛️ PracticeModeEnhanced.tsx
│   ├── ⚛️ Segmented.tsx
│   ├── 🎨 ui/
│   │   ├── ⚛️ Agent.tsx
│   │   ├── ⚛️ badge.tsx
│   │   ├── ⚛️ button.tsx
│   │   ├── ⚛️ card.tsx
│   │   ├── ⚛️ dialog.tsx
│   │   ├── ⚛️ form.tsx
│   │   ├── ⚛️ input.tsx
│   │   ├── ⚛️ label.tsx
│   │   ├── ⚛️ separator.tsx
│   │   ├── ⚛️ sonner.tsx
│   │   └── ⚛️ textarea.tsx
│   ├── ⚛️ VoiceAgentInterview.tsx
│   └── ⚛️ VoiceSettings.tsx
├── ⚙️ components.json
├── 📂 constants/
│   ├── 🔷 index.ts
│   └── 🔷 site.ts
├── 📂 data/
├── 🔵 🔍 **eslint.config.mjs**
├── 📂 firebase/
│   ├── 🔷 admin.ts
│   └── 🔷 client.ts
├── 📚 lib/
│   ├── 📂 actions/
│   │   └── 🔷 auth.action.ts
│   ├── 🔷 apiGuard.ts
│   └── 🔷 utils.ts
├── 🔷 next-env.d.ts
├── 🟡 ▲ **next.config.ts**
├── 🟡 🔒 **package-lock.json**
├── 🔴 📦 **package.json**
├── 📄 postcss.config.mjs
├── 📖 project_structure.md
├── 🌐 public/
│   ├── 🖼️ ai-avatar.png
│   ├── 🎨 calendar.svg
│   ├── 📂 covers/
│   │   ├── 🖼️ adobe.png
│   │   ├── 🖼️ ai-interview.png
│   │   ├── 🖼️ amazon.png
│   │   ├── 🖼️ facebook.png
│   │   ├── 🖼️ hostinger.png
│   │   ├── 🖼️ pinterest.png
│   │   ├── 🖼️ quora.png
│   │   ├── 🖼️ reddit.png
│   │   ├── 🖼️ skype.png
│   │   ├── 🖼️ spotify.png
│   │   ├── 🖼️ telegram.png
│   │   ├── 🖼️ tiktok.png
│   │   └── 🖼️ yahoo.png
│   ├── 🎨 file.svg
│   ├── 🎨 globe.svg
│   ├── 🎨 logo.svg
│   ├── 🖼️ pattern.png
│   ├── 🎨 profile.svg
│   ├── 🎨 react.svg
│   ├── 🖼️ robot.png
│   ├── 🎨 star.svg
│   ├── 🎨 tailwind.svg
│   ├── 🎨 tech.svg
│   ├── 🎨 upload.svg
│   ├── 🖼️ user-avatar.png
│   └── 🎨 window.svg
├── 📂 python/
├── 🔴 📖 **README.md**
├── 📂 services/
│   ├── 🔷 elevenLabsService.ts
│   ├── 🔷 interviewHistory.ts
│   └── 🔷 interviewService.ts
├── 🟡 🔷 **tsconfig.json**
├── 📄 tsconfig.tsbuildinfo
├── 📂 types/
│   ├── 🔷 index.d.ts
│   ├── 🔷 interview.ts
│   └── 🔷 vapi.d.ts
└── 🔧 utils/
│   ├── 🔷 GeminiAIModal.ts
│   ├── 🔷 interviewHelpers.ts
│   ├── 🔷 useGazeTracking.ts
│   ├── 🔷 useSpeechToText.ts
│   ├── 🔷 useTextToSpeech.ts
│   ├── 🔷 useVoiceAgent.ts
│   └── 🔷 voiceInstructions.ts
```

## 📖 Legend

### File Types
- 🚫 DevOps: Git ignore
- 📖 Docs: Markdown files
- ⚛️ React: React TypeScript files
- 🔷 TypeScript: TypeScript files
- 🎨 Styles: Stylesheets
- ⚙️ Config: JSON files
- 📄 Other: Other files
- 🖼️ Assets: PNG images
- 🎨 Assets: SVG images

### Importance Levels
- 🔴 Critical: Essential project files
- 🟡 High: Important configuration files
- 🔵 Medium: Helpful but not essential files
