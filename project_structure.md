# 📁 ai-project - Project Structure

*Generated on: 19/12/2026, 17:05:59*

## 📋 Quick Overview

| Metric | Value |
|--------|-------|
| 📄 Total Files | 104 |
| 📁 Total Folders | 30 |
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

- ⚛️ **.tsx** (React TypeScript files): 33 files (31.7%)
- 🔷 **.ts** (TypeScript files): 28 files (26.9%)
- 🖼️ **.png** (PNG images): 17 files (16.3%)
- 🎨 **.svg** (SVG images): 11 files (10.6%)
- 📄 **.py** (Other files): 5 files (4.8%)
- ⚙️ **.json** (JSON files): 4 files (3.8%)
- 📄 **.mjs** (Other files): 2 files (1.9%)
- 🚫 **.gitignore** (Git ignore): 1 files (1.0%)
- 📖 **.md** (Markdown files): 1 files (1.0%)
- 🎨 **.css** (Stylesheets): 1 files (1.0%)
- 📄 **.csv** (Other files): 1 files (1.0%)

### By Category

- **React**: 33 files (31.7%)
- **TypeScript**: 28 files (26.9%)
- **Assets**: 28 files (26.9%)
- **Other**: 8 files (7.7%)
- **Config**: 4 files (3.8%)
- **DevOps**: 1 files (1.0%)
- **Docs**: 1 files (1.0%)
- **Styles**: 1 files (1.0%)

### 📁 Largest Directories

- **root**: 104 files
- **public**: 28 files
- **components**: 25 files
- **app**: 17 files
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
│   │   └── 📂 sign-up/
│   │   │   └── ⚛️ page.tsx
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
│   │   ├── 📂 text-to-speech/
│   │   │   └── 🔷 route.ts
│   │   ├── 📂 transcribe/
│   │   │   └── 🔷 route.ts
│   │   └── 📂 whisper-transcribe/
│   │   │   └── 🔷 route.ts
│   ├── 🎨 globals.css
│   ├── ⚛️ layout.tsx
│   └── 📂 test-tts/
│   │   └── ⚛️ page.tsx
├── 🧩 components/
│   ├── ⚛️ AuthForm.tsx
│   ├── ⚛️ CreateInterviewDialog.tsx
│   ├── ⚛️ CustomFormField.tsx
│   ├── ⚛️ FeedbackScreen.tsx
│   ├── ⚛️ GazeTracker.tsx
│   ├── ⚛️ Header.tsx
│   ├── ⚛️ InterviewCard.tsx
│   ├── ⚛️ InterviewDetails.tsx
│   ├── ⚛️ InterviewList.tsx
│   ├── ⚛️ LoadingScreen.tsx
│   ├── ⚛️ PracticeMode.tsx
│   ├── ⚛️ PracticeModeEnhanced.tsx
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
│   └── 🔷 index.ts
├── 📂 data/
│   └── 📄 IT_Job_Roles_Skills.csv
├── 🔵 🔍 **eslint.config.mjs**
├── 📂 firebase/
│   ├── 🔷 admin.ts
│   └── 🔷 client.ts
├── 📚 lib/
│   ├── 📂 actions/
│   │   └── 🔷 auth.action.ts
│   └── 🔷 utils.ts
├── 🔷 next-env.d.ts
├── 🟡 ▲ **next.config.ts**
├── 🟡 🔒 **package-lock.json**
├── 🔴 📦 **package.json**
├── 📄 postcss.config.mjs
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
│   ├── 📄 analyze_wrapper.py
│   ├── 📄 app.py
│   ├── 📄 pdfparser.py
│   ├── 📄 resume_analyzer.py
│   ├── 📂 temp_audio/
│   └── 📄 whisper_stt.py
├── 🔴 📖 **README.md**
├── 📂 services/
│   ├── 🔷 elevenLabsService.ts
│   └── 🔷 interviewService.ts
├── 🟡 🔷 **tsconfig.json**
├── 📂 types/
│   ├── 🔷 index.d.ts
│   ├── 🔷 interview.ts
│   └── 🔷 vapi.d.ts
└── 🔧 utils/
│   ├── 🔷 GeminiAIModal.ts
│   ├── 🔷 interviewHelpers.ts
│   ├── 🔷 useGazeTracking.ts
│   ├── 🔷 useOpenAITTS.ts
│   ├── 🔷 useSpeechToText.ts
│   ├── 🔷 useTextToSpeech.ts
│   ├── 🔷 useVoiceAgent.ts
│   └── 🔷 useWhisperSTT.ts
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
