import React from "react";
import { 
  Award, 
  Flame, 
  Trophy, 
  TrendingUp, 
  Zap, 
  Calendar,
  Sparkles,
  Lock
} from "lucide-react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip 
} from "recharts";

interface ProgressTrackerProps {
  streak: number;
  xp: number;
  quizzesCount: number;
  mathPassed: number;
  sciencePassed: number;
  notesAnalyzed: number;
  historyScores: { date: string; score: number }[];
}

export default function ProgressTracker({
  streak,
  xp,
  quizzesCount,
  mathPassed,
  sciencePassed,
  notesAnalyzed,
  historyScores
}: ProgressTrackerProps) {
  
  const currentLevel = Math.floor(xp / 100) + 1;
  const xpInCurrentLevel = xp % 100;
  const xpNeededForNextLevel = 100 - xpInCurrentLevel;

  const badges = [
    {
      id: "streak_7",
      title: "🔥 7-Day Flame",
      description: "Maintain a study streak for 7 days in a row.",
      isUnlocked: streak >= 7,
      hint: "Study daily to keep your flame alive!"
    },
    {
      id: "math_master",
      title: "🧮 Math Master",
      description: "Score 8/10 or more in a Mathematics syllabus quiz.",
      isUnlocked: mathPassed > 0,
      hint: "Score 8+ on any Math quiz."
    },
    {
      id: "science_explorer",
      title: "📚 Science Explorer",
      description: "Score 8/10 or more in a Science syllabus quiz.",
      isUnlocked: sciencePassed > 0,
      hint: "Score 8+ on any Science quiz."
    },
    {
      id: "quiz_champion",
      title: "🏆 Quiz Champion",
      description: "Complete 5 or more syllabus quizzes.",
      isUnlocked: quizzesCount >= 5,
      hint: `Take ${Math.max(0, 5 - quizzesCount)} more quizzes.`
    },
    {
      id: "notes_scholar",
      title: "✍️ Notes Scholar",
      description: "Analyze study notes or textbooks in Notes Analyzer.",
      isUnlocked: notesAnalyzed > 0,
      hint: "Use the Notes Analyzer once."
    },
    {
      id: "smart_starter",
      title: "🚀 Smart Starter",
      description: "Take your very first syllabus quiz.",
      isUnlocked: quizzesCount >= 1,
      hint: "Complete your first quiz."
    }
  ];

  const defaultChartData = [
    { date: "Day 1", score: 0 },
    { date: "Day 2", score: 40 },
    { date: "Day 3", score: 50 },
    { date: "Day 4", score: 70 },
    { date: "Day 5", score: 60 },
    { date: "Day 6", score: 85 },
    { date: "Day 7", score: xp },
  ];

  const chartData = historyScores.length > 0 
    ? historyScores.map((h) => ({
        date: h.date,
        score: h.score * 10
      }))
    : defaultChartData;

  const unlockedCount = badges.filter(b => b.isUnlocked).length;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Header Info */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 pb-4">
        <h2 className="font-extrabold text-lg uppercase tracking-wider text-black dark:text-white font-display flex items-center space-x-2">
          <Award className="h-6 w-6 text-black dark:text-white" />
          <span>Achievements & Progress</span>
        </h2>
        <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-500 mt-1">
          Track learning scores, streaks, and unlock academic badges.
        </p>
      </div>

      {/* Level and XP Summary Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel border border-zinc-200 dark:border-zinc-800 p-6 rounded-lg shadow-sm space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-500">
              Student Level
            </span>
            <span className="bg-black text-white dark:bg-white dark:text-black text-[9px] px-2.5 py-0.5 rounded font-black uppercase tracking-wider">
              Level {currentLevel}
            </span>
          </div>

          <div className="text-center space-y-1">
            <span className="text-4xl font-black font-display text-black dark:text-white uppercase tracking-wider">
              Lvl {currentLevel}
            </span>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mt-1">
              {xpNeededForNextLevel} XP to Next Level
            </p>
          </div>

          {/* XP Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[9px] font-extrabold text-zinc-400 uppercase tracking-widest">
              <span>{xpInCurrentLevel} XP</span>
              <span>100 XP</span>
            </div>
            <div className="w-full bg-zinc-100 dark:bg-zinc-900 h-2 rounded overflow-hidden border border-zinc-200 dark:border-zinc-800">
              <div 
                className="bg-black dark:bg-white h-full rounded transition-all duration-300"
                style={{ width: `${xpInCurrentLevel}%` }}
              />
            </div>
          </div>
        </div>

        {/* Total XP and Streak Cards */}
        <div className="glass-panel border border-zinc-200 dark:border-zinc-800 p-6 rounded-lg shadow-sm flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-500 block">
              Total XP Earned
            </span>
            <span className="text-3xl font-black font-display text-black dark:text-white block uppercase tracking-wider">
              {xp} <span className="text-xs font-bold text-zinc-400">XP</span>
            </span>
            <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">
              Earned from quiz results
            </p>
          </div>
          <div className="border border-zinc-200 dark:border-zinc-800 p-3 rounded bg-zinc-50 dark:bg-zinc-905">
            <Zap className="h-6 w-6 text-black dark:text-white fill-black dark:fill-white" />
          </div>
        </div>

        <div className="glass-panel border border-zinc-200 dark:border-zinc-800 p-6 rounded-lg shadow-sm flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-500 block">
              Daily Streak
            </span>
            <span className="text-3xl font-black font-display text-black dark:text-white block uppercase tracking-wider">
              {streak} <span className="text-xs font-bold text-zinc-400">Days</span>
            </span>
            <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">
              Study daily to increase!
            </p>
          </div>
          <div className="border border-zinc-200 dark:border-zinc-800 p-3 rounded bg-zinc-50 dark:bg-zinc-905">
            <Flame className="h-6 w-6 text-black dark:text-white fill-black dark:fill-white" />
          </div>
        </div>
      </div>

      {/* Performance Graph */}
      <div className="glass-panel border border-zinc-200 dark:border-zinc-800 p-6 rounded-lg shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-150 dark:border-zinc-850 pb-3">
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-4 w-4 text-black dark:text-white" />
            <h3 className="font-extrabold uppercase tracking-wider text-black dark:text-white text-xs font-display">
              Syllabus Quiz History
            </h3>
          </div>
          <span className="text-[9px] uppercase tracking-widest font-black text-zinc-400 flex items-center space-x-1">
            <Calendar className="h-3.5 w-3.5" />
            <span>Scores</span>
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#71717a" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#71717a" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.1} />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={9} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={9} domain={[0, 100]} tickLine={false} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "#000", 
                  color: "#fff", 
                  borderRadius: "4px", 
                  fontSize: "10px",
                  border: "none",
                  textTransform: "uppercase"
                }}
              />
              <Area 
                type="monotone" 
                dataKey="score" 
                name="Score %"
                stroke="currentColor" 
                strokeWidth={2} 
                fillOpacity={1} 
                fill="url(#colorScore)" 
                className="text-zinc-800 dark:text-zinc-200"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Badges and Achievements Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 font-display flex items-center space-x-2">
            <Trophy className="h-4 w-4 text-black dark:text-white" />
            <span>Unlocked Badges ({unlockedCount} / {badges.length})</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {badges.map((badge) => {
            const isUnlocked = badge.isUnlocked;
            
            return (
              <div
                key={badge.id}
                className={`p-4 rounded-lg border transition-all duration-200 flex items-start space-x-3.5 relative overflow-hidden ${
                  isUnlocked
                    ? "bg-white dark:bg-zinc-950 border-black dark:border-white shadow-sm hover:scale-[1.01]"
                    : "bg-zinc-50/50 dark:bg-zinc-950/20 border-zinc-200 dark:border-zinc-850 opacity-50"
                }`}
              >
                <div className={`p-2 rounded border shrink-0 ${
                  isUnlocked
                    ? "bg-black text-white dark:bg-white dark:text-black border-transparent"
                    : "bg-zinc-100 dark:bg-zinc-900 text-zinc-400 border-zinc-200 dark:border-zinc-800"
                }`}>
                  {isUnlocked ? (
                    <Sparkles className="h-5 w-5" />
                  ) : (
                    <Lock className="h-5 w-5" />
                  )}
                </div>

                <div className="space-y-1">
                  <h4 className={`text-xs font-extrabold uppercase tracking-wider font-display ${
                    isUnlocked ? "text-black dark:text-white" : "text-zinc-400"
                  }`}>
                    {badge.title}
                  </h4>
                  <p className="text-[10px] text-zinc-500 leading-snug">
                    {badge.description}
                  </p>
                  {!isUnlocked && (
                    <span className="text-[8px] font-black text-zinc-400 block uppercase tracking-widest mt-1">
                      Unlock: {badge.hint}
                    </span>
                  )}
                  {isUnlocked && (
                    <span className="text-[8px] font-black text-black dark:text-white block uppercase tracking-widest mt-1">
                      Unlocked
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
