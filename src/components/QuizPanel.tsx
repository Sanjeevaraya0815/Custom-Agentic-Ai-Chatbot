import React, { useState } from "react";
import { 
  Sparkles, 
  HelpCircle, 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  BrainCircuit, 
  BookOpen,
  Award
} from "lucide-react";
import { QuizQuestion, QuizSession } from "@/types/quiz";

interface QuizPanelProps {
  selectedClass: number;
  subject: string;
  chapter: string;
  language: string;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onExplainConcept: (conceptText: string) => void;
  onQuizComplete: (score: number) => void;
}

export default function QuizPanel({
  selectedClass,
  subject,
  chapter,
  language,
  activeTab,
  setActiveTab,
  onExplainConcept,
  onQuizComplete
}: QuizPanelProps) {
  const [session, setSession] = useState<QuizSession | null>(null);
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState<{ [qId: number]: string }>({});
  const [gradingShort, setGradingShort] = useState<{ [qId: number]: boolean }>({}); 

  const generateQuiz = async () => {
    setLoading(true);
    setAnswers({});
    setGradingShort({});
    setSession(null);

    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          question: `Generate an interactive quiz on the topic: ${chapter || "General syllabus"}`,
          selectedClass,
          subject,
          chapter: chapter || "General Context",
          language,
          mode: "quiz"
        })
      });

      if (!response.ok) {
        if (response.status === 429) {
          const errData = await response.json();
          throw new Error(errData.message || "QUOTA_EXCEEDED");
        }
        throw new Error("Failed to generate quiz");
      }

      const data = await response.json();
      
      if (data.questions && Array.isArray(data.questions)) {
        setSession({
          id: Math.random().toString(),
          topic: data.topic || chapter || "General Quiz",
          selectedClass,
          subject,
          questions: data.questions,
          isSubmitted: false
        });
      } else {
        throw new Error("Invalid response format");
      }
    } catch (err: any) {
      console.error(err);
      const isQuota = err.message === "QUOTA_EXCEEDED" || err.message.includes("quota") || err.message.includes("QUOTA_EXCEEDED");
      if (isQuota) {
        alert("⚠️ Daily Free Tier Quota Exceeded!\n\nYou have exceeded your daily Gemini API free tier limit (20 requests per day). Please wait for the limit to reset, or update the GEMINI_API_KEY in your .env.local file.");
      } else {
        alert("Oh no! I couldn't generate the quiz. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleMCQSelect = (qId: number, optionLetter: string) => {
    if (session?.isSubmitted) return;
    setAnswers(prev => ({ ...prev, [qId]: optionLetter }));
  };

  const handleTextChange = (qId: number, text: string) => {
    if (session?.isSubmitted) return;
    setAnswers(prev => ({ ...prev, [qId]: text }));
  };

  const handleGradeShort = (qId: number, didMatch: boolean) => {
    setGradingShort(prev => ({ ...prev, [qId]: didMatch }));
  };

  const submitQuiz = () => {
    if (!session) return;

    let correctCount = 0;
    const gradedQuestions = session.questions.map(q => {
      const userAnswer = (answers[q.id] || "").trim();
      let isCorrect = false;

      if (q.type === 'mcq') {
        const correctLetter = q.correctAnswer.trim().charAt(0).toUpperCase();
        const userLetter = userAnswer.trim().charAt(0).toUpperCase();
        isCorrect = correctLetter === userLetter;
        if (isCorrect) correctCount++;
      } else if (q.type === 'blank') {
        const cleanCorrect = q.correctAnswer.toLowerCase().replace(/[^a-z0-9]/g, "");
        const cleanUser = userAnswer.toLowerCase().replace(/[^a-z0-9]/g, "");
        isCorrect = cleanUser === cleanCorrect || cleanCorrect.includes(cleanUser) && cleanUser.length > 2;
        if (isCorrect) correctCount++;
      } else {
        isCorrect = gradingShort[q.id] || false;
        if (isCorrect) correctCount++;
      }

      return {
        ...q,
        userAnswer,
        isCorrect
      };
    });

    const weakConcepts: string[] = [];
    gradedQuestions.forEach(q => {
      if (!q.isCorrect && q.concept) {
        if (!weakConcepts.includes(q.concept)) {
          weakConcepts.push(q.concept);
        }
      }
    });

    const finalScore = correctCount;
    setSession(prev => prev ? {
      ...prev,
      questions: gradedQuestions,
      isSubmitted: true,
      score: finalScore,
      weakConcepts
    } : null);

    onQuizComplete(finalScore);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header Info */}
      <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
        <div>
          <h2 className="font-extrabold text-lg uppercase tracking-wider text-black dark:text-white font-display flex items-center space-x-2">
            <BrainCircuit className="h-6 w-6 text-black dark:text-white" />
            <span>Quiz Arena</span>
          </h2>
          <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-500 mt-1">
            Class {selectedClass} • {subject || "General Syllabus"}
          </p>
        </div>

        {session && (
          <button
            onClick={generateQuiz}
            className="flex items-center space-x-1.5 px-3 py-1.5 border border-zinc-200 dark:border-zinc-800 text-[10px] font-black uppercase tracking-wider text-black dark:text-white rounded hover:bg-zinc-50 dark:hover:bg-zinc-950 transition-all cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>New Quiz</span>
          </button>
        )}
      </div>

      {/* No active quiz state */}
      {!session && !loading && (
        <div className="glass-panel border border-zinc-200 dark:border-zinc-800 p-8 rounded-lg text-center space-y-5 shadow-sm max-w-xl mx-auto mt-6">
          <div className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-full w-14 h-14 flex items-center justify-center mx-auto shadow-inner">
            <BookOpen className="h-6 w-6 text-black dark:text-white" />
          </div>
          <div className="space-y-2">
            <h3 className="text-base font-extrabold uppercase tracking-wider text-black dark:text-white font-display">
              Test your syllabus knowledge
            </h3>
            <p className="text-xs text-zinc-500 leading-relaxed max-w-md mx-auto">
              Ready for a mini-quiz on the chapter: <strong className="text-black dark:text-white">"{chapter || "Select a chapter first"}"</strong>? 5 MCQs, 3 Fill-in-the-blanks, and 2 Short-answer questions.
            </p>
          </div>
          <button
            onClick={generateQuiz}
            disabled={!chapter}
            className="w-full py-3 bg-black text-white dark:bg-white dark:text-black rounded font-extrabold uppercase tracking-widest text-xs hover:opacity-85 transition-all disabled:bg-zinc-200 dark:disabled:bg-zinc-900 disabled:text-zinc-400 cursor-pointer"
          >
            {chapter ? "🚀 Generate Quiz" : "👈 Please Select a Chapter First"}
          </button>
        </div>
      )}

      {/* Loading quiz animation */}
      {loading && (
        <div className="p-12 text-center space-y-4 max-w-md mx-auto">
          <div className="inline-block relative w-12 h-12">
            <div className="absolute top-0 left-0 w-12 h-12 border-2 border-zinc-200 dark:border-zinc-800 rounded-full"></div>
            <div className="absolute top-0 left-0 w-12 h-12 border-2 border-t-black dark:border-t-white rounded-full animate-spin"></div>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-black dark:text-white">
              Formulating your Quiz...
            </h4>
          </div>
        </div>
      )}

      {/* Active Quiz Sheet */}
      {session && (
        <div className="space-y-6">
          <div className="p-4 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-lg flex items-center space-x-3">
            <Sparkles className="h-5 w-5 text-black dark:text-white" />
            <p className="text-xs text-zinc-700 dark:text-zinc-350">
              Topic: <strong className="font-bold text-black dark:text-white">Class {selectedClass} • {session.topic}</strong>
            </p>
          </div>

          <div className="space-y-4">
            {session.questions.map((q, idx) => {
              const uAns = answers[q.id] || "";
              
              return (
                <div 
                  key={q.id} 
                  className={`p-5 rounded-lg border transition-all duration-150 ${
                    session.isSubmitted
                      ? q.isCorrect
                        ? "border-zinc-400 bg-zinc-50 dark:bg-zinc-900/10"
                        : "border-zinc-400 bg-zinc-100 dark:bg-zinc-900/30"
                      : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-2.5">
                      <span className="bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-350 text-[10px] font-bold rounded px-2 py-0.5 uppercase">
                        Q{idx + 1}
                      </span>
                      <div>
                        <h4 className="text-xs font-bold text-black dark:text-white font-display">
                          {q.questionText}
                        </h4>
                        <span className="text-[9px] text-zinc-450 dark:text-zinc-500 mt-1 block uppercase tracking-wider font-extrabold">
                          Concept: {q.concept}
                        </span>
                      </div>
                    </div>

                    {session.isSubmitted && (
                      q.isCorrect 
                        ? <CheckCircle2 className="h-4 w-4 text-black dark:text-white shrink-0 ml-2" />
                        : <XCircle className="h-4 w-4 text-zinc-500 shrink-0 ml-2" />
                    )}
                  </div>

                  {/* Render MCQ Choices */}
                  {q.type === 'mcq' && q.options && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                      {q.options.map((option, optIdx) => {
                        const optionLetter = option.trim().charAt(0).toUpperCase();
                        const isSelected = uAns.toUpperCase().startsWith(optionLetter);
                        
                        return (
                          <button
                            key={optIdx}
                            disabled={session.isSubmitted}
                            onClick={() => handleMCQSelect(q.id, optionLetter)}
                            className={`p-3 text-left text-xs rounded border transition-all cursor-pointer ${
                              isSelected
                                ? "bg-black text-white dark:bg-white dark:text-black border-black dark:border-white font-bold"
                                : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Render Fill in the Blank Input */}
                  {q.type === 'blank' && (
                    <div className="mt-4">
                      <input
                        type="text"
                        disabled={session.isSubmitted}
                        placeholder="Type answer..."
                        value={uAns}
                        onChange={(e) => handleTextChange(q.id, e.target.value)}
                        className="w-full max-w-md px-3.5 py-2 bg-slate-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded text-xs text-black dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
                      />
                    </div>
                  )}

                  {/* Render Short Answer Textarea */}
                  {q.type === 'short' && (
                    <div className="mt-4 space-y-3">
                      <textarea
                        disabled={session.isSubmitted}
                        placeholder="Write a brief response (1-2 sentences)..."
                        rows={2}
                        value={uAns}
                        onChange={(e) => handleTextChange(q.id, e.target.value)}
                        className="w-full px-3.5 py-2 bg-slate-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded text-xs text-black dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
                      />

                      {/* Self-grading checklist if submitted */}
                      {session.isSubmitted && (
                        <div className="p-3 bg-zinc-55 dark:bg-zinc-900/30 rounded border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
                          <p className="font-extrabold uppercase tracking-wider text-[10px] text-zinc-500">
                            Model Answer Key:
                          </p>
                          <p className="text-zinc-650 dark:text-zinc-350 italic">
                            "{q.correctAnswer}"
                          </p>
                          
                          <div className="flex items-center justify-between border-t border-zinc-200 dark:border-zinc-800 pt-2.5 mt-2">
                            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400">
                              Did your answer match the concept?
                            </span>
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleGradeShort(q.id, true)}
                                className={`px-2.5 py-1 text-[10px] font-bold rounded border transition-all cursor-pointer uppercase tracking-wider ${
                                  gradingShort[q.id]
                                    ? "bg-black text-white dark:bg-white dark:text-black border-black dark:border-white"
                                    : "bg-white dark:bg-zinc-950 text-zinc-650 dark:text-zinc-350 border-zinc-200 dark:border-zinc-800 hover:border-black dark:hover:border-white"
                                }`}
                              >
                                Match
                              </button>
                              <button
                                onClick={() => handleGradeShort(q.id, false)}
                                className={`px-2.5 py-1 text-[10px] font-bold rounded border transition-all cursor-pointer uppercase tracking-wider ${
                                  gradingShort[q.id] === false
                                    ? "bg-black text-white dark:bg-white dark:text-black border-black dark:border-white"
                                    : "bg-white dark:bg-zinc-950 text-zinc-650 dark:text-zinc-350 border-zinc-200 dark:border-zinc-800 hover:border-black dark:hover:border-white"
                                }`}
                              >
                                No
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Question Explanation if Submitted */}
                  {session.isSubmitted && (
                    <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-900 text-[11px] text-zinc-500 leading-normal">
                      <strong>Explanation:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Submit/Results Section */}
          <div className="pt-2">
            {!session.isSubmitted ? (
              <button
                onClick={submitQuiz}
                className="w-full py-3 bg-black text-white dark:bg-white dark:text-black rounded font-extrabold uppercase tracking-widest text-xs hover:opacity-85 transition-all cursor-pointer"
              >
                Submit Answers & Grade
              </button>
            ) : (
              /* Scoreboard Card */
              <div className="glass-panel border border-zinc-200 dark:border-zinc-800 rounded-lg p-6 space-y-6 shadow-sm">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center space-x-4">
                    <div className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-full w-16 h-16 flex flex-col items-center justify-center font-display shadow-inner">
                      <span className="text-xl font-black">{session.score}</span>
                      <span className="text-[8px] text-zinc-400 dark:text-zinc-500 uppercase tracking-widest font-extrabold">
                        / 10
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm font-black uppercase tracking-wider text-black dark:text-white font-display">
                        Quiz Completed
                      </h3>
                      <p className="text-[11px] text-zinc-500 mt-0.5">
                        {session.score && session.score >= 8 
                          ? "Excellent work! Concept mastered." 
                          : "Good effort! Keep studying for 10/10."}
                      </p>
                    </div>
                  </div>

                  {/* XP Reward Indicator */}
                  <div className="flex items-center space-x-2 border border-zinc-200 dark:border-zinc-800 px-4 py-2 rounded">
                    <Award className="h-4 w-4 text-black dark:text-white" />
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-black dark:text-white block">
                        +{session.score ? session.score * 10 : 0} XP
                      </span>
                    </div>
                  </div>
                </div>

                {/* Weak Concepts / Explain Again */}
                {session.weakConcepts && session.weakConcepts.length > 0 ? (
                  <div className="border-t border-zinc-200 dark:border-zinc-800 pt-5 space-y-3">
                    <div className="flex items-center space-x-1.5">
                      <HelpCircle className="h-4 w-4 text-zinc-500" />
                      <h4 className="text-xs font-black uppercase tracking-wider text-black dark:text-white font-display">
                        Review Weak Concepts:
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {session.weakConcepts.map((concept, cIdx) => (
                        <div 
                          key={cIdx} 
                          className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded"
                        >
                          <span className="text-[11px] font-bold text-zinc-700 dark:text-zinc-350 pr-2 uppercase tracking-wide">
                            {concept}
                          </span>
                          <button
                            onClick={() => {
                              onExplainConcept(`Explain the concept of ${concept} in detail.`);
                              setActiveTab("chat");
                            }}
                            className="bg-black text-white dark:bg-white dark:text-black px-2.5 py-1 rounded text-[9px] font-extrabold uppercase tracking-wider border border-transparent hover:opacity-85 transition-all cursor-pointer"
                          >
                            Explain
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4 text-center">
                    <p className="text-xs text-black dark:text-white font-bold uppercase tracking-wider">
                      🏆 Perfect Score! Master Class!
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
