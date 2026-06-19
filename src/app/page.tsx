"use client";

import React, { useState, useEffect } from "react";
import { 
  ChevronDown,
  Sun,
  Moon
} from "lucide-react";

// Import components
import Sidebar from "@/components/Sidebar";
import ChatPanel from "@/components/ChatPanel";
import QuizPanel from "@/components/QuizPanel";
import MaterialAnalyzer from "@/components/MaterialAnalyzer";
import ProgressTracker from "@/components/ProgressTracker";

// Import syllabus data
import class1 from "@/data/class1.json";
import class2 from "@/data/class2.json";
import class3 from "@/data/class3.json";
import class4 from "@/data/class4.json";
import class5 from "@/data/class5.json";
import class6 from "@/data/class6.json";
import class7 from "@/data/class7.json";
import class8 from "@/data/class8.json";
import class9 from "@/data/class9.json";
import class10 from "@/data/class10.json";

const syllabusData: { [key: number]: any } = {
  1: class1,
  2: class2,
  3: class3,
  4: class4,
  5: class5,
  6: class6,
  7: class7,
  8: class8,
  9: class9,
  10: class10
};

const avatarList = [
  { name: "Smart Owl", emoji: "🦉" },
  { name: "Wise Elephant", emoji: "🐘" },
  { name: "Explorer Monkey", emoji: "🐒" },
  { name: "Clever Fox", emoji: "🦊" }
];

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState<string>("chat");
  const [selectedClass, setSelectedClass] = useState<number>(10);
  const [subject, setSubject] = useState<string>("Science");
  const [chapter, setChapter] = useState<string>("Nutrition");
  const [language, setLanguage] = useState<string>("English");
  const [avatar, setAvatar] = useState<string>("Smart Owl");
  
  // Dark mode is permanently enabled

  // Gamification States (loaded from localStorage)
  const [streak, setStreak] = useState<number>(1);
  const [xp, setXp] = useState<number>(50);
  const [quizzesCount, setQuizzesCount] = useState<number>(0);
  const [mathPassed, setMathPassed] = useState<number>(0);
  const [sciencePassed, setSciencePassed] = useState<number>(0);
  const [notesAnalyzed, setNotesAnalyzed] = useState<number>(0);
  const [historyScores, setHistoryScores] = useState<{ date: string; score: number }[]>([]);

  // Load stats from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedXp = localStorage.getItem("ssc_companion_xp");
      const storedStreak = localStorage.getItem("ssc_companion_streak");
      const storedLastDate = localStorage.getItem("ssc_companion_last_date");
      const storedQuizzesCount = localStorage.getItem("ssc_companion_quizzes_count");
      const storedMathPassed = localStorage.getItem("ssc_companion_math_passed");
      const storedSciencePassed = localStorage.getItem("ssc_companion_science_passed");
      const storedNotesAnalyzed = localStorage.getItem("ssc_companion_notes_analyzed");
      const storedHistoryScores = localStorage.getItem("ssc_companion_history_scores");
      const storedAvatar = localStorage.getItem("ssc_companion_avatar");
      const storedClass = localStorage.getItem("ssc_companion_class");
      const storedSubject = localStorage.getItem("ssc_companion_subject");
      const storedLanguage = localStorage.getItem("ssc_companion_language");
      
      // Theme: Force dark mode permanently
      document.documentElement.classList.add("dark");

      if (storedXp) setXp(parseInt(storedXp, 10));
      if (storedQuizzesCount) setQuizzesCount(parseInt(storedQuizzesCount, 10));
      if (storedMathPassed) setMathPassed(parseInt(storedMathPassed, 10));
      if (storedSciencePassed) setSciencePassed(parseInt(storedSciencePassed, 10));
      if (storedNotesAnalyzed) setNotesAnalyzed(parseInt(storedNotesAnalyzed, 10));
      if (storedAvatar) setAvatar(storedAvatar);
      if (storedClass) setSelectedClass(parseInt(storedClass, 10));
      if (storedSubject) setSubject(storedSubject);
      if (storedLanguage) setLanguage(storedLanguage);

      if (storedHistoryScores) {
        try {
          setHistoryScores(JSON.parse(storedHistoryScores));
        } catch (e) {
          console.error(e);
        }
      }

      // Streak calculation
      if (storedStreak && storedLastDate) {
        const streakVal = parseInt(storedStreak, 10);
        const lastDate = new Date(storedLastDate);
        const today = new Date();
        
        const diffTime = Math.abs(today.getTime() - lastDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays <= 1) {
          setStreak(streakVal);
        } else {
          setStreak(1);
        }
      } else {
        setStreak(1);
      }
    }
  }, []);

  // Update chapter lists when Class or Subject changes
  useEffect(() => {
    const syllabus = syllabusData[selectedClass];
    if (syllabus && syllabus.subjects && syllabus.subjects[subject]) {
      const chapters = syllabus.subjects[subject].chapters;
      if (chapters && chapters.length > 0) {
        setChapter(chapters[0]);
      } else {
        setChapter("");
      }
    } else {
      setChapter("");
    }

    localStorage.setItem("ssc_companion_class", selectedClass.toString());
    localStorage.setItem("ssc_companion_subject", subject);
  }, [selectedClass, subject]);

  useEffect(() => {
    localStorage.setItem("ssc_companion_language", language);
  }, [language]);

  // toggleTheme removed (permanently dark)

  const updateStudyDateAndStreak = () => {
    const todayStr = new Date().toDateString();
    const storedLastDate = localStorage.getItem("ssc_companion_last_date");

    if (storedLastDate !== todayStr) {
      const newStreak = storedLastDate === new Date(Date.now() - 86400000).toDateString() 
        ? streak + 1 
        : 1;
      
      setStreak(newStreak);
      localStorage.setItem("ssc_companion_streak", newStreak.toString());
      localStorage.setItem("ssc_companion_last_date", todayStr);
    }
  };

  const incrementXp = (amount: number) => {
    const newXp = xp + amount;
    setXp(newXp);
    localStorage.setItem("ssc_companion_xp", newXp.toString());
    updateStudyDateAndStreak();
  };

  const handleQuizComplete = (score: number) => {
    const newCount = quizzesCount + 1;
    setQuizzesCount(newCount);
    localStorage.setItem("ssc_companion_quizzes_count", newCount.toString());

    const earnedXp = score * 10;
    incrementXp(earnedXp);

    if (subject === "Mathematics" && score >= 8) {
      const newMath = mathPassed + 1;
      setMathPassed(newMath);
      localStorage.setItem("ssc_companion_math_passed", newMath.toString());
    }

    if (subject === "Science" && score >= 8) {
      const newScience = sciencePassed + 1;
      setSciencePassed(newScience);
      localStorage.setItem("ssc_companion_science_passed", newScience.toString());
    }

    const newScore = { date: new Date().toLocaleDateString([], { month: "short", day: "numeric" }), score };
    const updatedHistory = [...historyScores, newScore].slice(-10);
    setHistoryScores(updatedHistory);
    localStorage.setItem("ssc_companion_history_scores", JSON.stringify(updatedHistory));
  };

  const handleExplainWeakConcept = (conceptQuery: string) => {
    setActiveTab("chat");
  };

  const handleNotesAnalyzed = () => {
    const newCount = notesAnalyzed + 1;
    setNotesAnalyzed(newCount);
    localStorage.setItem("ssc_companion_notes_analyzed", newCount.toString());
    incrementXp(25);
  };

  const handleAvatarChange = (avatarName: string) => {
    setAvatar(avatarName);
    localStorage.setItem("ssc_companion_avatar", avatarName);
  };

  const getActiveChapters = () => {
    const syllabus = syllabusData[selectedClass];
    if (syllabus && syllabus.subjects && syllabus.subjects[subject]) {
      return syllabus.subjects[subject].chapters;
    }
    return [];
  };

  const selectedAvatar = avatarList.find(a => a.name === avatar) || avatarList[0];

  return (
    <div className="flex h-screen overflow-hidden bg-white dark:bg-zinc-950">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        streak={streak} 
        selectedClass={selectedClass}
        subject={subject}
      />

      {/* Main Content Pane */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header - Model Selector Bar */}
        <header className="h-16 bg-white dark:bg-zinc-950 border-b border-zinc-100 dark:border-zinc-900 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center space-x-2">
            {/* Custom Class Selector */}
            <div className="relative flex items-center">
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(parseInt(e.target.value, 10))}
                className="appearance-none pl-3 pr-8 py-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-full text-xs font-bold text-zinc-800 dark:text-zinc-200 focus:outline-none cursor-pointer hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
              >
                {[...Array(10)].map((_, i) => (
                  <option key={i + 1} value={i + 1}>Class {i + 1}</option>
                ))}
              </select>
              <ChevronDown className="h-3.5 w-3.5 text-zinc-400 absolute right-2.5 pointer-events-none" />
            </div>

            <span className="text-zinc-300 dark:text-zinc-800">/</span>

            {/* Custom Subject Selector */}
            <div className="relative flex items-center">
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="appearance-none pl-3 pr-8 py-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-full text-xs font-bold text-zinc-800 dark:text-zinc-200 focus:outline-none cursor-pointer hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
              >
                {["Mathematics", "Science", "Social Studies", "English", "Telugu", "Hindi"].map((sub) => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
              <ChevronDown className="h-3.5 w-3.5 text-zinc-400 absolute right-2.5 pointer-events-none" />
            </div>

            <span className="text-zinc-300 dark:text-zinc-800">/</span>

            {/* Custom Chapter Selector */}
            <div className="relative flex items-center">
              <select
                value={chapter}
                onChange={(e) => setChapter(e.target.value)}
                className="appearance-none pl-3 pr-8 py-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-full text-xs font-bold text-zinc-850 dark:text-zinc-250 focus:outline-none cursor-pointer hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors max-w-[170px] truncate"
              >
                {getActiveChapters().map((ch: string) => (
                  <option key={ch} value={ch}>{ch}</option>
                ))}
              </select>
              <ChevronDown className="h-3.5 w-3.5 text-zinc-400 absolute right-2.5 pointer-events-none" />
            </div>

            <span className="text-zinc-300 dark:text-zinc-800">/</span>

            {/* Custom Language Selector */}
            <div className="relative flex items-center">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="appearance-none pl-3 pr-8 py-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-full text-xs font-bold text-zinc-800 dark:text-zinc-200 focus:outline-none cursor-pointer hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
              >
                {["English", "Telugu", "Hindi"].map((lang) => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
              <ChevronDown className="h-3.5 w-3.5 text-zinc-400 absolute right-2.5 pointer-events-none" />
            </div>
          </div>

          {/* Student Profile & Theme Toggle */}
          <div className="flex items-center space-x-3.5">

            {/* Custom Avatar Selector */}
            <div className="relative flex items-center">
              <select
                value={avatar}
                onChange={(e) => handleAvatarChange(e.target.value)}
                className="appearance-none pl-3 pr-8 py-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-full text-xs font-bold text-zinc-800 dark:text-zinc-200 focus:outline-none cursor-pointer hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
              >
                {avatarList.map(a => (
                  <option key={a.name} value={a.name}>
                    {a.emoji} {a.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="h-3.5 w-3.5 text-zinc-400 absolute right-2.5 pointer-events-none" />
            </div>
          </div>
        </header>

        {/* Dynamic Inner Panels */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === "dashboard" && (
            <ProgressTracker 
              streak={streak} 
              xp={xp}
              quizzesCount={quizzesCount}
              mathPassed={mathPassed}
              sciencePassed={sciencePassed}
              notesAnalyzed={notesAnalyzed}
              historyScores={historyScores}
            />
          )}

          {activeTab === "chat" && (
            <ChatPanel
              selectedClass={selectedClass}
              subject={subject}
              chapter={chapter}
              language={language}
              streak={streak}
              incrementStreak={() => incrementXp(10)}
            />
          )}

          {activeTab === "quiz" && (
            <QuizPanel
              selectedClass={selectedClass}
              subject={subject}
              chapter={chapter}
              language={language}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              onExplainConcept={handleExplainWeakConcept}
              onQuizComplete={handleQuizComplete}
            />
          )}

          {activeTab === "analyzer" && (
            <MaterialAnalyzer
              selectedClass={selectedClass}
              subject={subject}
              language={language}
              onNotesAnalyzed={handleNotesAnalyzed}
            />
          )}
        </div>
      </main>
    </div>
  );
}
