import React from "react";
import { 
  BookOpen, 
  MessageSquare, 
  Award, 
  FileText, 
  Flame,
  Plus
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  streak: number;
  selectedClass: number;
  subject: string;
}

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  streak,
  selectedClass,
  subject
}: SidebarProps) {
  const menuItems = [
    { id: "chat", label: "AI Tutor", icon: MessageSquare },
    { id: "quiz", label: "Syllabus Quiz", icon: BookOpen },
    { id: "analyzer", label: "Notes Analyzer", icon: FileText },
    { id: "dashboard", label: "Achievements", icon: Award },
  ];

  return (
    <aside className="w-60 bg-zinc-950 text-zinc-200 flex flex-col h-full shrink-0 border-r border-zinc-900">
      {/* Brand Header */}
      <div className="p-5 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="font-extrabold text-sm uppercase tracking-wider text-white font-display">
            SSC Companion
          </span>
          <span className="text-[8px] bg-zinc-800 text-zinc-300 px-1.5 py-0.5 rounded font-mono font-bold tracking-normal uppercase">
            v1.0
          </span>
        </div>
      </div>

      {/* New Chat Button / Quick Actions */}
      <div className="px-3 pb-3">
        <button
          onClick={() => setActiveTab("chat")}
          className="w-full flex items-center justify-center space-x-2 p-2.5 rounded-lg border border-zinc-800 hover:bg-zinc-900 transition-colors text-xs font-semibold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>New Chat Session</span>
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto scrollbar-none">
        <div className="text-[9px] uppercase font-black tracking-widest text-zinc-600 px-2.5 mb-2 block">
          Menu
        </div>
        
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors text-left cursor-pointer ${
                isActive
                  ? "bg-zinc-900 text-white font-bold"
                  : "text-zinc-400 hover:bg-zinc-900/40 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Streak and Info footer (Clean ChatGPT layout) */}
      <div className="p-4 border-t border-zinc-900 bg-zinc-950 space-y-3.5">
        {/* Streak details */}
        <div className="flex items-center justify-between text-xs px-1">
          <div className="flex items-center space-x-1.5 text-zinc-400">
            <Flame className="h-4 w-4 text-orange-500 fill-orange-500" />
            <span className="text-[10px] uppercase font-bold tracking-wider">Streak</span>
          </div>
          <span className="font-extrabold text-white">
            {streak} {streak === 1 ? "day" : "days"}
          </span>
        </div>

        {/* Course detail metadata */}
        <div className="bg-zinc-900/60 rounded-lg p-2.5 space-y-1 text-[10px] text-zinc-500 font-semibold tracking-wide uppercase border border-zinc-900">
          <div className="flex justify-between">
            <span>Class:</span>
            <span className="text-zinc-350">Class {selectedClass}</span>
          </div>
          <div className="flex justify-between">
            <span>Subject:</span>
            <span className="text-zinc-350 truncate block max-w-[100px]">{subject || "None"}</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
