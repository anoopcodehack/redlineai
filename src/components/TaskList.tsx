import React, { useState } from "react";
import { TaskCard } from "./TaskCard";
import { Task } from "../types";
import { Filter, SlidersHorizontal, Layers, Play } from "lucide-react";

interface TaskListProps {
  tasks: Task[];
  onUpdateStatus: (taskId: string, status: Task["status"]) => void;
  onDelete: (taskId: string) => void;
  onTriggerAgent: (trigger: string, updatedTasks?: any[]) => void;
}

export function TaskList({ tasks, onUpdateStatus, onDelete, onTriggerAgent }: TaskListProps) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState<"agent" | "deadline" | "duration">("agent");

  // Get active categories
  const categories = ["All", "University", "Work", "Admin", "Finances", "Personal", "Health"];

  // Category filter
  const filteredTasks = tasks.filter((t) => {
    if (selectedCategory === "All") return true;
    return t.category === selectedCategory;
  });

  // Sort logic
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === "agent") {
      // higher priority Score is more urgent
      return (b.priorityScore || 0) - (a.priorityScore || 0);
    }
    if (sortBy === "deadline") {
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    }
    if (sortBy === "duration") {
      return (b.estimatedTime || 0) - (a.estimatedTime || 0);
    }
    return 0;
  });

  return (
    <div className="space-y-6 text-left">
      {/* Filters & Control bar */}
      <div className="bg-white brutalist-border brutalist-shadow p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Category filtering slider */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-black uppercase text-gray flex items-center gap-1.5 mr-2">
            <Filter size={12} className="stroke-[3]" />
            FILTER_DECK:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-xs font-black uppercase py-1 px-3 border border-black transition-colors cursor-pointer select-none ${
                selectedCategory === cat
                  ? "bg-black text-white"
                  : "bg-light-gray hover:bg-black hover:text-white text-black"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sort Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-black uppercase text-gray flex items-center gap-1.5 mr-1">
            <SlidersHorizontal size={12} className="stroke-[3]" />
            ORDER_ROUTING:
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="text-xs font-black uppercase border border-black p-1.5 bg-white max-w-[200px]"
          >
            <option value="agent">AGENT_URGENCY_SCORE</option>
            <option value="deadline">SOONEST_DEADLINE</option>
            <option value="duration">LONGEST_HOURS_ESTIMATE</option>
          </select>
        </div>
      </div>

      {/* Renders Core content */}
      {sortedTasks.length === 0 ? (
        <div className="bg-stone-50 border-4 border-dashed border-black p-12 text-center">
          <p className="font-extrabold uppercase text-gray text-lg">
            Console Empty. Input a target task block to activate tracking loops.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedTasks.map((task) => (
            <TaskCard
              key={task.id}
              {...({
                task,
                tasksList: tasks,
                onUpdateStatus,
                onDelete,
                onTriggerAgent
              } as any)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
