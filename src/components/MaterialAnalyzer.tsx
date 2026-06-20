import React, { useState } from "react";
import { 
  FileText, 
  Upload, 
  Sparkles, 
  BookOpen, 
  Clipboard, 
  AlertTriangle,
  RefreshCw,
  BookmarkCheck,
  Calculator
} from "lucide-react";

interface MaterialAnalyzerProps {
  selectedClass: number;
  subject: string;
  language: string;
  onNotesAnalyzed: () => void;
}

interface AnalysisResult {
  summary: string;
  importantConcepts: string[];
  keyDefinitions: { term: string; definition: string }[];
  importantFormulas?: string[];
  importantQuestions: string[];
  likelyExamQuestions: string[];
  revisionNotes: string;
}

export default function MaterialAnalyzer({
  selectedClass,
  subject,
  language,
  onNotesAnalyzed
}: MaterialAnalyzerProps) {
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "text/plain" && !file.name.endsWith(".txt")) {
      alert("Please upload a standard text file (.txt) only.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setInputText(text);
    };
    reader.readAsText(file);
  };

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          question: inputText,
          selectedClass,
          subject,
          chapter: "Study Notes Analysis",
          language,
          mode: "analyze"
        })
      });

      if (!response.ok) {
        if (response.status === 429) {
          const errData = await response.json();
          throw new Error(errData.message || "QUOTA_EXCEEDED");
        }
        throw new Error("Failed to analyze study material");
      }

      const data = await response.json();
      setResult(data);
      onNotesAnalyzed();
    } catch (err: any) {
      console.error(err);
      const isQuota = err.message === "QUOTA_EXCEEDED" || err.message.includes("quota") || err.message.includes("QUOTA_EXCEEDED");
      if (isQuota) {
        alert("⚠️ Daily Free Tier Quota Exceeded!\n\nYou have exceeded your daily Gemini API free tier limit (20 requests per day for gemini-2.5-flash). Please wait for the limit to reset, or update the GEMINI_API_KEY in your .env.local file.");
      } else {
        alert("Oh no! I couldn't analyze the notes. Please check that GEMINI_API_KEY is configured correctly and try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header Info */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 pb-4">
        <h2 className="font-extrabold text-lg uppercase tracking-wider text-black dark:text-white font-display flex items-center space-x-2">
          <FileText className="h-6 w-6 text-black dark:text-white" />
          <span>Study Material Analyzer</span>
        </h2>
        <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-500 mt-1">
          Extract study summaries, key terms, formulas, and likely board exam questions from pasted text.
        </p>
      </div>

      {/* Input panel */}
      {(!result || loading) && (
        <div className="grid grid-cols-1 gap-4">
          <div className="bg-white dark:bg-zinc-950 p-5 border border-zinc-200 dark:border-zinc-800 rounded-lg space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-500">
                Input Text Notes:
              </span>

              <label className="flex items-center space-x-1.5 px-3 py-1.5 bg-transparent border border-zinc-200 dark:border-zinc-855 text-[10px] font-bold uppercase tracking-wider text-black dark:text-white rounded cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-950 transition-all">
                <Upload className="h-3.5 w-3.5" />
                <span>Upload TXT</span>
                <input
                  type="file"
                  accept=".txt"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </label>
            </div>

            <textarea
              placeholder="Paste textbook notes, definitions, or study guides here (Minimum 50 words)..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              rows={8}
              disabled={loading}
              className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs text-zinc-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white leading-relaxed"
            />

            <button
              onClick={handleAnalyze}
              disabled={loading || !inputText.trim() || inputText.trim().length < 20}
              className="w-full py-3 bg-black text-white dark:bg-white dark:text-black rounded font-extrabold uppercase tracking-widest text-xs hover:opacity-85 disabled:bg-zinc-200 dark:disabled:bg-zinc-900 disabled:text-zinc-400 cursor-pointer transition-all duration-200 flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Analyzing Notes...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Analyze Study Notes</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Analysis Results Display */}
      {result && !loading && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <button
              onClick={() => {
                setResult(null);
                setInputText("");
              }}
              className="px-3 py-1.5 border border-zinc-200 dark:border-zinc-800 text-[10px] font-extrabold uppercase tracking-wider text-black dark:text-white rounded hover:bg-zinc-50 dark:hover:bg-zinc-950 transition-all cursor-pointer"
            >
              🔄 Analyze Another
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left Column - Summary & Concepts */}
            <div className="md:col-span-2 space-y-6">
              {/* Summary Card */}
              <div className="bg-white dark:bg-zinc-950 p-5 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-3">
                <h3 className="font-extrabold text-sm uppercase tracking-wider text-black dark:text-white font-display flex items-center space-x-2">
                  <BookmarkCheck className="h-4 w-4" />
                  <span>Summary & Overview</span>
                </h3>
                <p className="text-xs text-zinc-650 dark:text-zinc-350 leading-relaxed whitespace-pre-wrap">
                  {result.summary}
                </p>
              </div>

              {/* Concepts Card */}
              <div className="bg-white dark:bg-zinc-950 p-5 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-3">
                <h3 className="font-extrabold text-sm uppercase tracking-wider text-black dark:text-white font-display flex items-center space-x-2">
                  <BookOpen className="h-4 w-4" />
                  <span>Important Core Concepts</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.importantConcepts.map((concept, idx) => (
                    <span
                      key={idx}
                      className="bg-black text-white dark:bg-white dark:text-black text-[10px] px-3.5 py-1.5 rounded font-extrabold uppercase tracking-wider border border-transparent shadow-sm"
                    >
                      {concept}
                    </span>
                  ))}
                </div>
              </div>

              {/* Revision Notes Cheat-Sheet */}
              <div className="bg-white dark:bg-zinc-950 p-5 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-3">
                <h3 className="font-extrabold text-sm uppercase tracking-wider text-black dark:text-white font-display flex items-center space-x-2">
                  <Clipboard className="h-4 w-4" />
                  <span>Revision Notes Cheat-Sheet</span>
                </h3>
                <div className="text-xs text-zinc-650 dark:text-zinc-350 leading-relaxed whitespace-pre-wrap pl-1">
                  {result.revisionNotes}
                </div>
              </div>
            </div>

            {/* Right Column - Definitions, Formulas, Likely Exam Questions */}
            <div className="space-y-6">
              {/* Key Definitions */}
              <div className="bg-white dark:bg-zinc-950 p-5 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-3">
                <h3 className="font-extrabold text-sm uppercase tracking-wider text-black dark:text-white font-display">
                  <span>📌 Key Definitions</span>
                </h3>
                <div className="space-y-3">
                  {result.keyDefinitions.map((item, idx) => (
                    <div 
                      key={idx} 
                      className="p-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 rounded"
                    >
                      <span className="font-black text-black dark:text-white text-xs block uppercase tracking-wide">
                        {item.term}
                      </span>
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 block leading-normal">
                        {item.definition}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Important Formulas */}
              {result.importantFormulas && result.importantFormulas.length > 0 && (
                <div className="bg-white dark:bg-zinc-950 p-5 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-3">
                  <h3 className="font-extrabold text-sm uppercase tracking-wider text-black dark:text-white font-display flex items-center space-x-2">
                    <Calculator className="h-4 w-4" />
                    <span>Important Formulas</span>
                  </h3>
                  <ul className="space-y-2">
                    {result.importantFormulas.map((formula, idx) => (
                      <li 
                        key={idx} 
                        className="text-xs font-mono bg-zinc-50 dark:bg-zinc-905 p-2 rounded text-black dark:text-white border border-zinc-200 dark:border-zinc-800"
                      >
                        {formula}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Likely Exam Questions */}
              <div className="bg-white dark:bg-zinc-950 p-5 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-3">
                <h3 className="font-extrabold text-sm uppercase tracking-wider text-black dark:text-white font-display flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Likely Board Questions</span>
                </h3>
                <div className="space-y-2">
                  {result.likelyExamQuestions.map((q, idx) => (
                    <div 
                      key={idx} 
                      className="text-xs text-black dark:text-white font-bold bg-zinc-50 dark:bg-zinc-900 p-3 rounded border border-zinc-200 dark:border-zinc-800 flex items-start space-x-2 uppercase tracking-wide leading-normal"
                    >
                      <span>⚠️</span>
                      <p className="leading-snug">{q}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
