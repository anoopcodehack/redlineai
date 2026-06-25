# 🚨 RedlineAI — Ultra-Precision Brutalist Task Agent

Welcome to **RedlineAI**, a hyper-focused, server-intelligent task scheduler, habit gamification matrix, and crisis detection agent powered by Gemini models and Firebase Cloud infrastructure. 

Designed under a strict **Modern Brutalist Design Philosophy**, RedlineAI strips away corporate aesthetic bloat in favor of heavy borders, high-contrast displays, bold typography, and extreme responsive fluid layouts. It is built for builders who live on the edge of deadlines.

---

## ⚡ Key Highlights & Architecture

RedlineAI is a full-stack, state-synchronized engine combining React + Vite on the client with a robust Express + Node server, with native Firebase/Firestore durable storage and a built-in sandbox local storage backup layer.

```
                  ┌─────────────────────────────────┐
                  │       REDLINEAI CLIENT          │
                  │   (React + Vite + Tailwind)     │
                  └────────────────┬────────────────┘
                                   │
                    HTTP / JSON    │   Real-time Snapshot Sync
                                   ▼
  ┌─────────────────────────────────────────────────────────────────┐
  │                        EXPRESS + NODE.JS                        │
  │                      Intelligence Gateway                      │
  └───────┬────────────────────────┬────────────────────────┬───────┘
          │                        │                        │
          ▼                        ▼                        ▼
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│    GEMINI API    │     │  FIRESTORE DB    │     │ LOCAL SANDBOX    │
│  Decision Engine │     │ Durable Storage  │     │ Storage Fallback │
└──────────────────┘     └──────────────────┘     └──────────────────┘
```

---

## 🧠 Core Systems & Features

### 1. **RedlineAI Autonomous Agent Loop**
The server-side brain assesses your work schedule and habits dynamically. When you perform tasks or request audits, the agent executes up to five loops of functional optimization:
*   **Prioritize Tasks**: Re-orders task priorities dynamically based on true temporal urgency.
*   **Check Deadline Risk**: Computes danger indices on items heading for a breach.
*   **Replan Schedule**: Re-organizes timelines to avoid critical task collisions.
*   **Send Crisis Nudge**: Dispatches urgent warnings (notifications) directly to your feed.

### 2. **Sandbox Offline Resilience Helper (Redline-Lite)**
*   **Dynamic Network Fallback**: If standard API quotas are reached or high cloud congestion occurs, the engine automatically falls back to lightweight models (`gemini-3.1-flash-lite`) and local sandbox states.
*   **Safe-Sharding**: All work, check-offs, and custom notes are persisted to local storage instantly so you never lose a single keystroke.

### 3. **The Brutalist Bento-Grid Dashboard**
*   **ONTIME_RATE Tracker**: A real-time calculated health metric reflecting completed vs missed deadlines.
*   **Streak Registers**: Gamified habit trackers with streak decay rules.
*   **Critical Notice Flash**: Animated neon-red alerts that demand action when deadlines are breached. Directly click **ACKNOWLEDGE** or **WIPE ALERT** to dismiss them.

### 4. **Unified Multi-Channel Notification Drawer**
*   **Crunch Nudges Dropdown**: Quickly inspect system-wide crises from the upper topbar.
*   **Surgical Wiping**: Wipe specific system warnings individually, or perform a total system **WIPE** to clear all.
*   **Real-time Audio Dictation**: Click to dictate tasks naturally; our voice model extracts the intent, titles, deadlines, and urgency parameters instantly.

---

## 🛠️ Technology Stack & Styling

*   **Runtime**: Node.js, TypeScript, Express, Vite
*   **Database**: Firebase Firestore (real-time snapshot listeners) / LocalStorage Sandbox
*   **Authentication**: Google Firebase Auth
*   **AI SDK**: `@google/genai` TypeScript SDK
*   **Styling**: Tailwind CSS with custom fonts ("Space Grotesk" & "JetBrains Mono")
*   **Icons**: `lucide-react` (Crisp, light-weight vector representations)
*   **Animations**: Framer Motion (`motion/react`) for layout transitions and alerts

---

## 📦 Local Installation & Setup

Ensure you have Node.js (version 18 or above) installed on your system.

### 1. Clone & Set Up Directory
```bash
cd redline-ai-agent
npm install
```

### 2. Environment Variables Configuration
Create a `.env` file at the root directory:
```env
# Server Secrets
GEMINI_API_KEY=your_gemini_api_key_here

# Client/Public Configuration
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
```

### 3. Launch Development Server
```bash
npm run dev
```
Your local development server will start instantly, typically bound to `http://localhost:3000`.

### 4. Production Build & Bundling
RedlineAI uses `esbuild` to compile its TypeScript backend server into a single, self-contained, high-speed CommonJS package (`dist/server.cjs`):
```bash
npm run build
npm start
```

---

## 🛡️ Firestore Security Rules

To keep user task clusters isolated and secure, the Firestore database is protected with the following rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

---

## 🎨 Visual Identity Guidelines

We stick strictly to our branding tokens inside `src/index.css`:
*   `--off-white`: `#f5f5f4` (Stone/soft concrete background)
*   `--black`: `#000000` (Thick outer borders, deep structural cards)
*   `--red`: `#ef4444` (Crisis indices and critical alerts)
*   `--lime`: `#84cc16` (System healthy counters, check-offs, active stats)
*   `--gray`: `#737373` (Timestamp logs and metadata readouts)

*Designed with grit. Built for absolute productivity. No fluff, just results.* 🚨
