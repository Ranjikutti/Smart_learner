# 🧠 LearnX — AI-Powered Focus-Enforced E-Learning Platform

> **An intelligent web-based learning environment that uses real-time facial recognition and AI to monitor student attention, enforce focus during study sessions, and provide an integrated knowledge hub with an AI Document QA Engine.**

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

The platform also integrates **Google Gemini AI** to provide a powerful **AI Document QA Engine**, allowing students to upload text documents and ask questions directly related to their study materials. The platform includes a **YouTube-based video player** with organized playlists, a **note-taking system** with PDF export using jsPDF, and a **gamification engine** (XP and Levels) to reward sustained attention.

**Keywords:** AI Focus Detection, Eye Aspect Ratio, Face Recognition, AI Document QA, RAG, E-Learning, Drowsiness Detection, Browser Extension, Gemini AI, React.js, Vite

---

## 2. Objective

The primary objectives of the LearnX platform are:

1. **Real-Time Focus Monitoring** — Detect whether a student is focused, drowsy, or distracted using webcam-based facial landmark analysis and the Eye Aspect Ratio (EAR) algorithm.
2. **Automated Voice Alerts** — Provide real-time spoken warnings when the system detects loss of attention, closed eyes, or absence from the screen.
3. **Browser-Level Distraction Blocking** — Enforce focus beyond the application by blocking distracting websites (YouTube, Facebook, Instagram, Reddit, etc.) through a companion Chrome Extension when focus drops.
4. **AI-Powered Document QA Engine** — Allow students to upload study materials (text documents) and interact with an AI tutor that answers specific questions based strictly on the uploaded content.
5. **Integrated Knowledge Hub** — Provide a unified research interface combining AI Document QA, Wikipedia, and Google Search for comprehensive study sessions.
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
- **No Interactive Document Analysis** — Students must manually read through long PDFs or text files to find specific answers, lacking an AI assistant to query the document directly.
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
| 5 | **Manual document reading** | Time wasted manually searching for answers in large textbook documents |
| 6 | **No real-time feedback** | Students receive no immediate alert when their attention drifts |
| 7 | **No motivation mechanics** | Lack of gamification leads to reduced engagement over time |
| 8 | **No browser-level enforcement** | Even if a platform detects distraction, it cannot control what other tabs the student opens |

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

### 5.3 Integrated Knowledge Hub & AI Document QA Engine
- **AI Document QA** — Powered by Google Gemini. Students can upload text documents (e.g., textbook chapters or notes) to the backend. They can then ask specific questions, and the AI will analyze the uploaded document context to provide precise answers.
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

---

## 6. Comparison of Proposed System and Existing Methods

| Feature | Existing Systems (Udemy, Coursera) | Proposed System (LearnX) |
|---|---|---|
| **Focus Monitoring** | ❌ None | ✅ Real-time facial recognition with EAR algorithm |
| **Drowsiness Detection** | ❌ None | ✅ Eye Aspect Ratio analysis with adaptive threshold |
| **Document QA Engine** | ❌ None | ✅ Upload textbooks & ask AI questions (RAG) |
| **Voice Alerts** | ❌ None | ✅ Web Speech Synthesis with contextual messages |
| **Distraction Blocking** | ❌ None | ✅ Chrome Extension blocks social media when unfocused |
| **Research Tools** | ❌ External browser | ✅ Integrated Wikipedia + Google in-app |
| **Gamification** | ⚠️ Basic badges | ✅ Real-time XP, Levels, Focus Score |
| **Parental Control** | ❌ None | ✅ PIN-locked focus mode |

---

## 7. Advantages of Proposed System

1. **Real-Time Attention Tracking** — Actively monitors whether the student is watching, sleeping, or absent.
2. **Context-Aware Study Companion** — Students can interact with their own uploaded textbooks or study guides instead of relying on generic web searches.
3. **Proactive Voice Intervention** — Speaks to the student with contextual warnings to bring them back to focus immediately.
4. **Browser-Level Enforcement** — Distraction blocking at the browser level.
5. **All-in-One Learning Environment** — AI document tutoring, Wikipedia research, Google search, video lessons, and notes are all integrated.
6. **Gamified Motivation** — The XP and Level system turns studying into a game.

---

## 8. Block Diagram — General Architecture

*(Refer to project documentation for visual diagrams)*
The architecture consists of a React frontend interfacing with a Python Flask Backend for heavy AI tasks (like Document Context QA via Gemini API) and MediaPipe integrations, alongside a Chrome Extension for distraction blocking.

---

## 9. Required Hardware

- **Processor**: Intel Core i5 / AMD Ryzen 5 or higher
- **RAM**: 8 GB or higher
- **Webcam**: 720p or 1080p webcam for face detection
- **Internet**: Broadband connection for Gemini AI API calls and video streaming

---

## 10. Algorithm Used

### 10.1 Eye Aspect Ratio (EAR) Algorithm
The Eye Aspect Ratio calculates the vertical distance between the eye's upper and lower eyelids divided by the horizontal distance. An EAR below 0.24 for 5 consecutive frames triggers a drowsiness warning.

### 10.2 Retrieval-Augmented Generation (RAG) Concept
For the Document QA Engine, the uploaded text document is stored in the backend memory. When a query is received, the system provides the document's content as context to the Google Gemini Large Language Model, enabling it to answer questions specifically bounded by the source textbook.

---

## 11. List of Modules

1. **Focus Engine (`FocusEngine.jsx`)**: Real-time face detection, EAR calculation, and voice alerts.
2. **Focus Browser (`FocusBrowser.jsx`)**: The integrated Knowledge Hub containing the AI Document QA tab, Wikipedia, and Google Search.
3. **Backend Document QA API (`app.py`)**: Flask endpoints to upload `.txt` documents and interface with Google Gemini AI for contextual answering.
4. **Video Player & Playlist Sidebar**: Embedded video management.
5. **Notes Panel & PDF Engine**: Rich text editing with jsPDF export.
6. **Dashboard Engine**: Gamification stats tracking.
7. **Chrome Extension**: Distraction blocker daemon.

---

## 12. Implementation Stack

- **Frontend**: React.js 19, Vite 7
- **Backend**: Python 3, Flask, Google Generative AI (Gemini) SDK
- **AI Models**: face-api.js (TinyFaceDetector), Google Gemini Pro
- **Extension**: Chrome Extension Manifest V3

---

## 13. Conclusion

**LearnX** represents a significant advancement in AI-powered e-learning technology. By integrating real-time facial recognition, drowsiness detection, an AI Document QA Engine, and browser-level distraction blocking, LearnX solves the critical challenge of student engagement. The addition of the Document QA feature transforms passive reading into an active, interactive dialogue, creating a powerful, privacy-respecting, and highly effective modern learning platform.
