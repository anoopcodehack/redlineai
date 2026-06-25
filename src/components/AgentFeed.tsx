import React from "react";
import { AgentLog } from "../types";
import { Terminal, Cpu, Trash2, HelpCircle, AlertCircle, HardDriveDownload } from "lucide-react";

interface AgentFeedProps {
  logs: AgentLog[];
  isThinking: boolean;
  onClearLogs: () => void;
}

export function AgentFeed({ logs, isThinking, onClearLogs }: AgentFeedProps) {
  return (
    <div className="space-y-6 text-left">
      {/* Header bar */}
      <div className="bg-white brutalist-border brutalist-shadow p-4 flex justify-between items-center">
        <h3 className="text-lg font-black uppercase flex items-center gap-2">
          <Terminal size={18} className="text-red animate-pulse" />
          COGNITIVE_REASONING_CONSOLE
        </h3>
        {logs.length > 0 && (
          <button
            onClick={onClearLogs}
            className="text-xs font-black uppercase tracking-wider text-red hover:bg-black hover:text-white border border-black py-1 px-3 bg-white cursor-pointer transition-colors"
          >
            CLEAR_CONGNITION_CACHE
          </button>
        )}
      </div>

      {/* Renders logs */}
      <div className="space-y-4">
        {/* Thinking State Animation */}
        {isThinking && (
          <div className="brutalist-border-sm p-4 bg-lime/10 border-lime-500 flex items-start gap-4">
            <Cpu className="text-lime animate-spin shrink-0 stroke-[2.5]" size={24} />
            <div className="space-y-1">
              <span className="bg-lime text-black border border-black font-black text-[9px] px-2 py-0.5 uppercase tracking-widest animate-pulse">
                AGENT_COGNITION_ENGAGED
              </span>
              <h4 className="font-black text-black">RedlineAI is executing schedule heuristics...</h4>
              <p className="text-xs font-mono text-dark-gray leading-tight">
                Iterating Gemini model weights • Calling tool: check_deadline_risk • Recalibrating sorting queues • Rebuilding schedules
              </p>
            </div>
          </div>
        )}

        {logs.length === 0 && !isThinking ? (
          <div className="bg-stone-50 border-4 border-dashed border-black p-12 text-center">
            <p className="font-extrabold uppercase text-gray text-sm">
              Console Empty. Logs trigger autonomously whenever you create tasks, modify status, or when the deadline monitor scans.
            </p>
          </div>
        ) : (
          logs.map((log) => {
            const timeStr = new Date(log.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit"
            });

            return (
              <div
                key={log.id}
                className={`brutalist-border-sm p-4 bg-white relative flex flex-col md:flex-row md:items-start md:gap-4 border-black`}
              >
                {/* Visual Icon indicator */}
                <div className={`w-10 h-10 border-2 border-black flex items-center justify-center shrink-0 mb-3 md:mb-0 ${
                  log.toolName === "replan_schedule" 
                    ? "bg-red text-white" 
                    : log.toolName === "send_nudge" 
                    ? "bg-lime text-black" 
                    : log.toolName === "prioritize_tasks" 
                    ? "bg-black text-white" 
                    : "bg-stone-100 text-black"
                }`}>
                  <Cpu size={16} />
                </div>

                {/* Log info content */}
                <div className="space-y-1 f-grow">
                  <div className="flex flex-wrap items-center gap-1.5 md:gap-3 mb-1">
                    <span className="text-[10px] font-mono text-gray font-bold">
                      [{timeStr}]
                    </span>
                    <span className="text-[9px] font-mono text-white bg-black px-1.5 border border-black uppercase font-black">
                      {log.toolName ? `TOOL_${log.toolName.toUpperCase()}` : "CORE_AGENT_DIRECTIVE"}
                    </span>
                  </div>

                  <h4 className="text-sm font-black uppercase text-black">
                    {log.title}
                  </h4>

                  <p className="text-xs text-black font-extrabold leading-tight">
                    {log.message}
                  </p>

                  {log.reasoning && (
                    <div className="mt-2 p-2.5 bg-light-gray border border-black/10 text-[11px] font-semibold text-dark-gray leading-snug">
                      <strong className="text-black block text-[10px] uppercase font-black tracking-normal mb-0.5">
                        UNDERLYING_REASONING & TRADEOFFS:
                      </strong>
                      "{log.reasoning}"
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
