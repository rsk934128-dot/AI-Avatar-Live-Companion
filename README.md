# AI Avatar Live Companion

A real-time multimodal AI video avatar web application built with React, TypeScript, Tailwind CSS, Express, Firebase, Google Drive integration, and the Google Gemini API (`@google/genai`). Supports bilingual interactions in **Bengali (বাংলা)** and **English**.

---

## Features

- **Photorealistic & 3D Animated Avatars**
  - Switch between **Real Photo** mode (live lip-sync visemes, eye blinking, breathing, and cursor-tracking head tilt) and **3D Vector** mode during calls.
  - **6 Dynamic Personas**:
    - **Sheikh Farid (শেখ ফরিদ)** — Founder & SaaS Fintech Ecosystem Architect (Male Voice)
    - **Dr. Ayesha Rahman (ড. আয়েশা রহমান)** — Academic Professor & SSC Science Tutor (Female Voice)
    - **Rohan Sen (রোহান সেন)** — Executive Chief of Staff & Strategy Lead (Male Voice)
    - **Ananya Chowdhury (অনন্যা চৌধুরী)** — Empathetic AI Companion & Wellness Partner (Female Voice)
    - **Coach Kabir Khan (কোচ কবির খান)** — High-Performance Fitness & Posture Coach (Male Voice)
    - **Nova AI (নোভা এআই)** — Autonomous Multimodal Spatial Vision Specialist (Female Voice)
- **Gender-Matched Voice Synthesis & Real-Time Audio Visualizer**
  - Web Speech API synthesis (`AvatarVoiceSynthesizer`) with gender-aware voice matching, adjustable speech rate (`0.5x` – `2.0x`), and instant lobby voice previews.
  - Procedural HTML5 Canvas audio waveform visualizer (`AudioVisualizer`) synchronized to live viseme/mouth activity.
- **Spatial Computer Vision & Live Whiteboard**
  - Capture webcam frames via the **Spatial Vision HUD** for real-time multimodal analysis (notes, textbooks, code screens, posture) with automatic whiteboard takeaways.
  - Interactive **Live Notes Whiteboard** for formulas, code snippets, action items, and summaries.
- **SSC Class 9–10 Science A+ Co-Pilot**
  - Dedicated study modal (`SSCCoPilotModal`) and synced study guide resources tailored for SSC Science preparation.
- **Virtual Stage Backgrounds**
  - Choose from **Default Studio**, **Academic Library**, **Research Lab**, or **Deep Space** backgrounds in the call lobby.
- **Call Recording, Live Timer & Google Drive Export**
  - Live call duration timer in the call header.
  - Browser audio capture via `MediaRecorder` with one-click `.webm` download.
  - Export formatted conversation transcripts (`.txt`) directly to **Google Drive** using the Drive v3 REST API (`https://www.googleapis.com/auth/drive.file` scope) or download locally.
- **Firebase Auth, Call Logs & AI Summaries**
  - User authentication (Google Sign-In, Email/Password, Guest mode) and persistent settings via Firebase Auth & Firestore.
  - **Call Logs** drawer displaying past sessions, timestamps, durations, and AI-generated 3-point topic summaries.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Motion
- **Backend**: Node.js, Express (`server.ts`), `@google/genai` SDK
- **Auth & Persistence**: Firebase Authentication & Cloud Firestore (`firebase`)
- **Workspace & Browser APIs**: Google Drive v3 API, Web Speech API (`SpeechSynthesis` & `SpeechRecognition`), MediaRecorder API

---

## Getting Started

### 1. Prerequisites

- Node.js (v18+ recommended)
- npm

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Variables

Copy `.env.example` to `.env` and configure the required variables:

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
```

### 4. Run in Development

Starts the Express backend with Vite middleware on port `3000`:

```bash
npm run dev
```

### 5. Typecheck & Production Build

```bash
npm run lint
npm run build
npm start
```

---

## Backend API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check and API key availability status |
| `POST` | `/api/gemini/chat` | Multimodal chat with persona prompt, Drive context, and webcam frame support |
| `POST` | `/api/gemini/vision-inspect` | Real-time webcam frame inspection and OCR/spatial advice |
| `POST` | `/api/gemini/summarize-session` | Generates concise bullet-point topic summaries for Call Logs |

---

## Project Structure

```text
├── server.ts                  # Express server, Vite middleware, and Gemini API proxy routes
├── firebase-applet-config.json# Firebase client configuration
├── metadata.json              # App metadata & camera/microphone permissions
├── .env.example               # Environment variable template
└── src/
    ├── App.tsx                # Root application state & modal orchestration
    ├── types.ts               # Shared TypeScript interfaces
    ├── data/
    │   ├── personas.ts        # Persona definitions & initial Drive documents
    │   └── backgrounds.ts     # Virtual stage background presets
    ├── lib/
    │   ├── firebase.ts        # Firebase Auth, Firestore persistence, & Google OAuth token helper
    │   └── drive.ts           # Transcript formatter & Google Drive v3 multipart uploader
    ├── utils/
    │   └── audio.ts           # Speech synthesis, voice matching, speech recognition, & SoundFX
    └── components/
        ├── Header.tsx
        ├── CallLobby.tsx
        ├── PersonaSelector.tsx
        ├── VideoCallRoom.tsx
        ├── AvatarCanvas.tsx
        ├── RealisticPhotoAvatar.tsx
        ├── AvatarFace3D.tsx
        ├── AudioVisualizer.tsx
        ├── SpatialVisionHUD.tsx
        ├── LiveNotesWhiteboard.tsx
        ├── LatencyIndicator.tsx
        ├── RecordCallDriveModal.tsx
        ├── DriveModal.tsx
        ├── HumanProfileModal.tsx
        ├── SSCCoPilotModal.tsx
        ├── AuthModal.tsx
        └── UserProfileDrawer.tsx
```
