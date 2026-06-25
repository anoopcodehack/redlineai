import React, { useState } from "react";
import { Habit } from "../types";
import { Flame, Plus, Trash2, CheckCircle } from "lucide-react";

interface HabitTrackerProps {
  habits: Habit[];
  onAddHabit: (habit: { title: string; frequency: "daily" | "weekly" }) => Promise<void>;
  onCompleteHabit: (habitId: string) => Promise<void>;
  onDeleteHabit: (habitId: string) => Promise<void>;
}

export function HabitTracker({ habits, onAddHabit, onCompleteHabit, onDeleteHabit }: HabitTrackerProps) {
  const [title, setTitle] = useState("");
  const [frequency, setFrequency] = useState<"daily" | "weekly">("daily");

  const todayStr = new Date().toISOString().split("T")[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    await onAddHabit({
      title: title.trim(),
      frequency
    });
    setTitle("");
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
      {/* Column 1: Habit Input Form */}
      <div className="bg-white brutalist-border brutalist-shadow p-6 h-fit">
        <h3 className="text-lg font-black uppercase mb-4 flex items-center gap-2">
          <Plus size={18} className="stroke-[3]" />
          PLANT_RECURRING_HABIT
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-black uppercase mb-1 tracking-wider">
              HABIT_TITLE
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Code 2 hours, Hit gym"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full brutalist-input"
            />
          </div>

          <div>
            <label className="block text-xs font-black uppercase mb-1 tracking-wider">
              FREQUENCY
            </label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as any)}
              className="w-full brutalist-input"
            >
              <option value="daily">Every Single Day (Survival)</option>
              <option value="weekly">Every Week (Macro Goal)</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full brutalist-button-lime text-xs py-2.5 uppercase font-black"
          >
            LAUNCH_RECURRING_TARGET
          </button>
        </form>
      </div>

      {/* Column 2 & 3: Habits List Grid */}
      <div className="md:col-span-2 space-y-4">
        <div className="bg-white brutalist-border brutalist-shadow p-4">
          <h3 className="text-lg font-black uppercase flex items-center gap-2">
            <Flame size={18} className="text-red animate-pulse" />
            HABIT_REPETITIVE_GUNS ({habits.length})
          </h3>
        </div>

        {habits.length === 0 ? (
          <div className="bg-stone-50 border-4 border-dashed border-black p-12 text-center">
            <p className="font-extrabold uppercase text-gray text-sm">
              No active habits. Seed a task habit above to build momentum streaks.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {habits.map((habit) => {
              const isCompletedToday = habit.lastCompleted === todayStr;

              return (
                <div
                  key={habit.id}
                  className={`brutalist-border-sm p-4 bg-white flex flex-col justify-between ${
                    isCompletedToday ? "border-green-500 bg-lime-50/15" : "border-black"
                  }`}
                >
                  <div>
                    {/* Header: Title */}
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <span className="text-[10px] font-black uppercase border border-black px-1.5 py-0.5 bg-black text-white">
                        {habit.frequency}
                      </span>
                      
                      {/* Streak badge */}
                      <span className="flex items-center gap-1 text-xs font-black text-red">
                        <Flame size={14} className="fill-red" />
                        STREAK: {habit.streak}
                      </span>
                    </div>

                    <h4 className={`text-base font-black uppercase leading-tight ${isCompletedToday ? "line-through text-gray" : "text-black"}`}>
                      {habit.title}
                    </h4>
                  </div>

                  {/* Controls */}
                  <div className="flex items-center justify-between border-t border-black pt-3 mt-4">
                    {isCompletedToday ? (
                      <span className="text-[10px] font-black uppercase tracking-wider text-green-600 flex items-center gap-1 bg-green-50 border border-green-500 px-2 py-1">
                        <CheckCircle size={12} />
                        LOCKED
                      </span>
                    ) : (
                      <button
                        onClick={() => onCompleteHabit(habit.id)}
                        className="text-[10px] font-black uppercase tracking-wider px-3 py-1.5 bg-lime hover:bg-lime-dark text-black border border-black shadow-[1.5px_1.5px_0px_var(--black)] hover:translate-y-[-1px] transition-transform cursor-pointer"
                        title="Complete habit for today"
                      >
                        CHECK今日
                      </button>
                    )}

                    <button
                      onClick={() => onDeleteHabit(habit.id)}
                      className="text-stone-400 hover:text-black transition-colors cursor-pointer"
                      title="Decommission habit"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
