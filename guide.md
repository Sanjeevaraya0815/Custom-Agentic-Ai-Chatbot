# Telangana SSC AI Learning Companion Guide

Welcome to the **Telangana SSC AI Learning Companion**! This project is a premium, high-fidelity AI-powered educational web application designed specifically for Telangana State Board (SSC) students in Classes 1–10. 

This guide provides an overview of the features, tech stack, directory structure, and instructions to run and maintain the project.

---

## 🚀 Getting Started

### 1. Prerequisite & Key Configuration
The application relies on the Google Gemini API to power the AI Tutor, Quiz Generator, and Notes Analyzer.
1. Create a `.env.local` file in the root of the project.
2. Add your developer API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
   > [!IMPORTANT]
   > The application is optimized for the **Gemini 2.5 Flash** model (`gemini-2.5-flash`) due to rate limit and board syllabus parsing requirements.

### 2. Installation
Install the project dependencies locally:
```bash
npm install
```

### 3. Run Locally
Start the Next.js local development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## 🎨 Key Features

### 1. AI Tutor Chat (ChatGPT/Gemini Style)
- **Spacious & Decongested Layout:** Explanations are clean, separated into clear paragraphs with custom-bulleted lists, and bolded terms are styled in distinct highlight tags.
- **Segmented Pill Controls:** Toggle explanations between standard tabs (**Textbook**, **Simple**, **Real Life**, **Exam Tips**, **Key Points**) and subject-specific dynamic tabs (e.g., Vedic Math shortcut methods, Vocabulary meanings, and Important questions).
- **Smooth Animations:** Switches between tabs trigger a fluid fade-in and slide-up transition.
- **Listen Out Loud (TTS):** Integrated Text-to-Speech synthesis with built-in safety filters to read content out loud.
- **Visual lessons pathways:** Provides a 3-column difficulty-coded grid (**Beginner**, **Intermediate**, **Advanced**) of YouTube video lessons matching the active chapter.

### 2. Interactive Quiz Arena
- Generates a customized 10-question test on demand (5 MCQs, 3 Fill-in-the-Blanks, and 2 self-graded Short Answer questions) based on your selected Class, Subject, and Chapter.
- Correct answers provide conceptual feedback.
- Weak concepts are tracked and can be sent back to the AI Tutor for focused revision.

### 3. Study Material & Notes Analyzer
- Allows pasting revision notes or uploading `.txt` files.
- Extracts summary notes, core definitions, relevant formulas, and lists questions likely to appear in board exams.

### 4. Progress & Achievements Dashboard
- Tracks student engagement with **XP points**, **study streaks**, and a Recharts performance graph.
- Awards study badges stored locally in `localStorage` (e.g., "Math Genius", "Science Explorer").

---

## 🛠️ Technology Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Library:** React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS (v4)
- **Icons:** Lucide React
- **API Model:** Gemini 2.5 Flash (`@google/generative-ai`)

---

## 📁 Directory Structure

```
├── public/                 # Static SVG icons and assets
├── src/
│   ├── app/
│   │   ├── api/tutor/      # Server-side Gemini API route
│   │   ├── layout.tsx      # Permanent dark mode shell
│   │   └── page.tsx        # Dashboard entry point
│   ├── components/
│   │   ├── Sidebar.tsx           # Sidebar navigation
│   │   ├── ChatPanel.tsx         # AI Tutor chat with segmented control
│   │   ├── QuizPanel.tsx         # Question generator
│   │   ├── MaterialAnalyzer.tsx  # Document parser
│   │   └── ProgressTracker.tsx   # Achievements & gamification charts
│   ├── data/               # TS Board syllabus databases (Class 1 to 10 JSONs)
│   ├── lib/
│   │   ├── gemini.ts       # Lazy-loaded Generative AI setup
│   │   └── prompts.ts      # Structured teaching instructions & schemas
│   ├── styles/
│   │   └── globals.css     # Design system override & transition rules
│   └── types/              # Type definitions
├── .env.local              # Local keys (Ignored by Git)
├── tsconfig.json           # TS Configuration
└── guide.md                # Project documentation guide
```

---

## 🔒 Security & Git Best Practices
The repository is public. To prevent key leaks:
* The `.env.local` file is explicitly ignored in `.gitignore`. **Do not force commit this file.**
* Always keep the `.next` and `node_modules` directories in `.gitignore` to avoid pushing heavy compiled caches to Git.
