import React from "react";
import { GraduationCap, Trophy, BookOpen, Eye } from "lucide-react";

export type LearningMode = "teacher" | "exam" | "story" | "visual";

interface LearningModesProps {
  currentMode: LearningMode;
  setMode: (mode: LearningMode) => void;
}

export default function LearningModes({ currentMode, setMode }: LearningModesProps) {
  const modesList = [
    {
      id: "teacher" as LearningMode,
      label: "🏫 Teacher Mode",
      desc: "Detailed classroom teaching with step-by-step explanations.",
      icon: GraduationCap,
    },
    {
      id: "exam" as LearningMode,
      label: "🎯 Exam Mode",
      desc: "Formulas, standard definitions, and SSC Board question focus.",
      icon: Trophy,
    },
    {
      id: "story" as LearningMode,
      label: "📖 Story Mode",
      desc: "Learn through characters and narrative fables.",
      icon: BookOpen,
    },
    {
      id: "visual" as LearningMode,
      label: "👁️ Visual Mode",
      desc: "Layout diagrams, charts, and descriptive structures.",
      icon: Eye,
    }
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 font-display">
          Learning Mode
        </h3>
        <span className="text-[9px] bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 px-2 py-0.5 rounded font-black uppercase tracking-widest">
          Active
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {modesList.map((m) => {
          const Icon = m.icon;
          const isActive = currentMode === m.id;
          
          return (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`p-3 rounded-lg border text-left flex flex-col justify-between transition-all duration-150 cursor-pointer ${
                isActive 
                  ? "bg-black text-white dark:bg-white dark:text-black border-black dark:border-white shadow-sm"
                  : "border-zinc-250 dark:border-zinc-800 text-zinc-700 dark:text-zinc-350 hover:bg-zinc-50 dark:hover:bg-zinc-950"
              }`}
            >
              <div className="flex items-center space-x-2">
                <Icon className="h-4 w-4" />
                <span className="text-xs font-bold font-display uppercase tracking-wider">{m.label}</span>
              </div>
              <p className={`text-[10px] mt-1.5 leading-normal ${isActive ? "text-zinc-300 dark:text-zinc-700" : "text-zinc-500"}`}>
                {m.desc}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
