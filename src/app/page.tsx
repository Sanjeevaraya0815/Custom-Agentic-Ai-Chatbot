"use client";

import React, { useState, useEffect } from "react";
import { 
  ChevronDown,
  Sun,
  Moon,
  Presentation,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw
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

  // PPT Presentation States
  const [isPPTModalOpen, setIsPPTModalOpen] = useState(false);
  const [pptLoading, setPptLoading] = useState(false);
  const [pptData, setPptData] = useState<{
    topic: string;
    slides: {
      slideNumber: number;
      title: string;
      explanation: string;
      imageQuery: string;
      hotsQuestion?: string;
      hotsAnswer?: string;
    }[];
  } | null>(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [pptError, setPptError] = useState<string | null>(null);
  const [slideLimit, setSlideLimit] = useState<number>(5);

  // PPT keyboard navigation hook
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPPTModalOpen || !pptData) return;
      if (e.key === "ArrowLeft") {
        setCurrentSlideIndex(prev => Math.max(0, prev - 1));
      } else if (e.key === "ArrowRight") {
        setCurrentSlideIndex(prev => Math.min(pptData.slides.length - 1, prev + 1));
      } else if (e.key === "Escape") {
        setIsPPTModalOpen(false);
        setPptData(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPPTModalOpen, pptData]);

  // PPT Image selector helper
  const getSlideImage = (subjectName: string, queryText: string) => {
    const sub = (subjectName || "").toLowerCase();
    const q = (queryText || "").toLowerCase();
    
    if (sub.includes("math")) {
      return "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600&auto=format&fit=crop&q=80"; // Abstract Math formulas
    }
    if (sub.includes("science")) {
      if (q.includes("plant") || q.includes("photo") || q.includes("leaf") || q.includes("bio") || q.includes("nutrition")) {
        return "https://images.unsplash.com/photo-1463936575829-25148e1db1b8?w=600&auto=format&fit=crop&q=80"; // Green plants
      }
      if (q.includes("chem") || q.includes("acid") || q.includes("atom") || q.includes("element") || q.includes("reaction")) {
        return "https://images.unsplash.com/photo-1603126857599-f6e157fa2fe6?w=600&auto=format&fit=crop&q=80"; // Chemistry lab
      }
      return "https://images.unsplash.com/photo-1532187863486-abf9d39d66e8?w=600&auto=format&fit=crop&q=80"; // Microscope
    }
    if (sub.includes("social") || sub.includes("history") || sub.includes("geography") || sub.includes("studies")) {
      if (q.includes("map") || q.includes("earth") || q.includes("climate") || q.includes("world")) {
        return "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=80"; // Earth sat
      }
      return "https://images.unsplash.com/photo-1447069387593-a5de0862481e?w=600&auto=format&fit=crop&q=80"; // History archive/books
    }
    if (sub.includes("english") || sub.includes("telugu") || sub.includes("hindi") || sub.includes("language")) {
      return "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600&auto=format&fit=crop&q=80"; // Writing desk/books
    }
    return "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80"; // Digital learning dashboard
  };

  const handleGeneratePPT = async () => {
    if (!chapter) {
      alert("Please select a chapter first!");
      return;
    }
    setIsPPTModalOpen(true);
    setPptLoading(true);
    setPptError(null);
    setPptData(null);
    setCurrentSlideIndex(0);

    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          question: `Generate a detailed ${slideLimit}-slide chapter presentation summarizing the core concepts of the chapter: ${chapter}`,
          selectedClass,
          subject,
          chapter,
          language,
          mode: "ppt",
          slideCount: slideLimit
        })
      });

      if (!response.ok) {
        if (response.status === 429) {
          const errData = await response.json();
          throw new Error(errData.message || "QUOTA_EXCEEDED");
        }
        throw new Error("Failed to generate chapter presentation");
      }

      const data = await response.json();
      if (data.slides && Array.isArray(data.slides)) {
        setPptData(data);
      } else {
        throw new Error("Invalid presentation format returned by AI.");
      }
    } catch (err: any) {
      console.error(err);
      const isQuota = err.message === "QUOTA_EXCEEDED" || err.message.includes("quota") || err.message.includes("QUOTA_EXCEEDED");
      if (isQuota) {
        setPptError("⚠️ **Daily Free Tier Quota Exceeded!**\n\nYou have exceeded your daily Gemini API free tier limit (20 requests per day for gemini-2.5-flash). Please wait for the daily limit to reset, or update your API key in the `.env.local` file.");
      } else {
        setPptError("Oh no! I couldn't assemble the PPT presentation. Please check your configuration and try again.");
      }
    } finally {
      setPptLoading(false);
    }
  };

  const slideThemes = [
    {
      bg: "bg-gradient-to-br from-indigo-950 via-purple-900 to-indigo-950",
      badge: "bg-purple-500/25 text-purple-300 border-purple-500/30",
      accent: "border-purple-500/30 shadow-[0_0_35px_rgba(168,85,247,0.15)]",
    },
    {
      bg: "bg-gradient-to-br from-emerald-950 via-teal-900 to-emerald-950",
      badge: "bg-teal-500/25 text-teal-300 border-teal-500/30",
      accent: "border-teal-500/30 shadow-[0_0_35px_rgba(20,184,166,0.15)]",
    },
    {
      bg: "bg-gradient-to-br from-amber-950 via-orange-900 to-amber-950",
      badge: "bg-amber-500/25 text-amber-300 border-amber-500/30",
      accent: "border-amber-500/30 shadow-[0_0_35px_rgba(245,158,11,0.15)]",
    },
    {
      bg: "bg-gradient-to-br from-rose-950 via-pink-900 to-rose-950",
      badge: "bg-pink-500/25 text-pink-300 border-pink-500/30",
      accent: "border-pink-500/30 shadow-[0_0_35px_rgba(236,72,153,0.15)]",
    },
    {
      bg: "bg-gradient-to-br from-zinc-950 via-sky-900 to-zinc-950",
      badge: "bg-sky-500/25 text-sky-300 border-sky-500/30",
      accent: "border-sky-500/30 shadow-[0_0_35px_rgba(14,165,233,0.15)]",
    }
  ];

  const handleDownloadPPT = () => {
    if (!pptData) return;

    const slideThemesHTML = [
      "linear-gradient(135deg, #1e1b4b, #581c87, #1e1b4b)",
      "linear-gradient(135deg, #022c22, #0d9488, #022c22)",
      "linear-gradient(135deg, #451a03, #d97706, #451a03)",
      "linear-gradient(135deg, #500724, #be185d, #500724)",
      "linear-gradient(135deg, #082f49, #0284c7, #082f49)"
    ];

    const totalSlides = pptData.slides.length;

    const slidesMarkup = pptData.slides.map((slide, idx) => {
      const bulletList = slide.explanation.split('\n').map((line, bIdx) => {
        const trimmed = line.trim();
        if (!trimmed) return "";
        const isBullet = trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('*');
        const cleanText = isBullet ? trimmed.substring(1).trim() : trimmed;
        return `<li>${cleanText}</li>`;
      }).join('\n');

      return `
      <div class="slide ${idx === 0 ? 'active' : ''}" id="slide-${idx}" style="background: ${slideThemesHTML[idx % slideThemesHTML.length]}">
        <div class="notebook-container">
          
          <!-- Left Page: Ruled Notebook Paper -->
          <div class="notebook-page left-page">
            <div class="notebook-margin"></div>
            <span class="slide-badge">Slide ${idx + 1} of ${totalSlides}</span>
            <h2 class="slide-title">${slide.title}</h2>
            <ul class="slide-explanation">
              ${bulletList}
            </ul>
          </div>

          <!-- Spiral Binder Spine -->
          <div class="spiral-divider">
            <div class="spiral-spine"></div>
            <div class="spiral-rings">
              <div class="spiral-ring"></div>
              <div class="spiral-ring"></div>
              <div class="spiral-ring"></div>
              <div class="spiral-ring"></div>
              <div class="spiral-ring"></div>
              <div class="spiral-ring"></div>
              <div class="spiral-ring"></div>
              <div class="spiral-ring"></div>
              <div class="spiral-ring"></div>
              <div class="spiral-ring"></div>
            </div>
          </div>

          <!-- Right Page: pasted illustration & HOTS note -->
          <div class="notebook-page right-page">
            <div class="photo-frame">
              <div class="corner-tape left-tape"></div>
              <div class="corner-tape right-tape"></div>
              <div class="photo-container">
                <img src="${getSlideImage(subject, slide.imageQuery)}" alt="${slide.title}" />
              </div>
              <p class="photo-caption">Caption: "${slide.imageQuery}"</p>
            </div>

            <div class="sticky-note">
              <div class="sticky-header">💡 HOTS Question</div>
              <p class="sticky-question">${slide.hotsQuestion || "Why is this concept an important resource?"}</p>
              <div class="sticky-answer"><span>Answer:</span> ${slide.hotsAnswer || "It allows critical thinking and practical application in everyday life."}</div>
            </div>
          </div>

        </div>
      </div>
      `;
    }).join('\n');

    const dotsMarkup = pptData.slides.map((_, idx) => {
      return `<div class="dot ${idx === 0 ? 'active' : ''}" onclick="goToSlide(${idx})"></div>`;
    }).join('\n');

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Presentation: ${pptData.topic}</title>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;700;900&family=Inter:wght@400;600&family=Kalam:wght@400;700&family=Comic+Neue:wght@400;700&family=Patrick+Hand&display=swap" rel="stylesheet">
  <style>
    :root {
      --font-display: 'Outfit', sans-serif;
      --font-sans: 'Inter', sans-serif;
      --font-handwritten: 'Kalam', 'Patrick Hand', 'Comic Sans MS', cursive;
      --font-comic: 'Comic Neue', sans-serif;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: var(--font-sans);
      background-color: #0c0a0f;
      color: #f4f4f5;
      height: 100vh;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .presentation-container {
      flex: 1;
      position: relative;
      width: 100%;
      height: 100%;
    }
    .slide {
      position: absolute;
      inset: 0;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
      transform: scale(0.97) translateY(12px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
    }
    .slide.active {
      opacity: 1;
      pointer-events: auto;
      transform: scale(1) translateY(0);
    }
    
    /* Notebook container layout */
    .notebook-container {
      width: 100%;
      max-w: 1100px;
      height: 92%;
      display: flex;
      flex-direction: row;
      border-radius: 1.5rem;
      overflow: hidden;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
    }
    @media (max-width: 768px) {
      .notebook-container {
        flex-direction: column;
        height: 95%;
        overflow-y: auto;
      }
    }
    
    .notebook-page {
      flex: 1;
      background-color: #fdfdf6;
      background-image: linear-gradient(rgba(14, 165, 233, 0.12) 1px, transparent 1px);
      background-size: 100% 32px;
      line-height: 32px;
      position: relative;
      padding: 2rem 2rem 2rem 4.5rem;
      color: #1c1917;
      display: flex;
      flex-direction: column;
      overflow-y: auto;
    }
    .notebook-page.right-page {
      flex: 0.9;
      padding: 2rem 2.5rem 2rem 2.5rem;
      border-left: 1px solid rgba(0,0,0,0.05);
      justify-content: space-between;
    }
    @media (max-width: 768px) {
      .notebook-page {
        padding: 2rem;
      }
      .notebook-page.right-page {
        border-left: none;
        border-top: 1px solid rgba(0,0,0,0.1);
      }
    }
    
    .notebook-margin {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 3.5rem;
      width: 2px;
      border-left: 1px solid rgba(239, 68, 68, 0.45);
      border-right: 1px solid rgba(239, 68, 68, 0.45);
      z-index: 5;
    }
    @media (max-width: 768px) {
      .notebook-margin {
        display: none;
      }
    }

    .slide-badge {
      align-self: flex-start;
      padding: 0.15rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.65rem;
      font-weight: 700;
      background: #fef9c3;
      border: 1px solid #facc15;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      font-family: var(--font-handwritten);
      transform: rotate(-1.5deg);
      margin-bottom: 1rem;
      color: #854d0e;
      box-shadow: 1px 2px 4px rgba(0,0,0,0.05);
    }
    
    .slide-title {
      font-family: var(--font-handwritten);
      font-size: 2rem;
      font-weight: 700;
      color: #1e1b4b;
      margin-bottom: 1.5rem;
      border-bottom: 2px solid rgba(239, 68, 68, 0.15);
      padding-bottom: 0.25rem;
      line-height: 1.25;
    }
    
    .slide-explanation {
      list-style-type: none;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      font-family: var(--font-comic);
    }
    .slide-explanation li {
      font-size: 0.85rem;
      font-weight: 700;
      line-height: 1.5;
      color: #292524;
      position: relative;
      padding-left: 2rem;
    }
    .slide-explanation li::before {
      content: "✓";
      position: absolute;
      left: 0.25rem;
      top: -0.05rem;
      width: 1.25rem;
      height: 1.25rem;
      border-radius: 50%;
      background: #dbeafe;
      border: 1px solid #bfdbfe;
      color: #2563eb;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.6rem;
      font-weight: 900;
    }

    /* Spiral divider */
    .spiral-divider {
      width: 1.25rem;
      background: #e4e4e7;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-around;
      align-items: center;
      padding: 1rem 0;
      box-shadow: inset 2px 0 5px rgba(0,0,0,0.05), inset -2px 0 5px rgba(0,0,0,0.05);
      border-left: 1px solid #d4d4d8;
      border-right: 1px solid #d4d4d8;
      z-index: 15;
    }
    @media (max-width: 768px) {
      .spiral-divider {
        display: none;
      }
    }
    .spiral-spine {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 3px;
      background: #a1a1aa;
    }
    .spiral-rings {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-around;
      align-items: center;
      padding: 1rem 0;
    }
    .spiral-ring {
      width: 1.75rem;
      height: 0.6rem;
      background: linear-gradient(to right, #71717a, #e4e4e7, #71717a);
      border: 1px solid #52525b;
      border-radius: 9999px;
      box-shadow: 1px 2px 3px rgba(0,0,0,0.15);
      margin-left: -0.25rem;
      z-index: 20;
    }

    /* pasted Photo clipping */
    .photo-frame {
      background: #ffffff;
      padding: 0.6rem 0.6rem 1.5rem 0.6rem;
      box-shadow: 0 8px 16px rgba(0,0,0,0.08);
      border: 1px solid rgba(0, 0, 0, 0.08);
      border-radius: 2px;
      transform: rotate(1.5deg);
      transition: transform 0.3s ease;
      position: relative;
      margin-bottom: 1.5rem;
    }
    .photo-frame:hover {
      transform: rotate(0deg);
    }
    .corner-tape {
      position: absolute;
      width: 2rem;
      height: 1rem;
      background: rgba(254, 240, 138, 0.4);
      border: 1px solid rgba(250, 204, 21, 0.2);
      box-shadow: 0 1px 2px rgba(0,0,0,0.03);
    }
    .left-tape {
      top: -0.4rem;
      left: -0.4rem;
      transform: rotate(-45deg);
    }
    .right-tape {
      top: -0.4rem;
      right: -0.4rem;
      transform: rotate(45deg);
    }
    .photo-container {
      width: 100%;
      height: 150px;
      overflow: hidden;
      border: 1px solid rgba(0,0,0,0.05);
      border-radius: 2px;
    }
    .photo-container img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .photo-caption {
      font-family: var(--font-handwritten);
      font-size: 0.65rem;
      text-align: center;
      color: #6b7280;
      margin-top: 0.5rem;
      font-style: italic;
    }

    /* Sticky note for HOTS Q */
    .sticky-note {
      padding: 1.25rem;
      border-radius: 0.75rem;
      box-shadow: 2px 6px 12px rgba(0, 0, 0, 0.06);
      transform: rotate(-1.5deg);
      transition: all 0.3s ease;
      display: flex;
      flex-direction: column;
      border: 1px solid rgba(0, 0, 0, 0.05);
    }
    .sticky-note:hover {
      transform: rotate(0deg) scale(1.02);
    }
    
    .sticky-header {
      font-family: var(--font-comic);
      font-size: 0.65rem;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 0.25rem;
    }
    .sticky-question {
      font-family: var(--font-comic);
      font-size: 0.75rem;
      font-weight: 700;
      color: #1c1917;
      line-height: 1.4;
      margin-bottom: 0.5rem;
    }
    .sticky-answer {
      font-family: var(--font-handwritten);
      font-size: 0.75rem;
      line-height: 1.4;
      color: #44403c;
      border-top: 1px solid rgba(0, 0, 0, 0.06);
      padding-top: 0.5rem;
      font-style: italic;
    }
    .sticky-answer span {
      font-weight: 700;
      font-family: var(--font-comic);
      font-style: normal;
      color: #1c1917;
    }

    /* Sticky Note color states based on slide index */
    .slide:nth-child(5n+1) .sticky-note { background: #fef9c3; border-left: 4px solid #facc15; }
    .slide:nth-child(5n+1) .sticky-header { color: #b45309; }
    
    .slide:nth-child(5n+2) .sticky-note { background: #ffedd5; border-left: 4px solid #f97316; }
    .slide:nth-child(5n+2) .sticky-header { color: #c2410c; }
    
    .slide:nth-child(5n+3) .sticky-note { background: #dcfce7; border-left: 4px solid #10b981; }
    .slide:nth-child(5n+3) .sticky-header { color: #047857; }
    
    .slide:nth-child(5n+4) .sticky-note { background: #fce7f3; border-left: 4px solid #ec4899; }
    .slide:nth-child(5n+4) .sticky-header { color: #be185d; }
    
    .slide:nth-child(5n+5) .sticky-note { background: #e0f2fe; border-left: 4px solid #0284c7; }
    .slide:nth-child(5n+5) .sticky-header { color: #0369a1; }
    
    /* Footer Navigation */
    .controls-footer {
      height: 70px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      background: rgba(5, 5, 6, 0.85);
      backdrop-filter: blur(8px);
      padding: 0 2rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      z-index: 100;
    }
    .indicators {
      display: flex;
      gap: 0.5rem;
    }
    .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.2);
      cursor: pointer;
      transition: all 0.3s ease;
    }
    .dot.active {
      width: 24px;
      border-radius: 999px;
      background: #fff;
    }
    .buttons {
      display: flex;
      gap: 0.75rem;
    }
    .nav-btn {
      padding: 0.5rem 1rem;
      border: 1px solid rgba(255, 255, 255, 0.1);
      background: rgba(255, 255, 255, 0.05);
      color: #fff;
      border-radius: 0.75rem;
      cursor: pointer;
      font-weight: 600;
      font-size: 0.85rem;
      transition: all 0.2s ease;
    }
    .nav-btn:hover {
      background: rgba(255, 255, 255, 0.15);
      border-color: rgba(255, 255, 255, 0.2);
    }
    .nav-btn:disabled {
      opacity: 0.35;
      cursor: not-allowed;
    }
  </style>
</head>
<body>

  <div class="presentation-container">
    ${slidesMarkup}
  </div>

  <div class="controls-footer">
    <div class="indicators">
      ${dotsMarkup}
    </div>
    
    <div class="buttons">
      <button class="nav-btn" id="prev-btn" onclick="prevSlide()" disabled>Previous</button>
      <button class="nav-btn" id="next-btn" onclick="nextSlide()">Next</button>
    </div>
  </div>

  <script>
    let currentSlide = 0;
    const totalSlides = ${totalSlides};
    
    function updateSlides() {
      for (let i = 0; i < totalSlides; i++) {
        const slide = document.getElementById('slide-' + i);
        if (i === currentSlide) {
          slide.classList.add('active');
        } else {
          slide.classList.remove('active');
        }
      }
      
      const dots = document.querySelectorAll('.dot');
      dots.forEach((dot, idx) => {
        if (idx === currentSlide) {
          dot.classList.add('active');
        } else {
          dot.classList.remove('active');
        }
      });
      
      document.getElementById('prev-btn').disabled = (currentSlide === 0);
      document.getElementById('next-btn').disabled = (currentSlide === totalSlides - 1);
    }
    
    function nextSlide() {
      if (currentSlide < totalSlides - 1) {
        currentSlide++;
        updateSlides();
      }
    }
    
    function prevSlide() {
      if (currentSlide > 0) {
        currentSlide--;
        updateSlides();
      }
    }
    
    function goToSlide(index) {
      currentSlide = index;
      updateSlides();
    }

    document.addEventListener('keydown', function(event) {
      if (event.key === 'ArrowRight') {
        nextSlide();
      } else if (event.key === 'ArrowLeft') {
        prevSlide();
      }
    });
  </script>

</body>
</html>
    `;

    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${pptData.topic.replace(/\s+/g, "_")}_Presentation.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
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

            {chapter && (
              <div className="flex items-center ml-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-full p-0.5 shadow-sm shrink-0">
                <div className="relative flex items-center pl-3 pr-1 py-0.5">
                  <span className="text-[9px] text-zinc-400 dark:text-zinc-500 font-extrabold uppercase mr-1 select-none">Slides:</span>
                  <select
                    value={slideLimit}
                    onChange={(e) => setSlideLimit(parseInt(e.target.value, 10))}
                    className="appearance-none pr-5 bg-transparent text-xs font-bold text-zinc-800 dark:text-zinc-200 focus:outline-none cursor-pointer hover:text-black dark:hover:text-white transition-colors"
                  >
                    {[1, 2, 3, 4, 5].map((num) => (
                      <option key={num} value={num} className="bg-white dark:bg-zinc-950 text-black dark:text-white font-sans">{num}</option>
                    ))}
                  </select>
                  <ChevronDown className="h-3 w-3 text-zinc-400 absolute right-1.5 pointer-events-none" />
                </div>
                <button
                  onClick={handleGeneratePPT}
                  className="px-3.5 py-1.5 bg-black text-white dark:bg-white dark:text-black border border-transparent hover:bg-zinc-800 dark:hover:bg-zinc-100 rounded-full text-xs font-bold transition-all flex items-center space-x-1.5 active:scale-95 cursor-pointer animate-pulse-glow"
                  title={`Generate ${slideLimit}-slide presentation for ${chapter}`}
                >
                  <Presentation className="h-3.5 w-3.5" />
                  <span className="uppercase tracking-widest text-[9px] font-extrabold">Generate PPT</span>
                </button>
              </div>
            )}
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

      {/* PPT Presentation Modal */}
      {isPPTModalOpen && (() => {
        const activeTheme = pptData ? (slideThemes[currentSlideIndex] || slideThemes[0]) : slideThemes[0];
        
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
            <div className={`border border-zinc-800/80 rounded-3xl overflow-hidden shadow-2xl w-full max-w-4xl h-[560px] flex flex-col relative animate-slide-up transition-all duration-500 ${activeTheme.bg}`}>
              
              {/* Modal Header */}
              <div className="p-5 border-b border-white/10 flex items-center justify-between shrink-0">
                <div className="flex items-center space-x-2.5">
                  <span className="p-1.5 bg-black/30 rounded-lg text-white">
                    <Presentation className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider font-display">
                      {pptData ? pptData.topic : "Chapter Slideshow"}
                    </h3>
                    <p className="text-[10px] text-white/50 font-bold uppercase tracking-widest mt-0.5">
                      Class {selectedClass} • {subject} • Telangana SSC
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {pptData && (
                    <button
                      onClick={handleDownloadPPT}
                      className="px-3.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-black transition-all flex items-center space-x-1.5 cursor-pointer border border-white/10 active:scale-95"
                      title="Download Presentation HTML"
                    >
                      <span>📥 Download HTML</span>
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setIsPPTModalOpen(false);
                      setPptData(null);
                    }}
                    className="p-2 hover:bg-white/10 text-white/70 hover:text-white rounded-full transition-colors cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Modal Content */}
              <div className="flex-1 overflow-hidden relative flex flex-col justify-center items-center">
                {pptLoading && (
                  <div className="flex flex-col items-center justify-center space-y-4 p-8 animate-fade-in">
                    <RefreshCw className="h-8 w-8 text-white animate-spin" />
                    <div className="text-center space-y-1.5">
                      <p className="text-xs uppercase font-extrabold tracking-widest text-zinc-300">
                        Assembling Slideshow...
                      </p>
                      <p className="text-[10px] text-zinc-500 font-medium">
                        Teaching guide is summarizing **{chapter}** into {slideLimit} visual-first slides.
                      </p>
                    </div>
                  </div>
                )}

                {pptError && (
                  <div className="p-8 max-w-md text-center space-y-4 flex flex-col items-center justify-center animate-fade-in">
                    <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20 text-red-500 font-bold text-lg">
                      ⚠️
                    </div>
                    <div className="text-zinc-300 text-xs leading-relaxed">
                      {pptError.includes("**") ? (
                        <div>
                          <p className="font-extrabold text-white text-sm mb-2 uppercase tracking-wide">Daily Limit Reached</p>
                          <p className="text-zinc-400">You have exceeded your daily Gemini API free tier request limit (20 requests per day). Please wait for the daily limit to reset, or update your API key in the `.env.local` file.</p>
                        </div>
                      ) : (
                        <p>{pptError}</p>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        setIsPPTModalOpen(false);
                      }}
                      className="px-4 py-2 bg-zinc-900 text-white hover:bg-zinc-800 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer border border-zinc-800"
                    >
                      Close
                    </button>
                  </div>
                )}

                {pptData && pptData.slides && pptData.slides.length > 0 && (
                  <div className="flex-1 w-full h-full flex flex-col md:flex-row relative bg-[#e2e8f0]/20 overflow-hidden">
                    
                    {/* Left Page: Ruled Notebook Paper */}
                    <div className="flex-1 notebook-paper pl-16 pr-8 py-6 flex flex-col justify-start relative text-zinc-850 overflow-y-auto select-text">
                      {/* Margin Line */}
                      <div className="notebook-margin" />
                      
                      <div className="space-y-4 relative z-10">
                        {/* Slide Badge */}
                        <div className="inline-flex items-center px-3 py-0.5 bg-yellow-100/90 border border-yellow-300 text-yellow-800 text-[10px] font-black rounded-full font-handwritten transform -rotate-1.5 shadow-sm select-none">
                          Slide {currentSlideIndex + 1} of {pptData.slides.length}
                        </div>
                        
                        {/* Slide Title */}
                        <div className="relative mt-2 mb-4 inline-block">
                          <h4 className="text-2xl md:text-3xl font-bold font-handwritten text-indigo-950 leading-tight drop-shadow-sm select-none">
                            {pptData.slides[currentSlideIndex].title}
                          </h4>
                          <div className="h-0.5 w-full bg-red-400/40 mt-1 rounded-full" />
                        </div>
                        
                        {/* Bullet list styled like hand-drawn notebook items */}
                        <div className="space-y-4 font-comic mt-2">
                          {pptData.slides[currentSlideIndex].explanation.split('\n').map((line, idx) => {
                            const trimmed = line.trim();
                            if (!trimmed) return null;
                            const isBullet = trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('*');
                            const cleanText = isBullet ? trimmed.substring(1).trim() : trimmed;
                            
                            // Colors for bullet circles matching the mockup
                            const bulletColors = [
                              "bg-blue-150 text-blue-800 border-blue-300",
                              "bg-green-150 text-green-800 border-green-300",
                              "bg-orange-150 text-orange-850 border-orange-350",
                              "bg-purple-150 text-purple-800 border-purple-300",
                              "bg-rose-150 text-rose-800 border-rose-300"
                            ];
                            const bulletColorClass = bulletColors[idx % bulletColors.length];

                            return (
                              <div key={idx} className="flex items-start space-x-3">
                                <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs border shrink-0 select-none ${bulletColorClass}`}>
                                  {idx + 1}
                                </span>
                                <span className="flex-1 text-[13px] text-zinc-800 font-bold leading-relaxed pt-0.5">
                                  {cleanText}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Spiral Divider */}
                    <div className="hidden md:flex w-5 bg-zinc-200 dark:bg-zinc-800 relative z-20 flex-col justify-around py-4 shrink-0 shadow-inner border-l border-r border-zinc-300/40 select-none">
                      <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-1 bg-zinc-300 dark:bg-zinc-700" />
                      {/* Spiral rings */}
                      {[...Array(12)].map((_, i) => (
                        <div key={i} className="w-7 h-2.5 bg-gradient-to-r from-zinc-400 to-zinc-200 border border-zinc-400 rounded-full -ml-1 shadow-[1px_2px_3px_rgba(0,0,0,0.15)] relative z-30" />
                      ))}
                    </div>

                    {/* Right Page: Notebook Paper with pasted illustration & HOTS note */}
                    <div className="flex-[0.9] notebook-paper p-8 flex flex-col justify-between relative text-zinc-850 border-l border-zinc-200/40 overflow-y-auto">
                      <div className="notebook-margin right-margin hidden md:block !left-[unset] !right-12" />
                      
                      <div className="space-y-6 relative z-10 flex flex-col h-full justify-between">
                        {/* pasted Photo clipping */}
                        <div className="w-full bg-white p-2.5 pb-6 shadow-[0_8px_16px_rgba(0,0,0,0.08)] border border-zinc-200/60 rounded-sm transform rotate-1.5 hover:rotate-0 transition-transform duration-300 relative group flex-shrink-0 select-none">
                          {/* Photo corner tapes */}
                          <div className="absolute -top-2 -left-2 w-8 h-4 bg-yellow-100/50 border border-yellow-200/40 shadow-sm opacity-80 transform -rotate-45" />
                          <div className="absolute -top-2 -right-2 w-8 h-4 bg-yellow-100/50 border border-yellow-200/40 shadow-sm opacity-80 transform rotate-45" />
                          
                          <div className="w-full h-[160px] rounded-sm overflow-hidden bg-zinc-150 border border-zinc-100 relative">
                            <img 
                              src={getSlideImage(subject, pptData.slides[currentSlideIndex].imageQuery)}
                              alt={pptData.slides[currentSlideIndex].title}
                              className="w-full h-full object-cover brightness-[0.95]"
                              onError={(e) => {
                                (e.target as any).src = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80";
                              }}
                            />
                          </div>
                          
                          <p className="text-[10px] text-zinc-500 font-handwritten text-center mt-2.5 italic">
                            Caption: "{pptData.slides[currentSlideIndex].imageQuery}"
                          </p>
                        </div>

                        {/* Tilted Sticky Note for HOTS Question */}
                        {(() => {
                          // Select sticky note color based on index
                          const stickies = [
                            { bg: "bg-yellow-50/95 text-yellow-950 border-yellow-400 shadow-yellow-200/30", header: "text-yellow-600" },
                            { bg: "bg-orange-50/95 text-orange-950 border-orange-400 shadow-orange-200/30", header: "text-orange-600" },
                            { bg: "bg-green-50/95 text-emerald-950 border-emerald-400 shadow-emerald-200/30", header: "text-emerald-600" },
                            { bg: "bg-pink-50/95 text-pink-950 border-pink-400 shadow-pink-200/30", header: "text-pink-600" },
                            { bg: "bg-sky-50/95 text-sky-950 border-sky-400 shadow-sky-200/30", header: "text-sky-600" }
                          ];
                          const activeSticky = stickies[currentSlideIndex % stickies.length];

                          return (
                            <div className={`p-4 rounded-xl border border-black/5 shadow-[2px_8px_16px_rgba(0,0,0,0.06)] transform -rotate-1 hover:rotate-0 hover:scale-[1.01] transition-all duration-300 flex flex-col ${activeSticky.bg}`}>
                              <div className="flex items-center space-x-1.5 text-[10px] font-black uppercase tracking-wider mb-1 font-comic select-none">
                                <span>💡</span>
                                <span className={activeSticky.header}>HOTS Question</span>
                              </div>
                              
                              <p className="text-xs font-bold leading-normal mb-2 text-zinc-900 font-comic">
                                {pptData.slides[currentSlideIndex].hotsQuestion || "Why is this concept an important resource?"}
                              </p>
                              
                              <div className="text-[11px] leading-relaxed border-t border-black/5 pt-1.5 text-zinc-800 font-handwritten italic select-text">
                                <span className="font-extrabold text-zinc-900 not-italic">Answer:</span> {pptData.slides[currentSlideIndex].hotsAnswer || "It allows critical thinking and practical application in everyday life."}
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer Controls */}
              {pptData && (
                <div className="p-5 border-t border-white/10 bg-black/40 backdrop-blur flex items-center justify-between shrink-0">
                  <div className="flex items-center space-x-2">
                    {pptData.slides.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentSlideIndex(idx)}
                        className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                          currentSlideIndex === idx ? "w-6 bg-white" : "w-1.5 bg-white/20 hover:bg-white/45"
                        }`}
                      />
                    ))}
                  </div>
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setCurrentSlideIndex(prev => Math.max(0, prev - 1))}
                      disabled={currentSlideIndex === 0}
                      className="p-2.5 bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:hover:bg-white/10 text-white rounded-xl transition-all cursor-pointer border border-white/10 active:scale-95 disabled:active:scale-100"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setCurrentSlideIndex(prev => Math.min(pptData.slides.length - 1, prev + 1))}
                      disabled={currentSlideIndex === pptData.slides.length - 1}
                      className="p-2.5 bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:hover:bg-white/10 text-white rounded-xl transition-all cursor-pointer border border-white/10 active:scale-95 disabled:active:scale-100"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
