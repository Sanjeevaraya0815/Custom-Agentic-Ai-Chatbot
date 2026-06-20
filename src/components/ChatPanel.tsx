import React, { useState, useRef, useEffect } from "react";
import { 
  Send, 
  HelpCircle, 
  Volume2, 
  ArrowRight,
  RefreshCw,
  Play
} from "lucide-react";
import { Message, ChatTabbedContent } from "@/types/chat";
import { LearningMode } from "./LearningModes";

interface ChatPanelProps {
  selectedClass: number;
  subject: string;
  chapter: string;
  language: string;
  streak: number;
  incrementStreak: () => void;
}

const renderInlineFormatting = (text: string): React.ReactNode => {
  if (!text) return "";
  // Split by **bold** markdown patterns
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-extrabold text-black dark:text-white bg-zinc-100 dark:bg-zinc-900/60 px-1.5 py-0.5 rounded border border-zinc-200/50 dark:border-zinc-850 text-[11px] font-sans inline-block align-middle my-0.5 shadow-sm">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
};

const parseMarkdownText = (text: string): React.ReactNode => {
  if (!text) return null;

  // Split by double newlines for paragraphs
  const paragraphs = text.split(/\n\n+/);

  return (
    <div className="space-y-3.5">
      {paragraphs.map((p, pIdx) => {
        const trimmed = p.trim();
        if (!trimmed) return null;

        // Check if paragraph is a bulleted list or numbered list
        const lines = trimmed.split("\n");
        const isBulletList = lines.length > 0 && lines.every(line => {
          const tLine = line.trim();
          return tLine === "" || 
            tLine.startsWith("•") || 
            tLine.startsWith("-") || 
            tLine.startsWith("*") || 
            /^\d+\.\s/.test(tLine);
        });

        if (isBulletList) {
          return (
            <ul key={pIdx} className="list-none pl-1 space-y-2 mt-2">
              {lines.map((line, lIdx) => {
                const tLine = line.trim();
                if (!tLine) return null;

                let cleanLine = tLine;
                let isNumbered = false;
                let numPrefix = "";
                
                if (cleanLine.startsWith("•") || cleanLine.startsWith("-") || cleanLine.startsWith("*")) {
                  cleanLine = cleanLine.substring(1).trim();
                } else {
                  const match = cleanLine.match(/^(\d+\.)\s(.*)/);
                  if (match) {
                    isNumbered = true;
                    numPrefix = match[1];
                    cleanLine = match[2];
                  }
                }
                
                return (
                  <li key={lIdx} className="flex items-start text-[13.5px] md:text-[14px] leading-relaxed text-zinc-800 dark:text-zinc-300">
                    {isNumbered ? (
                      <span className="text-zinc-950 dark:text-zinc-100 font-extrabold mr-2.5 shrink-0 select-none">{numPrefix}</span>
                    ) : (
                      <span className="text-zinc-400 dark:text-zinc-650 mr-2.5 shrink-0 mt-2 select-none">
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 dark:bg-zinc-650 block"></span>
                      </span>
                    )}
                    <span className="flex-1">{renderInlineFormatting(cleanLine)}</span>
                  </li>
                );
              })}
            </ul>
          );
        }

        // Standard paragraph
        return (
          <p key={pIdx} className="text-[13.5px] md:text-[14px] leading-relaxed text-zinc-800 dark:text-zinc-300">
            {renderInlineFormatting(trimmed)}
          </p>
        );
      })}
    </div>
  );
};

const renderTabContent = (value: any): React.ReactNode => {
  if (value === null || value === undefined) return "";
  if (typeof value === "object") {
    if (Array.isArray(value)) {
      return (
        <ul className="list-none pl-1 space-y-2">
          {value.map((item, idx) => (
            <li key={idx} className="flex items-start text-[13.5px] md:text-[14px] leading-relaxed text-zinc-800 dark:text-zinc-300">
              <span className="text-zinc-400 dark:text-zinc-650 mr-2.5 shrink-0 mt-2 select-none">
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 dark:bg-zinc-650 block"></span>
              </span>
              <span className="flex-1">{renderTabContent(item)}</span>
            </li>
          ))}
        </ul>
      );
    }
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
        {Object.entries(value).map(([k, v]) => (
          <div key={k} className="p-4 bg-zinc-50 dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 rounded-lg shadow-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
            <span className="font-extrabold text-[11px] uppercase tracking-wider text-black dark:text-white block mb-1">
              {k}
            </span>
            <span className="text-[12px] text-zinc-650 dark:text-zinc-400 block leading-relaxed">
              {renderTabContent(v)}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return parseMarkdownText(String(value));
};


export default function ChatPanel({
  selectedClass,
  subject,
  chapter,
  language,
  streak,
  incrementStreak
}: ChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Hello! I am your AI Learning Companion. I am here to help you study **${subject || "any subject"}** for Class ${selectedClass} under the Telangana State SSC Board syllabus. Select a chapter and ask me any question!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      tabs: {
        textbook: `Welcome to the Telangana SSC Board Learning Dashboard!\n\nLet's make learning easy and fun! Please select a subject and a chapter, then type your question below.`,
        simple: "Hey there! I'm your study buddy.\n\nChoose what you want to learn, ask me anything, and I'll explain it in a super simple, conversational way!",
        realLife: "Think of this app as your personal pocket tutor!\n\nIt connects everything you learn in books to the real world outside your window with everyday examples.",
        examTips: "Pro Tip:\n\nStart by choosing a chapter. We will look at questions that come up frequently in Telangana Board exams so you can score higher marks!",
        keyPoints: "• Select Class & Subject\n• Choose Chapter\n• Ask questions in the bottom bar\n• Toggle modes (Story, Visual, etc.)"
      }
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentMode, setMode] = useState<LearningMode>("teacher");
  
  // Track active tabs per message
  const [activeTabs, setActiveTabs] = useState<{ [messageId: string]: string }>({ welcome: "textbook" });
  
  // Tab transition state for animations
  const [tabAnimating, setTabAnimating] = useState<{ [messageId: string]: boolean }>({});
  
  const [showSupportOptions, setShowSupportOptions] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleTabChange = (messageId: string, tabId: string) => {
    // Trigger smooth fade out, change tab, then fade in
    setTabAnimating(prev => ({ ...prev, [messageId]: true }));
    
    setTimeout(() => {
      setActiveTabs(prev => ({ ...prev, [messageId]: tabId }));
      setTabAnimating(prev => ({ ...prev, [messageId]: false }));
    }, 100);
  };

  const getSuggestions = () => {
    switch (subject) {
      case "Mathematics":
        return [
          { label: "Formula explanation", text: "Explain the standard formula" },
          { label: "Shortcut calculation", text: "Give me a shortcut trick" },
          { label: "Common board mistakes", text: "Explain a common mistake" },
          { label: "Solve textbook problem", text: "Solve a textbook problem" }
        ];
      case "Science":
        return [
          { label: "Explain diagram structure", text: "Explain the main diagram" },
          { label: "Scientific cause & effect", text: "Why does this happen?" },
          { label: "Daily life application", text: "Show me a real-life application" },
          { label: "Fun scientific facts", text: "Give me an interesting fact" }
        ];
      case "Social Studies":
        return [
          { label: "Historical context", text: "Tell me the historical context" },
          { label: "Modern relevance", text: "Why is this important today?" },
          { label: "Exam-oriented syllabus notes", text: "Show me exam-oriented notes" },
          { label: "Chronological timeline summary", text: "Give me a timeline summary" }
        ];
      default:
        return [
          { label: "General conceptual explanation", text: "Explain this concept" },
          { label: "Syllabus core summary", text: "Summarize the key points" },
          { label: "Board practice problem", text: "Give me a practice problem" },
          { label: "Model exam answer key", text: "How should I write this in exams?" }
        ];
    }
  };

  const handleSend = async (textToSend: string, isSimplification: boolean = false, supportMethod?: string) => {
    if (!textToSend.trim() && !supportMethod) return;
    
    if (!isSimplification) setInputValue("");

    const userMsgId = Math.random().toString();
    const newUserMsg: Message = {
      id: userMsgId,
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      subject,
      chapter,
      selectedClass
    };

    setMessages(prev => [...prev, newUserMsg]);
    setLoading(true);

    try {
      const historyPayload = messages
        .filter(m => m.id !== "welcome")
        .slice(-8)
        .map(m => ({
          role: m.role,
          content: m.content
        }));

      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          question: textToSend,
          selectedClass,
          subject,
          chapter: chapter || "General Context",
          language,
          mode: isSimplification ? "simplify" : "chat",
          supportMethod,
          history: historyPayload
        })
      });

      if (!response.ok) {
        if (response.status === 429) {
          const errData = await response.json();
          throw new Error(errData.message || "QUOTA_EXCEEDED");
        }
        throw new Error("Tutor API request failed");
      }

      const data = await response.json();
      const assistantMsgId = Math.random().toString();

      let newAssistantMsg: Message;

      if (isSimplification && data.explanation) {
        newAssistantMsg = {
          id: assistantMsgId,
          role: "assistant",
          content: data.explanation,
          isLearningSupport: true,
          supportMethod: supportMethod as any,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          tabs: {
            textbook: data.explanation,
            simple: data.explanation,
            realLife: `Let's visualize this: ${data.explanation.substring(0, 150)}...`,
            examTips: `Check your understanding: ${data.checkUnderstandingQuestion || "Try solving this!"}`,
            keyPoints: `• Method: ${data.methodName || "Simplified Method"}\n• Chapter: ${chapter}`
          }
        };
      } else {
        newAssistantMsg = {
          id: assistantMsgId,
          role: "assistant",
          content: data.textbook || data.simple || "Failed to load explanation.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          tabs: {
            textbook: data.textbook || "",
            simple: data.simple || "",
            realLife: data.realLife || "",
            examTips: data.examTips || "",
            keyPoints: Array.isArray(data.keyPoints) ? data.keyPoints.map((p: string) => `• ${p}`).join("\n") : (data.keyPoints || "")
          },
          recommendedVideos: data.recommendedVideos
        };

        if (data.subjectExtra && Object.keys(data.subjectExtra).length > 0) {
          newAssistantMsg.tabs = {
            ...newAssistantMsg.tabs!,
            ...data.subjectExtra
          };
        }
      }

      setMessages(prev => [...prev, newAssistantMsg]);
      setActiveTabs(prev => ({ ...prev, [assistantMsgId]: "textbook" }));
      incrementStreak();
    } catch (err: any) {
      console.error(err);
      const errMsgId = Math.random().toString();
      const isQuota = err.message === "QUOTA_EXCEEDED" || err.message.includes("quota") || err.message.includes("QUOTA_EXCEEDED");
      const friendlyMsg = isQuota
        ? "⚠️ **Daily Free Tier Quota Exceeded!**\n\nYou have exceeded your daily Gemini API free tier limit (20 requests per day for gemini-2.5-flash). Please wait for the daily limit to reset, or configure a different `GEMINI_API_KEY` in your `.env.local` file."
        : "Oh no! I couldn't connect to my AI server. Please make sure GEMINI_API_KEY is configured in your `.env.local` file and try again.";

      setMessages(prev => [...prev, {
        id: errMsgId,
        role: "assistant",
        content: friendlyMsg,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setLoading(false);
      setShowSupportOptions(null);
    }
  };

  const handleSupportSelect = (messageId: string, method: string) => {
    const userMsgs = messages.filter(m => m.role === 'user');
    const lastUserQuery = userMsgs.length > 0 ? userMsgs[userMsgs.length - 1].content : `Explain the chapter ${chapter}`;
    let promptText = `I did not understand the previous explanation. Please explain "${lastUserQuery}" using the ${method} method.`;
    handleSend(promptText, true, method);
  };

  const handleTTS = (text: string) => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const cleanText = text.replace(/[*#`•-]/g, "");
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const getSubjectExtraTabs = (tabs?: ChatTabbedContent) => {
    if (!tabs) return [];
    
    const possibleKeys = [
      "traditionalMethod", "shortcutMethod", "vedicMathMethod", "commonMistakes",
      "scientificExplanation", "realLifeApplications", "interestingFact",
      "historicalGeographicalContext", "importance", "examOrientedNotes",
      "meaning", "easyExplanation", "vocabulary", "importantQuestions"
    ];

    const labelMapping: { [key: string]: string } = {
      traditionalMethod: "Traditional",
      shortcutMethod: "Shortcut",
      vedicMathMethod: "Vedic Math",
      commonMistakes: "Common Mistakes",
      scientificExplanation: "Scientific",
      realLifeApplications: "Real Apps",
      interestingFact: "Fact",
      historicalGeographicalContext: "Context",
      importance: "Importance",
      examOrientedNotes: "Exam Notes",
      meaning: "Meanings",
      easyExplanation: "Explanation",
      vocabulary: "Vocabulary",
      importantQuestions: "Board Questions"
    };

    return Object.keys(tabs)
      .filter(key => possibleKeys.includes(key))
      .map(key => ({
        key,
        label: labelMapping[key] || key,
        value: (tabs as any)[key]
      }));
  };

  const isFreshSession = messages.length <= 1;

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-950">
      {/* Top Header Selector */}
      <div className="p-4 bg-white/85 dark:bg-zinc-950/85 backdrop-blur border-b border-zinc-100 dark:border-zinc-900 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2">
          <span className="font-extrabold text-xs tracking-wider uppercase text-zinc-900 dark:text-zinc-100">
            Tutor
          </span>
          <span className="text-zinc-300 dark:text-zinc-800">|</span>
          <span className="text-xs font-semibold text-zinc-550 dark:text-zinc-400">
            {chapter || "General"}
          </span>
        </div>
        
        {/* Toggle Mode Selector */}
        <select 
          value={currentMode}
          onChange={(e) => setMode(e.target.value as LearningMode)}
          className="text-[11px] bg-transparent border-0 hover:bg-zinc-100 dark:hover:bg-zinc-900 px-2 py-1 rounded font-bold text-zinc-700 dark:text-zinc-350 focus:outline-none cursor-pointer"
        >
          <option value="teacher">🏫 Teacher Mode</option>
          <option value="exam">🎯 Exam Mode</option>
          <option value="story">📖 Story Mode</option>
          <option value="visual">👁️ Visual Mode</option>
        </select>
      </div>

      {/* Fresh Session Dashboard */}
      {isFreshSession && (
        <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-center items-center max-w-3xl w-full mx-auto space-y-8 animate-fade-in">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-black font-display tracking-tight text-zinc-900 dark:text-white leading-tight">
              SSC Companion AI
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              Start studying Class {selectedClass} • {subject || "General syllabus"} under the Telangana SSC Board.
            </p>
          </div>

          {/* Quick Prompts Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
            {getSuggestions().map((sug, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(`${sug.text} for ${chapter || "this chapter"}`, false)}
                className="p-4 bg-zinc-55 dark:bg-zinc-900/40 border border-zinc-150 dark:border-zinc-850 rounded-xl text-left hover:bg-zinc-105/50 dark:hover:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 group-hover:text-black dark:group-hover:text-white uppercase tracking-wider block font-display">
                  {sug.label}
                </span>
                <span className="text-[10px] text-zinc-500 mt-1 block">
                  Ask AI tutor to explain: "{sug.text}"
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chat History List */}
      {!isFreshSession && (
        <div className="flex-1 overflow-y-auto scrollbar-clean">
          <div className="max-w-3xl w-full mx-auto px-4 divide-y divide-zinc-100 dark:divide-zinc-900">
            {messages.map((msg) => {
              const isAssistant = msg.role === "assistant";
              const activeTab = activeTabs[msg.id] || "textbook";
              const isTabAnimating = tabAnimating[msg.id] || false;
              const extraTabs = getSubjectExtraTabs(msg.tabs);

              return (
                <div
                  key={msg.id}
                  className="py-8 animate-slide-up flex flex-col"
                >
                  {/* Sender Row */}
                  <div className="flex items-center space-x-2.5 mb-4">
                    <span className="text-xs font-black uppercase tracking-wider text-black dark:text-white font-display">
                      {isAssistant ? "✦ Tutor" : "User"}
                    </span>
                    <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">
                      {msg.timestamp}
                    </span>
                  </div>

                  {/* Message Body */}
                  <div className="text-[13px] text-zinc-850 dark:text-zinc-200 leading-loose font-normal pl-0.5">
                    {!isAssistant ? (
                      <p className="whitespace-pre-wrap pl-1">{msg.content}</p>
                    ) : (
                      /* Assistant block */
                      <div className="space-y-6">
                        {/* Tabstrip - Pill-segmented scrollable control */}
                        {msg.tabs && (
                          <div className="flex items-center justify-between border-b border-zinc-150 dark:border-zinc-900 pb-3 overflow-x-auto scrollbar-none">
                            <div className="flex space-x-1.5 py-1 bg-zinc-100/50 dark:bg-zinc-900/60 p-1 rounded-xl border border-zinc-200/50 dark:border-zinc-800/40">
                              {[
                                { id: "textbook", label: "Textbook" },
                                { id: "simple", label: "Simple" },
                                { id: "realLife", label: "Real Life" },
                                { id: "examTips", label: "Exam Tips" },
                                { id: "keyPoints", label: "Key Points" }
                              ].map((t) => {
                                const isActive = activeTab === t.id;
                                return (
                                  <button
                                    key={t.id}
                                    onClick={() => handleTabChange(msg.id, t.id)}
                                    className={`px-3.5 py-1.5 text-[11px] font-bold rounded-lg transition-all shrink-0 cursor-pointer ${
                                      isActive
                                        ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-sm border border-zinc-200/60 dark:border-zinc-700/50 scale-[1.02]"
                                        : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-white/40 dark:hover:bg-zinc-800/40"
                                    }`}
                                  >
                                    {t.label}
                                  </button>
                                );
                              })}

                              {extraTabs.map((et) => {
                                const isActive = activeTab === et.key;
                                return (
                                  <button
                                    key={et.key}
                                    onClick={() => handleTabChange(msg.id, et.key)}
                                    className={`px-3.5 py-1.5 text-[11px] font-bold rounded-lg transition-all shrink-0 cursor-pointer ${
                                      isActive
                                        ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-sm border border-zinc-200/60 dark:border-zinc-700/50 scale-[1.02]"
                                        : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-white/40 dark:hover:bg-zinc-800/40"
                                    }`}
                                  >
                                    {et.label}
                                  </button>
                                );
                              })}
                            </div>

                            {/* TTS Trigger */}
                            <button
                              onClick={() => {
                                const tabVal = activeTab === "textbook" 
                                  ? msg.tabs?.textbook 
                                  : activeTab === "simple" 
                                  ? msg.tabs?.simple 
                                  : activeTab === "realLife"
                                  ? msg.tabs?.realLife
                                  : activeTab === "examTips"
                                  ? msg.tabs?.examTips
                                  : activeTab === "keyPoints"
                                  ? msg.tabs?.keyPoints
                                  : extraTabs.find(et => et.key === activeTab)?.value;
                                handleTTS(tabVal || msg.content);
                              }}
                              className="p-2 ml-2 bg-zinc-100/50 dark:bg-zinc-900/60 border border-zinc-200/50 dark:border-zinc-800/40 rounded-xl text-zinc-450 hover:text-black dark:hover:text-white hover:scale-105 cursor-pointer transition-all shrink-0"
                              title="Listen explanation out loud"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}

                        {/* Content text - Animated on tab change */}
                        <div 
                          key={`${msg.id}-${activeTab}`}
                          className="animate-tab-fade font-sans text-sm text-zinc-800 dark:text-zinc-250 leading-relaxed pl-0.5"
                        >
                          {msg.tabs ? (
                            <div className="space-y-4">
                              {activeTab === "textbook" && parseMarkdownText(msg.tabs.textbook)}
                              {activeTab === "simple" && parseMarkdownText(msg.tabs.simple)}
                              {activeTab === "realLife" && parseMarkdownText(msg.tabs.realLife)}
                              {activeTab === "examTips" && parseMarkdownText(msg.tabs.examTips)}
                              {activeTab === "keyPoints" && parseMarkdownText(msg.tabs.keyPoints)}
                              {extraTabs.map(et => activeTab === et.key && (
                                <div key={et.key} className="space-y-3">
                                  <h4 className="font-extrabold text-black dark:text-white border-b border-zinc-150 dark:border-zinc-900 pb-1.5 mb-2 font-display uppercase tracking-widest text-xs">
                                    {et.label}
                                  </h4>
                                  <div className="leading-relaxed">{renderTabContent(et.value)}</div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div>{parseMarkdownText(msg.content)}</div>
                          )}
                        </div>

                        {/* YouTube Video Recommendations - Structured grid with glowing cards */}
                        {msg.recommendedVideos && (
                          <div className="mt-8 pt-6 border-t border-zinc-150 dark:border-zinc-900 space-y-4">
                            <div className="flex items-center space-x-1.5 text-zinc-500 dark:text-zinc-400 text-[10px] uppercase font-bold tracking-widest">
                              <Play className="h-3 w-3 text-red-500 fill-red-500 animate-pulse" />
                              <span>Recommended Video Lessons</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              {msg.recommendedVideos.beginner && (
                                <button
                                  onClick={() => window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(msg.recommendedVideos!.beginner)}`, '_blank')}
                                  className="group flex flex-col justify-between p-4 bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80 rounded-xl hover:border-emerald-500/40 dark:hover:border-emerald-500/30 hover:bg-zinc-100/50 dark:hover:bg-zinc-900 hover:-translate-y-1 transition-all duration-300 text-left cursor-pointer"
                                >
                                  <div className="space-y-2">
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                                      🟢 Beginner
                                    </span>
                                    <p className="text-xs font-bold leading-snug text-zinc-800 dark:text-zinc-200 group-hover:text-black dark:group-hover:text-white transition-colors line-clamp-2">
                                      {msg.recommendedVideos.beginner}
                                    </p>
                                  </div>
                                  <div className="mt-4 flex items-center justify-between text-[9px] font-extrabold uppercase tracking-widest text-zinc-450 dark:text-zinc-500 group-hover:text-zinc-800 dark:group-hover:text-zinc-350 transition-colors">
                                    <span>Search Video</span>
                                    <ArrowRight className="h-3 w-3 transform group-hover:translate-x-1 transition-transform" />
                                  </div>
                                </button>
                              )}
                              {msg.recommendedVideos.intermediate && (
                                <button
                                  onClick={() => window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(msg.recommendedVideos!.intermediate)}`, '_blank')}
                                  className="group flex flex-col justify-between p-4 bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80 rounded-xl hover:border-amber-500/40 dark:hover:border-amber-500/30 hover:bg-zinc-100/50 dark:hover:bg-zinc-900 hover:-translate-y-1 transition-all duration-300 text-left cursor-pointer"
                                >
                                  <div className="space-y-2">
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                                      🟡 Intermediate
                                    </span>
                                    <p className="text-xs font-bold leading-snug text-zinc-800 dark:text-zinc-200 group-hover:text-black dark:group-hover:text-white transition-colors line-clamp-2">
                                      {msg.recommendedVideos.intermediate}
                                    </p>
                                  </div>
                                  <div className="mt-4 flex items-center justify-between text-[9px] font-extrabold uppercase tracking-widest text-zinc-450 dark:text-zinc-500 group-hover:text-zinc-800 dark:group-hover:text-zinc-350 transition-colors">
                                    <span>Search Video</span>
                                    <ArrowRight className="h-3 w-3 transform group-hover:translate-x-1 transition-transform" />
                                  </div>
                                </button>
                              )}
                              {msg.recommendedVideos.advanced && (
                                <button
                                  onClick={() => window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(msg.recommendedVideos!.advanced)}`, '_blank')}
                                  className="group flex flex-col justify-between p-4 bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80 rounded-xl hover:border-rose-500/40 dark:hover:border-rose-500/30 hover:bg-zinc-100/50 dark:hover:bg-zinc-900 hover:-translate-y-1 transition-all duration-300 text-left cursor-pointer"
                                >
                                  <div className="space-y-2">
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                                      🔴 Advanced
                                    </span>
                                    <p className="text-xs font-bold leading-snug text-zinc-800 dark:text-zinc-200 group-hover:text-black dark:group-hover:text-white transition-colors line-clamp-2">
                                      {msg.recommendedVideos.advanced}
                                    </p>
                                  </div>
                                  <div className="mt-4 flex items-center justify-between text-[9px] font-extrabold uppercase tracking-widest text-zinc-450 dark:text-zinc-500 group-hover:text-zinc-800 dark:group-hover:text-zinc-350 transition-colors">
                                    <span>Search Video</span>
                                    <ArrowRight className="h-3 w-3 transform group-hover:translate-x-1 transition-transform" />
                                  </div>
                                </button>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Simplify Trigger */}
                        {!msg.isLearningSupport && (
                          <div className="pt-4 flex flex-wrap items-center justify-between gap-3 text-[10px] border-t-0">
                            <div className="flex items-center space-x-1 text-zinc-450">
                              <HelpCircle className="h-3.5 w-3.5" />
                              <span className="uppercase font-bold tracking-wider">Confused by this?</span>
                            </div>
                            
                            <button
                              onClick={() => setShowSupportOptions(showSupportOptions === msg.id ? null : msg.id)}
                              className="font-extrabold uppercase tracking-wider hover:underline transition-all cursor-pointer text-zinc-500 hover:text-black dark:hover:text-white"
                            >
                              Simplify Explanation ▾
                            </button>
                          </div>
                        )}

                        {showSupportOptions === msg.id && (
                          <div className="p-3.5 bg-zinc-50 dark:bg-zinc-900/40 rounded-xl border border-zinc-150 dark:border-zinc-850 animate-fade-in space-y-2.5">
                            <p className="text-[10px] font-black uppercase tracking-wider text-zinc-500">
                              Select Re-explanation Method:
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {[
                                { id: "story", label: "📖 Story" },
                                { id: "classroom", label: "🏫 Dialog" },
                                { id: "visual", label: "👁️ Mental Image" },
                                { id: "analogy", label: "🍎 Analogy" },
                                { id: "step", label: "🔢 Steps" }
                              ].map((method) => (
                                <button
                                  key={method.id}
                                  onClick={() => handleSupportSelect(msg.id, method.id)}
                                  className="px-2.5 py-1.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-[10px] font-extrabold hover:border-black dark:hover:border-white transition-all cursor-pointer uppercase tracking-wider"
                                >
                                  {method.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Loading state indicator */}
      {loading && (
        <div className="py-4 border-t-0 max-w-3xl w-full mx-auto px-4 flex items-center space-x-2">
          <RefreshCw className="h-4 w-4 animate-spin text-zinc-450" />
          <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-500">
            Generating explanation...
          </span>
        </div>
      )}

      {/* Message InputCentered bottom section */}
      <div className="pb-6 pt-2 bg-white dark:bg-zinc-950 shrink-0">
        <div className="max-w-3xl w-full mx-auto px-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(inputValue);
            }}
            className="chat-input-container rounded-2xl flex items-center pr-2 pl-4 py-2 border border-zinc-200 dark:border-zinc-800 shadow-sm focus-within:ring-1 focus-within:ring-zinc-450 dark:focus-within:ring-zinc-650"
          >
            <input
              type="text"
              placeholder={
                chapter 
                  ? `Ask about ${chapter}...` 
                  : "Select a chapter to start..."
              }
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={loading}
              className="flex-1 bg-transparent text-[13px] leading-relaxed py-1 focus:outline-none text-zinc-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={loading || !inputValue.trim()}
              className="bg-black text-white dark:bg-white dark:text-black p-2 rounded-xl transition-all disabled:bg-zinc-100 dark:disabled:bg-zinc-900 disabled:text-zinc-400 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
          <div className="text-[9px] text-zinc-400 text-center mt-2.5 uppercase tracking-widest font-bold">
            Syllabus: Class {selectedClass} • {subject || "General"} Board Companion
          </div>
        </div>
      </div>
    </div>
  );
}
