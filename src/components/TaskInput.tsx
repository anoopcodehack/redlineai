import React, { useState } from "react";
import { Plus } from "lucide-react";
import { VoiceInput } from "./VoiceInput";

interface TaskInputProps {
  onAddTask: (task: {
    title: string;
    category: string;
    deadline: string;
    estimatedTime: number;
    priority: "low" | "high";
  }) => Promise<any>;
  onTriggerAgent: (trigger: string, updatedTasks?: any[]) => void;
}

export function TaskInput({ onAddTask, onTriggerAgent }: TaskInputProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("University");
  const [deadline, setDeadline] = useState("");
  const [estimatedTime, setEstimatedTime] = useState(1);
  const [priority, setPriority] = useState<"low" | "high">("low");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !deadline) return;

    try {
      const formattedDeadline = new Date(deadline).toISOString();
      const added = await onAddTask({
        title: title.trim(),
        category,
        deadline: formattedDeadline,
        estimatedTime: Number(estimatedTime) || 1,
        priority
      });

      // Clear input fields
      setTitle("");
      setDeadline("");
      setEstimatedTime(1);
      setPriority("low");

      // Trigger the agent autonomously representing state updates
      if (added) {
        onTriggerAgent("TASK_CREATED");
      }
    } catch (err) {
      console.error("Submit task failed:", err);
    }
  };

  return (
    <div className="bg-white brutalist-border brutalist-shadow p-6 text-left">
      <h3 className="text-xl font-black mb-4 uppercase tracking-tight flex items-center gap-2">
        <Plus size={20} className="stroke-[3]" />
        LAUNCH_NEW_TASK
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Task Title & Voice Input */}
        <div>
          <label className="block text-xs font-black uppercase mb-1 tracking-wider text-black">
            TASK_TITLE
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              required
              placeholder="e.g. Write Advanced Calculus essay draft"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="flex-1 brutalist-input font-bold"
            />
            <VoiceInput
              onTranscript={(transcript) => setTitle(transcript)}
              placeholderText="Dictate Title"
            />
          </div>
        </div>

        {/* Column grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Category SELECT */}
          <div>
            <label className="block text-xs font-black uppercase mb-1 tracking-wider">
              CATEGORY
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full brutalist-input"
            >
              <option value="University">University 🎓</option>
              <option value="Work">Work 💼</option>
              <option value="Admin">Admin 📝</option>
              <option value="Finances">Finances 💰</option>
              <option value="Personal">Personal 🏠</option>
              <option value="Health">Health 🩺</option>
            </select>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-xs font-black uppercase mb-1 tracking-wider">
              PRIORITY
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as "low" | "high")}
              className="w-full brutalist-input"
            >
              <option value="low">Low Priority (Postponable)</option>
              <option value="high">High Priority (Absolute Core)</option>
            </select>
          </div>
        </div>

        {/* Deadline & Est Duration */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-black uppercase mb-1 tracking-wider">
              DEADLINE_LOCKED
            </label>
            <input
              type="datetime-local"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full brutalist-input"
            />
          </div>

          <div>
            <label className="block text-xs font-black uppercase mb-1 tracking-wider">
              ESTIMATED_TIME (HOURS)
            </label>
            <input
              type="number"
              required
              min="0.5"
              step="0.5"
              max="40"
              value={estimatedTime}
              onChange={(e) => setEstimatedTime(Number(e.target.value) || 1)}
              className="w-full brutalist-input"
            />
          </div>
        </div>

        {/* Launch Button */}
        <button
          type="submit"
          className="w-full brutalist-button text-sm py-3 transition-transform cursor-pointer flex items-center justify-center gap-2"
        >
          <Plus size={16} className="stroke-[3]" />
          LAUNCH_SPLAT_TASK_INTO_SYSTEM
        </button>
      </form>
    </div>
  );
}
