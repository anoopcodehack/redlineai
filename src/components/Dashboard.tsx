import React from "react";
import { Task, Habit, Nudge } from "../types";
import { Flame, CheckSquare, Target, AlertTriangle, ShieldCheck, TrendingUp, Sparkles } from "lucide-react";

interface DashboardProps {
  tasks: Task[];
  habits: Habit[];
  nudges: Nudge[];
  recommendations: string[];
  isSandbox?: boolean;
  onMarkRead: (nudgeId: string) => void;
  onDeleteNudge: (nudgeId: string) => void;
}

export function Dashboard({ tasks, habits, nudges, recommendations, isSandbox, onMarkRead, onDeleteNudge }: DashboardProps) {
  // 1. Completion calculations
  const completed = tasks.filter((t) => t.status === "completed").length;
  const missed = tasks.filter((t) => t.status === "missed" || (new Date(t.deadline).getTime() < Date.now() && t.status !== "completed")).length;
  const totalConcluded = completed + missed;
  const onTimeRate = totalConcluded > 0 ? Math.round((completed / totalConcluded) * 100) : 100;

  // 2. Streaks from habits
  const highestStreak = habits.length > 0 ? Math.max(...habits.map((h) => h.streak || 0)) : 0;

  // 3. Risks count
  const pendingCount = tasks.filter((t) => t.status === "pending" || t.status === "in-progress").length;
  const highRiskCount = tasks.filter((t) => t.status !== "completed" && t.riskLevel === "high").length;
  const mediumRiskCount = tasks.filter((t) => t.status !== "completed" && t.riskLevel === "medium").length;
  const lowRiskCount = tasks.filter((t) => t.status !== "completed" && (t.riskLevel === "low" || !t.riskLevel)).length;

  // 4. Critical active nudges
  const activeCriticalNudges = nudges.filter((n) => !n.read && n.severity === "critical");

  return (
    <div className="space-y-6 text-left">
      {/* Sandbox Offline Sync Disclaimer */}
      {isSandbox && (
        <div className="bg-lime text-black border-4 border-black brutalist-shadow p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
          <div className="flex items-center gap-3">
            <Sparkles size={24} className="shrink-0 text-red fill-current" />
            <div>
              <span className="text-[9px] font-[900] uppercase text-white bg-black px-1.5 py-0.5 tracking-wider border border-black">
                SANDBOX_WORKSPACE_ENGAGED
              </span>
              <p className="text-xs font-extrabold mt-1 leading-tight uppercase font-mono">
                Operating inside dynamic guest simulation with client-side localStorage. Real-time tools are fully active.
              </p>
            </div>
          </div>
          <div className="text-[10px] bg-white border border-black px-2 py-1 font-mono uppercase font-black shrink-0">
            SECURE_OFFLINE_SHARDS
          </div>
        </div>
      )}

      {/* 4. CRUNCH NOTICE FLASH - Elevated at top if any critical nudges remain unread */}
      {activeCriticalNudges.length > 0 && (
        <div className="bg-red text-white brutalist-border brutalist-shadow p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 select-none">
          <div className="flex items-start gap-4">
            <AlertTriangle size={32} className="shrink-0 stroke-[2.5] animate-pulse" />
            <div>
              <span className="text-[10px] font-black uppercase text-black bg-lime border border-black px-2 py-0.5 tracking-wider">
                CRITICAL_RISK_BREACH
              </span>
              <h3 className="text-lg font-black uppercase tracking-tight mt-1 leading-tight">
                AGENT WARNING: CRITICAL DEADLINES UNFOLDING RIGHT NOW
              </h3>
              <p className="text-xs font-bold font-mono mt-1 text-red-50">
                "{activeCriticalNudges[0].message}"
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-stretch md:self-auto shrink-0">
            <button
              onClick={() => onMarkRead(activeCriticalNudges[0].id)}
              className="flex-1 md:flex-none text-center bg-black text-white hover:bg-neutral-900 border-2 border-black text-xs font-black px-3 py-1.5 uppercase transition-transform active:translate-y-0.5"
            >
              ACKNOWLEDGE
            </button>
            <button
              onClick={() => onDeleteNudge(activeCriticalNudges[0].id)}
              className="flex-1 md:flex-none text-center bg-white text-black hover:bg-neutral-100 border-2 border-black text-xs font-black px-3 py-1.5 uppercase transition-transform active:translate-y-0.5"
            >
              WIPE ALERT
            </button>
          </div>
        </div>
      )}

      {/* 1. Bento Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* On-Time Completion Rate */}
        <div className="bg-white brutalist-border brutalist-shadow p-5 flex flex-col justify-between">
          <div>
            <span className="text-xs font-black uppercase text-gray flex items-center gap-1">
              <ShieldCheck size={14} className="text-green-500" /> ONTIME_RATE
            </span>
            <p className="text-4xl font-black mt-2 text-black leading-none">{onTimeRate}%</p>
          </div>
          <span className="text-[9px] font-mono text-gray mt-5 block uppercase mr-auto border border-black bg-stone-50 px-1.5 font-bold">
            {completed} done • {missed} missed
          </span>
        </div>

        {/* Highest Streak */}
        <div className="bg-white brutalist-border brutalist-shadow p-5 flex flex-col justify-between">
          <div>
            <span className="text-xs font-black uppercase text-gray flex items-center gap-1">
              <Flame size={14} className="text-red animate-pulse" /> CURRENT_STREAK
            </span>
            <p className="text-4xl font-black mt-2 text-red leading-none">{highestStreak} DAYS</p>
          </div>
          <span className="text-[9px] font-mono text-gray mt-5 block uppercase mr-auto border border-black bg-slate-50 px-1.5 font-bold">
            from active habits list
          </span>
        </div>

        {/* Active Backlogs */}
        <div className="bg-white brutalist-border brutalist-shadow p-5 flex flex-col justify-between">
          <div>
            <span className="text-xs font-black uppercase text-gray flex items-center gap-1">
              <CheckSquare size={14} className="text-black" /> CONSOLE_QUEUE
            </span>
            <p className="text-4xl font-black mt-2 text-black leading-none">{pendingCount} ACTIVE</p>
          </div>
          <span className="text-[9px] font-mono text-gray mt-5 block uppercase mr-auto border border-black bg-stone-50 px-1.5 font-bold">
            tasks pending processing
          </span>
        </div>

        {/* Risk Metrics */}
        <div className="bg-white brutalist-border brutalist-shadow p-5 flex flex-col justify-between col-span-1">
          <div>
            <span className="text-xs font-black uppercase text-gray flex items-center gap-1">
              <Target size={14} className="text-red" /> RISK_PROFILE
            </span>
            <div className="mt-2 space-y-1">
              <div className="flex justify-between items-center text-xs font-extrabold text-red">
                <span>HIGH:</span>
                <span>{highRiskCount}</span>
              </div>
              <div className="flex justify-between items-center text-xs font-extrabold text-amber-500">
                <span>MED:</span>
                <span>{mediumRiskCount}</span>
              </div>
              <div className="flex justify-between items-center text-xs font-extrabold text-lime-600">
                <span>LOW:</span>
                <span>{lowRiskCount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2 & 3. Column Block Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Recommendation card */}
        <div className="bg-lime-50/10 brutalist-border-sm p-6 bg-white md:col-span-2 space-y-4">
          <span className="bg-lime text-black border border-black font-black text-[10px] px-2 py-0.5 uppercase tracking-widest inline-flex items-center gap-1">
            <Sparkles size={11} className="fill-black" />
            AI_AGENT_PROACTIVE_ADVICE
          </span>
          <h3 className="text-xl font-black uppercase mt-1 leading-tight text-black border-b-2 border-black pb-2">
            TACTICAL RECOMMENDATIONS
          </h3>

          <div className="space-y-3">
            {recommendations.length === 0 ? (
              <div className="p-4 border border-dashed border-black bg-stone-50 text-xs font-extrabold text-gray text-center">
                Observe task patterns and complete habit checks. Run the core agent check to formulate tactical recommendations.
              </div>
            ) : (
              recommendations.map((rec, i) => (
                <div key={i} className="p-3 border-l-4 border-lime-500 bg-lime-50/30 font-bold leading-relaxed text-xs text-black">
                  "{rec}"
                </div>
              ))
            )}
          </div>
        </div>

        {/* Static Brutalist Motivator block */}
        <div className="bg-black text-white brutalist-border p-6 flex flex-col justify-between">
          <h3 className="font-sans font-black text-lg tracking-tight uppercase border-b border-stone-800 pb-2 flex items-center justify-between">
            REDLINE_RULES
            <TrendingUp size={16} className="text-red animate-pulse" />
          </h3>
          <ul className="text-xs font-mono text-gray-400 space-y-3 my-4 list-decimal pl-4">
            <li>Passive warnings fail. RedlineAI actively rearranges your queue so you focus on what actually matters.</li>
            <li>Compression of estimations allows window breathing. Trust the AI schedule reductions.</li>
            <li>Completed habits build streaks of steel. Skip today, streak resets to zero.</li>
          </ul>
          <div className="text-[9px] font-mono text-lime font-black mt-auto uppercase text-right tracking-wider">
            // TERMINATION_CODE_SYSTEM_ARMED
          </div>
        </div>
      </div>

      {/* 5. Autonomous Engine status block */}
      <div className="bg-white brutalist-border brutalist-shadow p-6 text-left">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-black pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#c8f000] border-2 border-black animate-pulse" />
            <h3 className="text-lg font-black uppercase text-black">
              AUTONOMOUS_SCHEDULING_ENGINE
            </h3>
          </div>
          <span className="text-[10px] bg-black text-white px-2 py-0.5 border border-black font-mono font-black uppercase">
            Surveillance Mode: ACTIVE
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-black">
          <div className="border border-dashed border-gray-300 p-3 bg-stone-50">
            <strong className="block uppercase font-black tracking-wide text-[10px] text-gray-500 mb-1 font-mono">
              Active Polling Interval
            </strong>
            <p className="font-extrabold font-mono text-sm">Every 20 Seconds</p>
            <p className="text-gray-500 mt-1 leading-tight font-mono text-[11px]">
              Scans all active tasks and compares completion effort limits against the real current time.
            </p>
          </div>
          <div className="border border-dashed border-gray-300 p-3 bg-stone-50">
            <strong className="block uppercase font-black tracking-wide text-[10px] text-gray-500 mb-1 font-mono">
              Mitigation Heuristics
            </strong>
            <p className="font-extrabold font-mono text-sm">Self-Revising State</p>
            <p className="text-gray-500 mt-1 leading-tight font-mono text-[11px]">
              If deadline buffers overlap estimated durations, RedlineAI autonomously runs schedule compression up to 40%.
            </p>
          </div>
          <div className="border border-dashed border-gray-300 p-3 bg-stone-50">
            <strong className="block uppercase font-black tracking-wide text-[10px] text-gray-500 mb-1 font-mono">
              Overdue Force Shutdown
            </strong>
            <p className="font-extrabold font-mono text-sm">Zero Grace Timeout</p>
            <p className="text-gray-500 mt-1 leading-tight font-mono text-[11px]">
              Automatically logs pending tasks with missed deadline windows as missed to guard streak integrity.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
