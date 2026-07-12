# Telangana SSC AI Learning Companion

Welcome to the **Telangana State SSC Board AI Learning Companion** (Classes 1–10). This application is a high-fidelity dashboard built to help school students study curriculum subjects (Mathematics, Science, Social Studies, English, Telugu, Hindi) with the help of a personalized AI tutor, dynamic quizzes, and notes analyzer.

---

## 📖 Project Documentation Guide
For a comprehensive breakdown of this project, including detailed explanations of all features, technical architecture, directory outline, and deployment instructions, please refer to the main documentation file:

👉 **[Read the complete guide here (guide.md)](./guide.md)**

--- 

## 🚀 Quick Start Instructions

1. **Clone & Install Dependencies:**
   ```bash
   npm install
   ```

2. **Configure API Credentials:**
   Create a `.env.local` file in the root folder and add your Gemini API Key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Start the Local Server:**
   ```bash
   npm run dev
   ```
   Access the dashboard at [http://localhost:3000](http://localhost:3000).

---

## 🎨 Main Features at a Glance
- **AI Tutor Chat:** ChatGPT/Gemini-style workspace with formatted markdown results, dynamic tabs (Vedic Math, vocabulary, common mistakes), text-to-speech, and YouTube video recommendations.
- **Quiz Arena:** Interactive 10-question evaluation generators with conceptual corrections and weak-concept trackers.
- **Study Material Analyzer:** Pasted note and file upload compiler for definitions, formulas, and likely board exam questions.
- **Achievements Tracker:** local badge awards, streaks, and XP charts.
