import React from "react";
import { LayoutDashboard, CheckSquare, Calendar, Flame, Activity } from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isThinking: boolean;
  uncompletedTasksCount: number;
  riskyTasksCount: number;
}

export function Sidebar({ activeTab, setActiveTab, isThinking, uncompletedTasksCount, riskyTasksCount }: SidebarProps) {
  return (
    <aside className="sidebar w-[240px] select-none text-left">
      {/* SECTION 1: MAIN NAVIGATION */}
      <div className="sidebar-section">
        <h3 className="sidebar-label">PANEL_DECK</h3>
        
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`nav-item w-full text-left ${activeTab === "dashboard" ? "active" : ""}`}
        >
          <LayoutDashboard size={16} />
          <span>DASHBOARD</span>
        </button>

        <button
          onClick={() => setActiveTab("tasks")}
          className={`nav-item w-full text-left ${activeTab === "tasks" ? "active" : ""}`}
        >
          <CheckSquare size={16} />
          <span className="flex items-center justify-between w-full">
            <span>TASK_CONSOLE</span>
            {uncompletedTasksCount > 0 && (
              <span className="bg-red text-white text-[10px] font-black px-1.5 py-0.5 border border-black leading-none">
                {uncompletedTasksCount}
              </span>
            )}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("calendar")}
          className={`nav-item w-full text-left ${activeTab === "calendar" ? "active" : ""}`}
        >
          <Calendar size={16} />
          <span>CALENDAR_DECK</span>
        </button>

        <button
          onClick={() => setActiveTab("habits")}
          className={`nav-item w-full text-left ${activeTab === "habits" ? "active" : ""}`}
        >
          <Flame size={16} />
          <span>HABIT_GUN</span>
        </button>
      </div>

      {/* SECTION 2: AI COGNITION */}
      <div className="sidebar-section">
        <h3 className="sidebar-label">AGENT_CORE</h3>
        
        <button
          onClick={() => setActiveTab("agent-log")}
          className={`nav-item w-full text-left ${activeTab === "agent-log" ? "active" : ""}`}
        >
          <Activity size={16} className={isThinking ? "animate-spin text-lime" : ""} />
          <span>COGNITION_FEED</span>
        </button>
      </div>

      {/* FOOTER: RUNTIME STATUS */}
      <div className="mt-auto p-4 border-t border-dark-gray text-white">
        <div className="p-3 border-2 border-black bg-stone-900 font-mono text-[10px]">
          <div className="flex items-center gap-2 mb-1.5 justify-between">
            <span className="text-gray-400 font-bold uppercase">AGENT_STATE:</span>
            {isThinking ? (
              <span className="bg-lime text-black px-1.5 py-0.5 text-[8px] font-black animate-pulse uppercase">
                THINKING
              </span>
            ) : (
              <span className="bg-emerald-500 text-white px-1.5 py-0.5 text-[8px] font-black uppercase">
                MONITORING
              </span>
            )}
          </div>
          <div className="text-gray-500 mb-1 leading-normal">
            RISK_CONSTRAINTS: <span className="text-red font-black text-right">{riskyTasksCount} AT RISK</span>
          </div>
          <div className="text-gray-500 leading-normal">
            RUNTIME: <span className="text-lime">STABLE_3.5</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
