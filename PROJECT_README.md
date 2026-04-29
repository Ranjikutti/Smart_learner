# 🧠 LearnX — AI-Powered Focus-Enforced E-Learning Platform

> **An intelligent web-based learning environment that uses real-time facial recognition and AI to monitor student attention, enforce focus during study sessions, and provide an integrated knowledge hub with AI tutoring.**

---

## 📄 Table of Contents

1. [Abstract](#abstract)
2. [Objective](#objective)
3. [Existing System](#existing-system)
4. [Disadvantages of Existing System](#disadvantages-of-existing-system)
5. [Proposed System](#proposed-system)
6. [Comparison of Proposed System and Existing Methods](#comparison-of-proposed-system-and-existing-methods)
7. [Advantages of Proposed System](#advantages-of-proposed-system)
8. [Block Diagram — General Architecture](#block-diagram--general-architecture)
9. [Block Diagram — Proposed System](#block-diagram--proposed-system)
10. [Required Hardware](#required-hardware)
11. [Algorithm Used](#algorithm-used)
12. [List of Modules](#list-of-modules)
13. [Implementation](#implementation)
14. [Output Screenshots](#output-screenshots)
15. [Conclusion](#conclusion)

---

## 1. Abstract

In the era of digital education, maintaining student focus during online learning remains a critical challenge. Traditional e-learning platforms provide video content but lack mechanisms to ensure students are actively engaged. **LearnX** addresses this gap by combining **real-time facial recognition**, **Eye Aspect Ratio (EAR)-based drowsiness detection**, and **AI-powered tutoring** into a single cohesive platform.

The system uses the **face-api.js** library with a **TinyFaceDetector** model to continuously analyze the student's facial landmarks through the webcam. It calculates the Eye Aspect Ratio (EAR) to detect drowsiness (closed eyes) and monitors face presence to detect distraction (looking away or leaving). When focus drops, the system provides **real-time voice alerts** using the Web Speech Synthesis API. Additionally, a companion **Chrome Extension** acts as a **browser-level distraction blocker**, preventing access to social media and entertainment sites when the student's focus score is low.

The platform also integrates **Google Gemini AI** as an intelligent coding tutor, **Wikipedia API** for academic research, a **YouTube-based video player** with organized playlists, a **note-taking system** with PDF export using jsPDF, and a **gamification engine** (XP and Levels) to reward sustained attention.

**Keywords:** AI Focus Detection, Eye Aspect Ratio, Face Recognition, E-Learning, Drowsiness Detection, Browser Extension, Gemini AI, React.js, Vite

---

## 2. Objective

The primary objectives of the LearnX platform are:

1. **Real-Time Focus Monitoring** — Detect whether a student is focused, drowsy, or distracted using webcam-based facial landmark analysis and the Eye Aspect Ratio (EAR) algorithm.

2. **Automated Voice Alerts** — Provide real-time spoken warnings when the system detects loss of attention, closed eyes, or absence from the screen.

3. **Browser-Level Distraction Blocking** — Enforce focus beyond the application by blocking distracting websites (YouTube, Facebook, Instagram, Reddit, etc.) through a companion Chrome Extension when focus drops.

4. **AI-Powered Learning Assistant** — Integrate Google Gemini AI as an intelligent coding tutor that provides optimized code snippets with explanations in response to student queries.

5. **Integrated Knowledge Hub** — Provide a unified research interface combining AI Tutor, Wikipedia, and Google Search for comprehensive study sessions.

6. **Gamification & Engagement** — Motivate students through an XP-based leveling system that rewards sustained focus, turning the learning process into an engaging experience.

7. **Study Material Management** — Allow administrators to add YouTube-based video lessons with organized playlists, category tags, and official study notes.

8. **Note-Taking & PDF Export** — Enable students to take personal notes alongside official study material and export them as professionally formatted PDF documents.

9. **Secure Session Control** — Protect the focus tracking system with a PIN-based authentication modal, preventing unauthorized disabling of the AI monitoring.

---

## 3. Existing System

Current e-learning platforms such as **Udemy, Coursera, Khan Academy**, and **YouTube Learning** operate primarily as content delivery systems. The existing approach includes:

- **Passive Video Streaming** — Students watch pre-recorded or live video lectures without any mechanism to verify active engagement.
- **Manual Self-Assessment** — Learning progress is measured solely through quizzes and assignments completed after the lecture, not during.
- **No Real-Time Monitoring** — There is no system to detect whether the student is actually watching, has fallen asleep, or has switched to a different tab.
- **Separate Research Tools** — Students must manually switch between the learning platform, search engines, Wikipedia, and AI chatbots to research topics.
- **No Distraction Prevention** — Students have unrestricted access to social media and entertainment sites during study sessions.
- **No Gamification** — Most platforms lack real-time reward mechanisms to motivate continuous engagement.

---

## 4. Disadvantages of Existing System

| # | Disadvantage | Impact |
|---|---|---|
| 1 | **No attention monitoring** | Students can leave videos playing without watching, leading to false completion metrics |
| 2 | **No drowsiness detection** | Students falling asleep during long lectures go unnoticed |
| 3 | **Tab switching is untracked** | Students freely browse social media or entertainment during lectures |
| 4 | **Fragmented learning workflow** | Switching between video player, notes app, AI chatbot, and browser disrupts focus |
| 5 | **No real-time feedback** | Students receive no immediate alert when their attention drifts |
| 6 | **No motivation mechanics** | Lack of gamification leads to reduced engagement over time |
| 7 | **No browser-level enforcement** | Even if a platform detects distraction, it cannot control what other tabs the student opens |
| 8 | **Notes are disconnected** | Students use separate note-taking apps, making revision harder |
| 9 | **No parental/admin control** | No mechanism for instructors or parents to prevent students from disabling monitoring |

---

## 5. Proposed System

**LearnX** is a unified, AI-driven e-learning platform that solves every limitation of existing systems through the following integrated subsystems:

### 5.1 AI Focus Engine (Core)
- Uses **face-api.js** with the **TinyFaceDetector** CNN model to detect faces in real-time via the webcam.
- Extracts **68 facial landmarks** using the **faceLandmark68Net** model.
- Calculates the **Eye Aspect Ratio (EAR)** from the 6 key eye landmark points to detect drowsiness.
- Maintains a rolling average of EAR values over 10 frames for noise reduction.
- Detects three critical states: **FOCUSED**, **WARNING** (drowsy/eyes closing), and **DISTRACTED** (face absent).
- Delivers **voice alerts** via the Web Speech Synthesis API with human-like pacing.

### 5.2 Browser Distraction Blocker (Extension)
- A **Chrome Extension (Manifest V3)** that communicates with the web app via `postMessage` and `chrome.runtime.sendMessage`.
- Monitors active tabs and URL changes in real-time.
- When focus status is WARNING/DISTRACTED, it **blocks** access to a blacklist of sites (YouTube, Facebook, Twitter, Instagram, Netflix, Reddit, TikTok).
- Injects a full-screen "FOCUS LOCK" overlay on blocked sites.

### 5.3 Integrated Knowledge Hub (Focus Browser)
- **AI Tutor** — Powered by Google Gemini Pro, acts as a senior coding tutor providing code snippets with markdown-formatted explanations.
- **Wikipedia Reader** — Full Wikipedia API integration with search results and in-app article reading.
- **Google Search** — Embedded Google search via iframe for quick lookups.

### 5.4 Video Learning System
- **YouTube Player** — Embedded YouTube player with autoplay, supporting any YouTube video URL.
- **Playlist Sidebar** — Videos organized by playlist/topic with search filtering, folder-based navigation, and thumbnails.

### 5.5 Note-Taking & PDF Export
- **Official Notes** — Pre-loaded study material displayed as formatted paragraphs.
- **Personal Notes** — Rich text editor with auto-save to localStorage.
- **PDF Export** — One-click export of either official or personal notes using jsPDF with professional formatting.

### 5.6 Gamification Engine
- **Focus Score** (0-100%) — Real-time percentage calculated from the attention tracking algorithm.
- **XP System** — Earns XP points when focus score > 70% and tracking is active.
- **Level System** — Every 500 XP advances to the next level.
- **Dashboard** — Visual stats panel showing Level, XP, Total Minutes, and Average Focus.

### 5.7 Admin Content Management
- Form-based interface to add new videos with Title, YouTube URL, Playlist/Topic, Category Tag, and Study Material.
- Content stored in localStorage with seed data fallback.

### 5.8 PIN-Secured Focus Lock
- Disabling focus tracking requires entering a 4-digit PIN via a secure modal.
- Prevents students from turning off monitoring without authorization.

---

## 6. Comparison of Proposed System and Existing Methods

| Feature | Existing Systems (Udemy, Coursera, etc.) | Proposed System (LearnX) |
|---|---|---|
| **Focus Monitoring** | ❌ None | ✅ Real-time facial recognition with EAR algorithm |
| **Drowsiness Detection** | ❌ None | ✅ Eye Aspect Ratio analysis with adaptive threshold |
| **Voice Alerts** | ❌ None | ✅ Web Speech Synthesis with contextual messages |
| **Distraction Blocking** | ❌ None | ✅ Chrome Extension blocks social media when unfocused |
| **AI Tutor** | ❌ Separate tool (ChatGPT) | ✅ Built-in Gemini AI coding tutor |
| **Research Tools** | ❌ External browser | ✅ Integrated Wikipedia + Google in-app |
| **Video Player** | ✅ Built-in | ✅ YouTube embed with playlist management |
| **Notes System** | ❌ External apps | ✅ Official + Personal notes with PDF export |
| **Gamification** | ⚠️ Basic badges | ✅ Real-time XP, Levels, Focus Score |
| **Admin Management** | ✅ Instructor dashboard | ✅ Admin Studio with video & notes management |
| **Parental Control** | ❌ None | ✅ PIN-locked focus mode |
| **Offline Capability** | ❌ Requires internet | ⚠️ Core features work offline (localStorage) |
| **Cost** | 💰 Paid subscriptions | ✅ Free / Open-source |

---

## 7. Advantages of Proposed System

1. **Real-Time Attention Tracking** — Unlike any existing e-learning platform, LearnX actively monitors whether the student is watching, sleeping, or absent using computer vision.

2. **Proactive Voice Intervention** — The system doesn't just track data passively; it speaks to the student with contextual warnings to bring them back to focus immediately.

3. **Browser-Level Enforcement** — The companion Chrome Extension provides distraction blocking at the browser level, something no existing LMS offers.

4. **All-in-One Learning Environment** — Students never need to leave the platform. AI tutoring, Wikipedia research, Google search, video lessons, and notes are all integrated.

5. **Gamified Motivation** — The XP and Level system turns studying into a game, providing continuous motivation.

6. **Professional PDF Export** — Students can export their study notes with one click, creating revision-ready documents.

7. **Zero Server Dependency** — The entire application runs client-side with localStorage, eliminating the need for a backend server for core functionality.

8. **Privacy-First Design** — All face detection processing happens locally in the browser. No video or facial data is ever transmitted to any server.

9. **PIN-Based Security** — Parents/instructors can set a PIN to prevent students from disabling the focus monitoring system.

10. **Open-Source & Extensible** — Built with React.js and Vite, the platform is fully customizable and extensible.

---

## 8. Block Diagram — General Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        LearnX Platform                              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│   ┌──────────┐    ┌──────────────┐    ┌──────────────────────────┐  │
│   │  User    │───▶│   Browser    │───▶│   React.js Application   │  │
│   │ (Student)│    │  (Chrome)    │    │      (Vite + React)      │  │
│   └──────────┘    └──────┬───────┘    └────────────┬─────────────┘  │
│                          │                         │                │
│                ┌─────────▼─────────┐    ┌──────────▼──────────┐     │
│                │  LearnX Chrome    │    │    Core Modules      │     │
│                │    Extension      │    │                      │     │
│                │ ┌───────────────┐ │    │ ┌──────────────────┐ │     │
│                │ │ content.js    │ │◀──▶│ │  Focus Engine    │ │     │
│                │ │ (Handshake)   │ │    │ │  (face-api.js)   │ │     │
│                │ ├───────────────┤ │    │ ├──────────────────┤ │     │
│                │ │ background.js │ │    │ │  Focus Browser   │ │     │
│                │ │ (Site Blocker)│ │    │ │  (Gemini AI)     │ │     │
│                │ └───────────────┘ │    │ ├──────────────────┤ │     │
│                └───────────────────┘    │ │  Video Player    │ │     │
│                                         │ ├──────────────────┤ │     │
│                                         │ │  Notes + PDF     │ │     │
│                                         │ ├──────────────────┤ │     │
│                                         │ │  Gamification    │ │     │
│                                         │ └──────────────────┘ │     │
│                                         └─────────────────────┘     │
│                                                                     │
│   ┌─────────────────────────────────────────────────────────────┐   │
│   │                    External APIs                            │   │
│   │  ┌────────────┐  ┌──────────────┐  ┌────────────────────┐  │   │
│   │  │ Gemini AI  │  │ Wikipedia    │  │ YouTube Embed API  │  │   │
│   │  │ (Google)   │  │ REST API     │  │                    │  │   │
│   │  └────────────┘  └──────────────┘  └────────────────────┘  │   │
│   └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│   ┌─────────────────────────────────────────────────────────────┐   │
│   │                    Data Storage                             │   │
│   │              localStorage (Client-Side)                     │   │
│   │  ┌────────────────┐  ┌──────────────────────────────────┐  │   │
│   │  │ learnx-content │  │ learnx-user-notes               │  │   │
│   │  │ (Video Library)│  │ (Personal Study Notes)           │  │   │
│   │  └────────────────┘  └──────────────────────────────────┘  │   │
│   └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 9. Block Diagram — Proposed System (Focus Engine Flow)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    AI FOCUS ENGINE — DATA FLOW                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌──────────┐     ┌──────────────────┐     ┌────────────────────────┐  │
│  │  WEBCAM  │────▶│  Video Stream    │────▶│  TinyFaceDetector      │  │
│  │ (Camera) │     │  (getUserMedia)  │     │  (CNN Model)           │  │
│  └──────────┘     └──────────────────┘     └───────────┬────────────┘  │
│                                                        │               │
│                                            ┌───────────▼────────────┐  │
│                                            │  Face Detected?        │  │
│                                            └───┬──────────────┬─────┘  │
│                                                │              │        │
│                                      YES ◀─────┘              └─▶ NO  │
│                                                │                  │    │
│                              ┌─────────────────▼───┐    ┌────────▼──┐ │
│                              │  68 Facial Landmarks│    │ lostFrames│ │
│                              │  (faceLandmark68Net)│    │    ++     │ │
│                              └─────────┬───────────┘    └────┬──────┘ │
│                                        │                     │        │
│                              ┌─────────▼───────────┐         │        │
│                              │  Extract Eye Points  │         │        │
│                              │  Left Eye (6 pts)    │         │        │
│                              │  Right Eye (6 pts)   │         │        │
│                              └─────────┬───────────┘         │        │
│                                        │                     │        │
│                              ┌─────────▼───────────┐         │        │
│                              │  Calculate EAR       │         │        │
│                              │                      │         │        │
│                              │  EAR = (A+B) / (2*C) │        │        │
│                              │  A = |P2-P6|         │         │        │
│                              │  B = |P3-P5|         │         │        │
│                              │  C = |P1-P4|         │         │        │
│                              └─────────┬───────────┘         │        │
│                                        │                     │        │
│                              ┌─────────▼───────────┐         │        │
│                              │  Rolling Average     │         │        │
│                              │  (Last 10 frames)    │         │        │
│                              └───┬─────────────┬───┘         │        │
│                                  │             │             │        │
│               EAR ≥ 0.24 ◀──────┘             └──▶ EAR < 0.24       │
│                    │                                │         │        │
│          ┌─────────▼────────┐            ┌──────────▼──────┐  │        │
│          │    FOCUSED       │            │    WARNING      │  │        │
│          │  attention +0.4  │            │ attention -1.5  │  │        │
│          │  closedFrames=0  │            │ closedFrames++  │  │        │
│          └─────────┬────────┘            └──────┬──────────┘  │        │
│                    │                            │             │        │
│                    │           ┌────────────────┘      ┌──────▼──────┐ │
│                    │           │ closedFrames > 5      │ lostFrames  │ │
│                    │           │                       │    > 6      │ │
│                    │           ▼                       └──────┬──────┘ │
│                    │    ┌──────────────┐                      │        │
│                    │    │ Voice Alert  │               ┌──────▼──────┐ │
│                    │    │ "Wake up!"   │               │  DISTRACTED │ │
│                    │    └──────────────┘               │ Voice Alert │ │
│                    │                                   │ "Come back!"│ │
│                    │                                   └──────┬──────┘ │
│                    │                                          │        │
│          ┌─────────▼──────────────────────────────────────────▼──────┐ │
│          │              UPDATE FOCUS SCORE (0-100%)                  │ │
│          │         Score > 70% && Tracking ON → XP + 1              │ │
│          └──────────────────────┬────────────────────────────────────┘ │
│                                 │                                      │
│                    ┌────────────▼─────────────┐                        │
│                    │  Send Status to Chrome   │                        │
│                    │  Extension via postMsg   │                        │
│                    │  → content.js → bg.js    │                        │
│                    │  → Block distracting     │                        │
│                    │    sites if unfocused     │                        │
│                    └──────────────────────────┘                        │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 10. Required Hardware

| Component | Minimum Requirement | Recommended |
|---|---|---|
| **Processor** | Intel Core i3 / AMD Ryzen 3 | Intel Core i5 / AMD Ryzen 5 or higher |
| **RAM** | 4 GB | 8 GB or higher |
| **Webcam** | 720p (HD) built-in or USB webcam | 1080p webcam for better face detection accuracy |
| **Display** | 1366 × 768 resolution | 1920 × 1080 (Full HD) |
| **Storage** | 500 MB free space | 1 GB free space |
| **Internet** | Broadband connection (for API calls) | 10+ Mbps for smooth video streaming |
| **Browser** | Google Chrome (v100+) | Latest Google Chrome (required for Extension) |
| **Audio** | Built-in speakers or headphones | Required for voice alerts |
| **Operating System** | Windows 10 / macOS 10.15 / Linux | Windows 11 / macOS 13+ |

### Software Requirements

| Software | Version | Purpose |
|---|---|---|
| **Node.js** | v18.0+ | JavaScript runtime for development |
| **npm** | v9.0+ | Package manager |
| **Vite** | v7.0+ | Build tool and dev server |
| **React.js** | v19.0+ | UI framework |
| **Google Chrome** | v100+ | Browser with Extension support |
| **face-api.js** | v0.22.2 | Face detection and landmark extraction |
| **Google Gemini API** | Latest | AI coding tutor |
| **jsPDF** | v3.0+ | PDF document generation |

---

## 11. Algorithm Used

### 11.1 Eye Aspect Ratio (EAR) Algorithm

The **Eye Aspect Ratio (EAR)** is the core algorithm used for drowsiness and blink detection. It was originally proposed by Soukupová and Čech (2016).

#### How It Works

Each eye is represented by **6 landmark points** (P1 to P6):

```
        P2    P3
   P1              P4
        P6    P5
```

The EAR formula is:

```
EAR = (|P2 - P6| + |P3 - P5|) / (2 × |P1 - P4|)
```

Where:
- **|P2 - P6|** and **|P3 - P5|** = Vertical distances (eye height)
- **|P1 - P4|** = Horizontal distance (eye width)

#### Interpretation

| EAR Value | State | Action |
|---|---|---|
| **≥ 0.24** | Eyes Open (FOCUSED) | Attention score increases (+0.4) |
| **< 0.24** | Eyes Closing (WARNING) | Attention score decreases (-1.5) |
| **< 0.24 for 5+ frames** | Eyes Closed (SLEEP) | Voice alert: "Wake up!" |

#### Adaptive Averaging

To reduce noise from natural blinks, the system maintains a **rolling average** of the last 10 EAR measurements. Only sustained low EAR values trigger the drowsiness alert, filtering out normal blinks which typically last 1-2 frames.

### 11.2 Face Presence Detection Algorithm

```
if (no face detected for 6+ consecutive frames):
    status = DISTRACTED
    attention -= 1
    voice_alert("You left the screen")
else:
    lostFrames = 0
    proceed to EAR calculation
```

### 11.3 TinyFaceDetector (CNN Model)

The face detection uses the **TinyFaceDetector** model from face-api.js, a lightweight Convolutional Neural Network optimized for real-time browser execution:
- Input: Video frames from webcam (640×480)
- Detection interval: 400ms
- Score threshold: 0.25 (minimum confidence)
- Output: Bounding box + 68 facial landmarks

---

## 12. List of Modules

### Module 1: Focus Engine (`FocusEngine.jsx`)
- Real-time face detection via webcam using face-api.js
- EAR-based drowsiness detection
- Three-state classification: FOCUSED, WARNING, DISTRACTED
- Voice alert system using Web Speech Synthesis API
- Camera preview toggle for debugging

### Module 2: Focus Browser (`FocusBrowser.jsx`)
- AI Tutor powered by Google Gemini Pro
- Wikipedia API search and in-app article reader
- Embedded Google Search via iframe
- Tab-based engine switcher (AI / Wiki / Google)
- Markdown rendering for AI responses (via react-markdown)

### Module 3: Video Player (`Player.jsx`)
- YouTube video embedding with autoplay
- Extracts video ID from YouTube URLs
- Responsive full-width player

### Module 4: Playlist Sidebar (`PlaylistSidebar.jsx`)
- Folder-based navigation grouped by playlist name
- Search/filter functionality
- YouTube thumbnail previews
- Expandable/collapsible playlist folders

### Module 5: Notes Panel (`NotesPanel.jsx`)
- Official study material viewer (admin-created content)
- Personal notes editor with auto-save to localStorage
- PDF export using jsPDF with formatted headers and content
- Tab switcher between Study Material and My Notes

### Module 6: Dashboard (`Dashboard.jsx`)
- Stats display: Level, XP, Total Minutes, Average Focus %
- Real-time data from the gamification engine

### Module 7: Admin Studio (`Admin.jsx`)
- Form to add new video content (Title, URL, Playlist, Category, Notes)
- Saves to localStorage
- Study material supports multi-paragraph notes

### Module 8: PIN Modal (`PinModal.jsx`)
- Secure modal requiring a PIN to disable focus tracking
- Input validation with error feedback
- Animation effects for UI polish

### Module 9: Extension Check (`ExtensionCheck.jsx`)
- Verifies the LearnX Chrome Extension is installed
- Uses DOM attribute detection (`data-learnx-extension`)
- Shows installation prompt if extension is missing

### Module 10: Chrome Extension (LearnX Focus Enforcer)
- **content.js** — Stamps the page with `data-learnx-extension` attribute and relays focus status from the web app to the background worker
- **background.js** — Monitors active tabs and blocks distracting sites (YouTube, Facebook, Twitter, Instagram, Netflix, Reddit, TikTok) when focus status is not FOCUSED
- **manifest.json** — Chrome Extension Manifest V3 configuration

### Module 11: Feed Page (`Feed.jsx`)
- Main learning interface combining Player + Playlist + Notes
- Mode toggle: LearnX Player ↔ Web Browser (Focus Browser)
- Focus Mode ON/OFF toggle with visual indicator

### Module 12: App Shell (`App.jsx`)
- Root component managing global state
- Navigation bar (Feed, Dashboard, Admin)
- Gamification state management (XP, Level, Focus Score)
- PIN modal integration for secure toggle

---

## 13. Implementation

### 13.1 Technology Stack

| Layer | Technology |
|---|---|
| **Frontend Framework** | React.js 19 (with Hooks) |
| **Build Tool** | Vite 7 |
| **Face Detection** | face-api.js (TinyFaceDetector + faceLandmark68Net) |
| **AI Engine** | Google Gemini Pro (via @google/generative-ai SDK) |
| **PDF Generation** | jsPDF 3.0 |
| **Markdown Rendering** | react-markdown 10 |
| **Routing** | react-router-dom 7 |
| **Voice Alerts** | Web Speech Synthesis API (built into browsers) |
| **Camera Access** | MediaDevices.getUserMedia API |
| **Data Storage** | localStorage (client-side) |
| **Extension** | Chrome Extension Manifest V3 |
| **Styling** | CSS3 with glassmorphism effects |

### 13.2 Project Structure

```
focus-web-app/
├── index.html                  # Entry point
├── package.json                # Dependencies & scripts
├── vite.config.js              # Vite configuration
├── src/
│   ├── main.jsx                # React entry point
│   ├── App.jsx                 # Root component (state management)
│   ├── App.css                 # Global styles
│   ├── index.css               # Base styles
│   ├── components/
│   │   ├── FocusEngine.jsx     # AI focus tracking (face-api.js + EAR)
│   │   ├── FocusBrowser.jsx    # Knowledge Hub (Gemini + Wiki + Google)
│   │   ├── Player.jsx          # YouTube video player
│   │   ├── PlaylistSidebar.jsx # Video library with folders
│   │   ├── NotesPanel.jsx      # Notes viewer + PDF export
│   │   ├── PinModal.jsx        # PIN authentication modal
│   │   └── ExtensionCheck.jsx  # Extension verification gate
│   ├── pages/
│   │   ├── Feed.jsx            # Main learning interface
│   │   ├── Dashboard.jsx       # Stats & gamification display
│   │   └── Admin.jsx           # Content management form
│   └── data/
│       └── seedContent.js      # Default video content data
├── learnx-extension/
│   ├── manifest.json           # Chrome Extension config (Manifest V3)
│   ├── content.js              # Page injection & message relay
│   └── background.js           # Tab monitoring & site blocker
└── screenshots/                # Application screenshots
```

### 13.3 Installation & Setup

```bash
# 1. Clone the repository
git clone https://github.com/your-repo/focus-web-app.git
cd focus-web-app

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev

# 4. Open in browser
# Navigate to http://localhost:5173/
```

### 13.4 Chrome Extension Installation

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer Mode** (toggle in top-right)
3. Click **"Load unpacked"**
4. Select the `learnx-extension/` folder from the project
5. The extension icon will appear in the toolbar
6. Refresh the LearnX web app — it should now load fully

---

## 14. Output Screenshots

### 14.1 Extension Check Screen
*The initial security gate — verifies the LearnX Chrome Extension is installed before allowing access.*

![Extension Check Screen](./screenshots/01_extension_check.png)

---

### 14.2 Feed Page — LearnX Player with Study Material
*The main learning interface showing the YouTube video player, playlist sidebar with folder navigation, and study notes panel with PDF export.*

![Feed Page - Player View](./screenshots/02_feed_player.png)

---

### 14.3 Dashboard — Learning Statistics
*Gamification dashboard showing Level, XP, Total Minutes studied, and Average Focus percentage.*

![Dashboard Page](./screenshots/03_dashboard.png)

---

### 14.4 Admin Studio — Content Management
*Administrative interface for adding new video lessons with title, YouTube URL, playlist/topic, category tag, and study material content.*

![Admin Studio](./screenshots/04_admin_studio.png)

---

### 14.5 Focus Browser — AI Knowledge Hub
*The integrated knowledge hub with AI Tutor (Gemini), Wikipedia, and Google search tabs for distraction-free research.*

![Focus Browser](./screenshots/05_focus_browser.png)

---

### 14.6 Feed Page — Video Player with Notes
*The complete feed view showing video playback, playlist library, and notes panel with Study Material and My Notes tabs.*

![Feed with Notes](./screenshots/06_feed_with_notes.png)

---

## 15. Conclusion

**LearnX** represents a significant advancement in AI-powered e-learning technology. By integrating real-time facial recognition, Eye Aspect Ratio (EAR)-based drowsiness detection, browser-level distraction blocking, and an AI-powered tutoring system into a single cohesive platform, LearnX addresses the critical challenge of student engagement in online education.

### Key Achievements:

1. **Real-time focus monitoring** using computer vision running entirely in the browser with zero server dependency for privacy.
2. **Intelligent drowsiness detection** using the scientifically validated EAR algorithm with adaptive averaging for accuracy.
3. **Proactive intervention** through voice alerts that immediately re-engage distracted students.
4. **Browser-level enforcement** via a Chrome Extension that blocks distracting websites based on real-time focus data.
5. **Integrated learning ecosystem** combining video lessons, AI tutoring, Wikipedia research, and note-taking in one platform.
6. **Gamification mechanics** (XP, Levels, Focus Score) that motivate sustained engagement.
7. **Privacy-first design** with all face detection processing done locally — no facial data leaves the student's device.

### Future Enhancements:

- **Emotion Recognition** — Detect boredom, confusion, and frustration to adapt content delivery.
- **Multi-Face Detection** — Support classroom environments monitoring multiple students simultaneously.
- **Analytics Dashboard** — Long-term study pattern analysis with graphs and heatmaps.
- **Cloud Sync** — Firebase/Supabase integration for cross-device data synchronization.
- **Mobile App** — React Native version for mobile learning with front-camera focus tracking.
- **LMS Integration** — SCORM/xAPI standards for integration with existing Learning Management Systems.

LearnX proves that combining modern web technologies (React.js, Vite), computer vision (face-api.js), and generative AI (Google Gemini) can create a powerful, privacy-respecting, and highly effective learning platform that keeps students truly engaged.

---

> **Developed with ❤️ using React.js, Vite, face-api.js, Google Gemini AI, and jsPDF**

---
