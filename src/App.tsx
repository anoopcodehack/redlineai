import React, { useState, useEffect } from "react";
import { Topbar } from "./components/Topbar";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./components/Dashboard";
import { TaskInput } from "./components/TaskInput";
import { TaskList } from "./components/TaskList";
import { CalendarView } from "./components/CalendarView";
import { HabitTracker } from "./components/HabitTracker";
import { AgentFeed } from "./components/AgentFeed";
import { useTasks } from "./hooks/useTasks";
import { useAgent } from "./hooks/useAgent";
import { Play, Sparkles, Terminal, ShieldAlert } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [proactiveScanCount, setProactiveScanCount] = useState(0);

  // Load Firestore task synchronization
  const {
    user,
    authLoading,
    isSandbox,
    loginWithGoogle,
    logout,
    updateUserProfile,
    tasks,
    habits,
    nudges,
    logs,
    loading,
    addTask,
    updateTask,
    deleteTask,
    addHabit,
    completeHabit,
    deleteHabit,
    markNudgeRead,
    deleteNudge,
    clearNudges,
    clearLogs,
    batchWriteState
  } = useTasks();

  // Load AI Server-side Agent execution hooks
  const { isThinking, error, triggerAgentCycle } = useAgent(
    tasks,
    habits,
    batchWriteState
  );

  // Extract recommendations dynamically from logs
  const recommendations = logs
    .filter((l) => l.toolName === "recommend_action")
    .map((l) => l.message);

  // -----------------------------------------------------------
  // PROACTIVE DEADLINE MONITOR (CRITICAL AGENTIC FEATURE)
  // Runs entirely on its own timer list, scanning in background
  // -----------------------------------------------------------
  useEffect(() => {
    if (!user || loading) return;

    // Run proactive monitoring cycle every 20 seconds
    const interval = setInterval(async () => {
      const now = Date.now();
      
      // Determine if there are overdue active tasks, or tasks whose estimated weight has exceeded time limits
      const pendingTasks = tasks.filter(t => t.status !== "completed" && t.status !== "missed");
      
      let needsAutonomousIntervention = false;
      let reason = "";

      for (const t of pendingTasks) {
        const deadlineTime = new Date(t.deadline).getTime();
        const diffMs = deadlineTime - now;
        const hoursLeft = diffMs / (1000 * 60 * 60);

        // Scenario 1: Deadline has completely lapsed, must be updated to missed
        if (hoursLeft <= 0) {
          needsAutonomousIntervention = true;
          reason = `Deadline for task "${t.title}" has lapsed. Autonomously flag to missed.`;
          break;
        }

        // Scenario 2: High risk identified that hasn't been evaluated on the task yet
        const expectedDuration = t.estimatedTime || 1;
        if (hoursLeft <= expectedDuration && t.riskLevel !== "high") {
          needsAutonomousIntervention = true;
          reason = `Task "${t.title}" remaining window is smaller than scheduled effort. Trigger audit.`;
          break;
        }
      }

      setProactiveScanCount(prev => prev + 1);

      if (needsAutonomousIntervention) {
        console.log(`[ProactiveMonitor] Autonomous trigger starting. Reason: ${reason}`);
        triggerAgentCycle("PROACTIVE_CHECK");
      }
    }, 20000);

    return () => clearInterval(interval);
  }, [user, tasks, loading]);

  // Initial trigger
  useEffect(() => {
    if (!user || loading) return;
    if (tasks.length > 0 && logs.length === 0) {
      triggerAgentCycle("INITIAL");
    }
  }, [user, loading, tasks.length]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-stone-900 border-[6px] border-black text-white flex items-center justify-center p-8 font-mono">
        <div className="max-w-md w-full border-4 border-white bg-black p-6 brutalist-shadow-lg text-center space-y-4">
          <Terminal size={40} className="mx-auto text-red animate-pulse stroke-[3]" />
          <h2 className="text-2xl font-black uppercase tracking-wider">BOOTING_REDLINE_OS</h2>
          <div className="h-2 bg-stone-850 w-full overflow-hidden border border-white">
            <div className="h-full bg-lime animate-pulse w-2/3"></div>
          </div>
          <p className="text-xs font-mono text-gray-500 text-stone-500">
            CONNECTING COMPLIANCE FIRESTORE REALTIME SHARDS...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-off-white flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-white border-4 border-black p-8 brutalist-shadow-lg text-left space-y-6">
          <div className="border-4 border-black p-4 bg-red text-white">
            <h1 className="text-3xl font-[950] tracking-tighter uppercase leading-none text-white">
              REDLINE AI
            </h1>
            <p className="text-[10px] uppercase tracking-widest font-mono text-white/90 mt-1">
              PROACTIVE COMPLIANCE ENGINE // LAST-MINUTE PROTECTION
            </p>
          </div>

          <p className="text-sm font-bold text-black leading-relaxed">
            Anonymous authentication failed or restricted on this workspace. Connect your official Google account to activate real-time compliance tracking, autonomous audits, and predictive risk alerts.
          </p>

          <div className="bg-stone-50 border-2 border-black p-4 text-xs font-mono space-y-2">
            <div className="flex justify-between font-bold text-black border-b border-stone-200 pb-1">
              <span>SYSTEM_AUTHENTICATOR</span>
              <span className="text-[#e5473b]">REQUIRED</span>
            </div>
            <p className="text-gray text-[11px] leading-tight font-extrabold pb-1">
              All compliance data is securely structured in Firestore and isolated to your authenticated account ID.
            </p>
          </div>

          <button
            onClick={() => loginWithGoogle()}
            className="w-full brutalist-button-lime py-3 px-4 font-black flex items-center justify-center gap-2 cursor-pointer transition-transform duration-75 active:translate-x-0.5 active:translate-y-0.5"
          >
            <Sparkles size={16} className="fill-black animate-pulse" />
            SIGN IN WITH GOOGLE
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-900 border-[6px] border-black text-white flex items-center justify-center p-8 font-mono">
        <div className="max-w-md w-full border-4 border-white bg-black p-6 brutalist-shadow-lg text-center space-y-4">
          <Terminal size={40} className="mx-auto text-red animate-pulse stroke-[3]" />
          <h2 className="text-2xl font-black uppercase tracking-wider">SYNCHRONIZING_CORE</h2>
          <div className="h-2 bg-stone-850 w-full overflow-hidden border border-white">
            <div className="h-full bg-lime animate-pulse w-4/5"></div>
          </div>
          <p className="text-xs font-mono text-gray-500 text-stone-500">
            LOADING REALTIME TIMECODES FROM USER DATA...
          </p>
        </div>
      </div>
    );
  }

  const uncompletedTasksCount = tasks.filter(t => t.status !== "completed" && t.status !== "missed").length;
  const riskyTasksCount = tasks.filter(t => t.status !== "completed" && t.riskLevel === "high").length;

  return (
    <div className="min-h-screen grid grid-rows-[auto_1fr] bg-off-white">
      {/* Upper Border Topbar */}
      <Topbar
        nudges={nudges}
        onMarkRead={markNudgeRead}
        onDeleteNudge={deleteNudge}
        onClearAll={clearNudges}
        user={user}
        isSandbox={isSandbox}
        onUpdateProfile={updateUserProfile}
        onLogout={logout}
      />

      {/* Main Structural Body */}
      <div className="flex relative">
        {/* Fixed Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isThinking={isThinking}
          uncompletedTasksCount={uncompletedTasksCount}
          riskyTasksCount={riskyTasksCount}
        />

        {/* Content canvas space */}
        <main className="flex-1 p-6 md:p-8 min-h-[calc(100vh-64px)] overflow-y-auto">
          {/* Header Action Section */}
          <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-4 border-black pb-4">
            <div>
              <h2 className="text-3xl font-black uppercase tracking-tight flex items-center gap-2">
                {activeTab === "dashboard" && "DASHBOARD_CENTER"}
                {activeTab === "tasks" && "DEADLINE_CONSOLE"}
                {activeTab === "calendar" && "CALENDAR_GRID"}
                {activeTab === "habits" && "RECURRING_MOMENTUM"}
                {activeTab === "agent-log" && "AI_COGNITION_TRACE"}
              </h2>
              <p className="text-xs font-bold text-gray-500 mt-1">
                {activeTab === "dashboard" && "Performance vectors, risk audits, and tactical advice."}
                {activeTab === "tasks" && "Write task items, dictate titles, and supervise deadline risktops."}
                {activeTab === "calendar" && "Weekly schedule allocation mapped to precise dates."}
                {activeTab === "habits" && "Daily repetition trackers with zero-tolerance streak controls."}
                {activeTab === "agent-log" && "Under the hood trace lines representing exact Gemini tool evaluations."}
              </p>
            </div>

            {/* Quick Trigger Agent Button */}
            <div className="flex items-center gap-3">
              {/* Proactive monitor pulse */}
              <div className="hidden lg:flex items-center gap-2 bg-white border-2 border-black py-1.5 px-3 font-mono text-[9px]">
                <span className="w-2 h-2 rounded-full bg-lime animate-pulse border border-black"></span>
                <span className="font-extrabold uppercase text-black">
                  SURVEILLANCE_CHECKS: {proactiveScanCount} RUNS
                </span>
              </div>

              <button
                onClick={() => triggerAgentCycle("MANUAL_AUDIT")}
                disabled={isThinking}
                className="brutalist-button-lime text-xs py-2 px-4 flex items-center gap-1.5 cursor-pointer uppercase shadow-[2px_2px_0px_var(--black)] relative z-40"
              >
                <Sparkles size={13} className="fill-black" />
                {isThinking ? "EVALUATING..." : "RUN_AI_AUDIT"}
              </button>
            </div>
          </div>

          {/* Error notifications */}
          {error && (
            <div className="bg-red text-white brutalist-border-sm p-4 mb-6 flex items-start gap-2">
              <ShieldAlert size={20} className="shrink-0" />
              <div>
                <span className="text-[9px] font-black uppercase bg-black text-white px-2 border border-white">
                  ERROR_CODE_ALERT
                </span>
                <p className="text-xs font-extrabold mt-1">
                  Could not trigger AI audit: {error}. Check your internet connection or reload the dashboard.
                </p>
              </div>
            </div>
          )}

          {/* Active Router Frame */}
          <div className="pb-12">
            {activeTab === "dashboard" && (
              <Dashboard
                tasks={tasks}
                habits={habits}
                nudges={nudges}
                recommendations={recommendations}
                isSandbox={isSandbox}
                onMarkRead={markNudgeRead}
                onDeleteNudge={deleteNudge}
              />
            )}

            {activeTab === "tasks" && (
              <div className="space-y-8">
                <TaskInput
                  onAddTask={addTask}
                  onTriggerAgent={triggerAgentCycle}
                />
                <TaskList
                  tasks={tasks}
                  onUpdateStatus={(taskId, status) => updateTask(taskId, { status })}
                  onDelete={deleteTask}
                  onTriggerAgent={triggerAgentCycle}
                />
              </div>
            )}

            {activeTab === "calendar" && (
              <CalendarView
                tasks={tasks}
                onUpdateStatus={(taskId, status) => updateTask(taskId, { status })}
                onTriggerAgent={triggerAgentCycle}
              />
            )}

            {activeTab === "habits" && (
              <HabitTracker
                habits={habits}
                onAddHabit={addHabit}
                onCompleteHabit={completeHabit}
                onDeleteHabit={deleteHabit}
              />
            )}

            {activeTab === "agent-log" && (
              <AgentFeed
                logs={logs}
                isThinking={isThinking}
                onClearLogs={clearLogs}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
