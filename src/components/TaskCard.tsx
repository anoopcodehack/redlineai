import React from "react";
import { Clock, Trash2, CheckCircle2, Play, CornerDownRight, Skull, RefreshCw, AlertTriangle } from "lucide-react";
import { Task } from "../types";

interface TaskCardProps {
  task: Task;
  onUpdateStatus: (taskId: string, status: Task["status"]) => void;
  onDelete: (taskId: string) => void;
  onTriggerAgent: (trigger: string, updatedTasks?: any[]) => void;
  tasksList: Task[]; // so we can simulate the trigger with the modified list
}

export function TaskCard({ task, onUpdateStatus, onDelete, onTriggerAgent, tasksList }: TaskCardProps) {
  const isOverdue = new Date(task.deadline).getTime() < Date.now() && task.status !== "completed";
  const deadlineFormated = new Date(task.deadline).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  // Calculate remaining hrs
  const hoursLeft = (new Date(task.deadline).getTime() - Date.now()) / (1000 * 60 * 60);

  // Styling based on risk level
  let borderColor = "border-black";
  let statusBadge = "bg-stone-100 text-black";
  let riskBanner = null;

  if (task.status === "completed") {
    borderColor = "border-success bg-lime-50/20";
    statusBadge = "bg-success text-white";
  } else if (task.status === "missed" || isOverdue) {
    borderColor = "border-red-600 bg-red-50/35";
    statusBadge = "bg-red text-white";
    riskBanner = (
      <span className="flex items-center gap-1 bg-red text-white text-[9px] font-black uppercase px-2 py-0.5 border border-black animate-pulse">
        <Skull size={10} className="fill-white" />
        MISSED_DEADLINE
      </span>
    );
  } else if (task.riskLevel === "high") {
    borderColor = "border-red bg-amber-50/30";
    statusBadge = "bg-red text-white animate-pulse";
    riskBanner = (
      <span className="flex items-center gap-1 bg-red text-white text-[9px] font-black uppercase px-2 py-0.5 border border-black animate-ping-custom">
        <AlertTriangle size={10} />
        CRITICAL_RISK 🚨
      </span>
    );
  } else if (task.riskLevel === "medium") {
    borderColor = "border-amber-500 bg-orange-50/10";
    statusBadge = "bg-amber-500 text-black";
    riskBanner = (
      <span className="flex items-center gap-1 bg-lime text-black text-[9px] font-black uppercase px-2 py-0.5 border border-black">
        WARNING RISK ⚠️
      </span>
    );
  } else {
    borderColor = "border-black";
  }

  const handleStatusChange = async (newStatus: Task["status"]) => {
    // Generate the modified list of tasks to instantly send to the agent trigger loop
    // so it doesn't wait for Firestore sync delay
    const updatedTasks = tasksList.map(t => t.id === task.id ? { ...t, status: newStatus } : t);
    onUpdateStatus(task.id, newStatus);
    onTriggerAgent("TASK_STATUS_CHANGED", updatedTasks);
  };

  const handleDeleteClick = () => {
    const updatedTasks = tasksList.filter(t => t.id !== task.id);
    onDelete(task.id);
    onTriggerAgent("TASK_DELETED", updatedTasks);
  };

  return (
    <div className={`brutalist-border-sm p-4 bg-white relative flex flex-col justify-between transition-all ${borderColor} ${task.status === 'completed' ? 'opacity-85' : ''}`}>
      {/* Top Tag Bar */}
      <div className="flex justify-between items-start gap-2 mb-3">
        <div className="flex flex-wrap gap-1">
          <span className="text-[10px] font-black uppercase border border-black py-0.5 px-2 bg-black text-white">
            {task.category || "General"}
          </span>
          <span className={`text-[10px] font-black uppercase border border-black py-0.5 px-2 ${
            task.priority === "high" ? "bg-red text-white" : "bg-white text-black"
          }`}>
            {task.priority}_PRIORITY
          </span>
          {task.priorityScore !== undefined && task.priorityScore > 0 && (
            <span className="text-[10px] font-black uppercase border-2 border-black py-0.5 px-2 bg-[#c8f000] text-black font-mono">
              SCORE: {task.priorityScore}
            </span>
          )}
        </div>
        {riskBanner}
      </div>

      {/* Task Content */}
      <div className="mb-4">
        <h4 className={`text-base font-black uppercase leading-tight ${task.status === "completed" ? "line-through text-gray" : "text-black"}`}>
          {task.title}
        </h4>
        
        {/* Deadline Line */}
        <div className="flex items-center gap-1.5 text-xs font-black text-gray-500 mt-2">
          <Clock size={12} className="stroke-[2.5]" />
          <span>BY: <strong className="text-black">{deadlineFormated}</strong></span>
          {!isOverdue && task.status !== "completed" && hoursLeft > 0 && (
            <span className="text-[10px] font-mono text-dark-gray bg-light-gray px-1 border border-black/20">
              ({hoursLeft.toFixed(1)}h left)
            </span>
          )}
        </div>

        {/* Estimated Duration */}
        <div className="mt-1 text-xs font-bold text-gray-600 flex items-center gap-1">
          <span className="w-1.5 h-1.5 bg-black inline-block"></span>
          <span>EST_DURATION: <strong className="text-black">{task.estimatedTime} hours</strong></span>
        </div>
      </div>

      {/* Agent Notes / Reasonings */}
      {task.agentReasoning && (
        <div className="mb-4 p-2 bg-stone-100 border-l-4 border-black text-[11px] font-bold text-stone-800 leading-tight">
          <div className="flex items-center gap-1.5 mb-0.5 text-black uppercase font-black tracking-wide text-[9px]">
            <CornerDownRight size={10} className="stroke-[3]" />
            Agent Intervention
          </div>
          <p className="italic">"{task.agentReasoning}"</p>
        </div>
      )}

      {/* Controls Footer */}
      <div className="flex items-center justify-between border-t border-black pt-3 mt-auto">
        <div className="flex flex-wrap gap-1">
          {task.status !== "completed" && (
            <button
              onClick={() => handleStatusChange("completed")}
              className="text-[10px] font-black uppercase tracking-wider px-2 py-1.5 bg-success text-white border border-black shadow-[1px_1px_0px_var(--black)] hover:translate-y-[-1px] transition-transform flex items-center gap-1 cursor-pointer"
              title="Commit Completed Status"
            >
              <CheckCircle2 size={11} />
              DONE
            </button>
          )}

          {task.status !== "in-progress" && task.status !== "completed" && (
            <button
              onClick={() => handleStatusChange("in-progress")}
              className="text-[10px] font-black uppercase tracking-wider px-2 py-1.5 bg-lime text-black border border-black shadow-[1px_1px_0px_var(--black)] hover:translate-y-[-1px] transition-transform flex items-center gap-1 cursor-pointer"
              title="Set Active Progress"
            >
              <Play size={11} className="fill-black" />
              RUN
            </button>
          )}

          {task.status !== "pending" && (
            <button
              onClick={() => handleStatusChange("pending")}
              className="text-[10px] font-black uppercase tracking-wider px-2 py-1.5 bg-white text-black border border-black shadow-[1px_1px_0px_var(--black)] hover:translate-y-[-1px] transition-transform flex items-center gap-1 cursor-pointer"
              title="Recalibrate to Pending"
            >
              <RefreshCw size={11} />
              RESET
            </button>
          )}
        </div>

        {/* Delete */}
        <button
          onClick={handleDeleteClick}
          className="p-1.5 text-black hover:text-white hover:bg-black border border-transparent hover:border-black transition-colors cursor-pointer"
          title="Delete task item"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
