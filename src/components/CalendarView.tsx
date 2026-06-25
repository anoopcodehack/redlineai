import React, { useState } from "react";
import { Task } from "../types";
import { ChevronLeft, ChevronRight, Calendar, AlertTriangle, Download } from "lucide-react";

interface CalendarViewProps {
  tasks: Task[];
  onUpdateStatus: (taskId: string, status: Task["status"]) => void;
  onTriggerAgent: (trigger: string) => void;
}

export function CalendarView({ tasks, onUpdateStatus, onTriggerAgent }: CalendarViewProps) {
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);

  const formatICSDate = (date: Date) => {
    return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  };

  const handleExportICS = () => {
    if (tasks.length === 0) return;
    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Redline AI//Productivity Console//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH"
    ];

    tasks.forEach((task) => {
      const start = new Date(task.deadline);
      const end = new Date(start.getTime() + (task.estimatedTime || 1) * 60 * 60 * 1000);
      
      const startStr = formatICSDate(start);
      const endStr = formatICSDate(end);
      const stampStr = formatICSDate(new Date());

      icsContent.push("BEGIN:VEVENT");
      icsContent.push(`UID:${task.id}@redline.ai`);
      icsContent.push(`DTSTAMP:${stampStr}`);
      icsContent.push(`DTSTART:${startStr}`);
      icsContent.push(`DTEND:${endStr}`);
      icsContent.push(`SUMMARY:[${task.category.toUpperCase()}] ${task.title.replace(/,/g, "\\,")}`);
      icsContent.push(`DESCRIPTION:Priority: ${task.priority}\\nEst Hours: ${task.estimatedTime}\\nAI Priority Score: ${task.priorityScore || 'N/A'}\\nStatus: ${task.status}`);
      icsContent.push("END:VEVENT");
    });

    icsContent.push("END:VCALENDAR");

    const blob = new Blob([icsContent.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "redline-ai-tasks.ics");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Generate 7 days starting from a certain offset from today
  const getDaysArray = () => {
    const arr = [];
    const today = new Date();
    // Offset standard start
    today.setDate(today.getDate() + currentWeekOffset * 7);

    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      arr.push(d);
    }
    return arr;
  };

  const days = getDaysArray();

  // Helper to check if task falls on a specific date
  const getTasksForDay = (date: Date) => {
    return tasks.filter((t) => {
      const deadlineDate = new Date(t.deadline);
      return (
        deadlineDate.getFullYear() === date.getFullYear() &&
        deadlineDate.getMonth() === date.getMonth() &&
        deadlineDate.getDate() === date.getDate()
      );
    });
  };

  const formatDayName = (date: Date) => {
    return date.toLocaleDateString([], { weekday: "short" });
  };

  const formatDayNum = (date: Date) => {
    return date.getDate();
  };

  const handleCheckboxChange = (taskId: string, isCheck: boolean) => {
    const nextStatus = isCheck ? "completed" : "pending";
    onUpdateStatus(taskId, nextStatus);
    onTriggerAgent("TASK_STATUS_CHANGED");
  };

  return (
    <div className="space-y-6 text-left">
      {/* Calendar header controls */}
      <div className="bg-white brutalist-border brutalist-shadow p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <h3 className="text-lg font-black uppercase flex items-center gap-2">
            <Calendar size={18} className="stroke-[3] text-red" />
            CALENDAR_WEEKLY_TIMELINE
          </h3>
          <button
            onClick={handleExportICS}
            disabled={tasks.length === 0}
            className={`text-xs font-black uppercase py-1.5 px-3 border-2 border-black flex items-center gap-1.5 transition-transform duration-75 active:translate-y-0.5 shadow-[2px_2px_0px_var(--black)] cursor-pointer ${
              tasks.length === 0 
                ? "bg-gray-100 border-gray-400 text-gray-400 cursor-not-allowed shadow-none" 
                : "bg-[#c8f000] hover:bg-lime-500 text-black"
            }`}
            title="Export iCalendar file to sync with Google Calendar, macOS or Outlook"
          >
            <Download size={13} />
            <span>EXPORT_ICS_SYNC</span>
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentWeekOffset(prev => prev - 1)}
            className="p-1.5 border border-black hover:bg-black hover:text-white transition-colors cursor-pointer"
            title="Previous Week"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-xs font-black uppercase px-3">
            {currentWeekOffset === 0 ? "CURRENT_WEEK" : `OFFSET: ${currentWeekOffset} WEEKS`}
          </span>
          <button
            onClick={() => setCurrentWeekOffset(prev => prev + 1)}
            className="p-1.5 border border-black hover:bg-black hover:text-white transition-colors cursor-pointer"
            title="Next Week"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Grid of 7 days */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
        {days.map((day, idx) => {
          const dayTasks = getTasksForDay(day);
          const isToday = day.toDateString() === new Date().toDateString();

          return (
            <div
              key={idx}
              className={`brutalist-border-sm bg-white min-h-[300px] flex flex-col ${
                isToday ? "bg-red-50 border-red ring-2 ring-black" : ""
              }`}
            >
              {/* Day header */}
              <div className={`p-3 border-b-2 border-black text-center ${isToday ? "bg-red text-white" : "bg-black text-white"}`}>
                <p className="text-[10px] font-black uppercase tracking-widest">{formatDayName(day)}</p>
                <p className="text-2xl font-black">{formatDayNum(day)}</p>
              </div>

              {/* Day task list */}
              <div className="p-2 flex-grow overflow-y-auto space-y-2 max-h-[350px]">
                {dayTasks.length === 0 ? (
                  <p className="text-[10px] text-gray uppercase font-black text-center mt-6">
                    FREE_DAY
                  </p>
                ) : (
                  dayTasks.map((t) => (
                    <div
                      key={t.id}
                      className={`p-2 border border-black relative ${
                        t.status === "completed" 
                          ? "bg-slate-50 border-gray-300 opacity-60" 
                          : t.riskLevel === "high" 
                          ? "bg-rose-50 border-red" 
                          : "bg-white"
                      }`}
                    >
                      {/* Checkbox title row */}
                      <div className="flex items-start gap-1.5">
                        <input
                          type="checkbox"
                          checked={t.status === "completed"}
                          onChange={(e) => handleCheckboxChange(t.id, e.target.checked)}
                          className="mt-0.5 border border-black rounded-none cursor-pointer"
                          id={`cal-chk-${t.id}`}
                        />
                        <span className={`text-[10px] font-extrabold leading-tight ${t.status === "completed" ? "line-through text-gray" : "text-black"}`}>
                          {t.title}
                        </span>
                      </div>

                      {/* Info footer */}
                      <div className="flex justify-between items-center mt-1.5 pt-1.5 border-t border-dashed border-black/5">
                        <span className="text-[8px] font-black uppercase px-1 border border-black bg-light-gray">
                          {t.category}
                        </span>
                        <span className="text-[8px] font-mono text-dark-gray font-bold">
                          {new Date(t.deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      {t.riskLevel === "high" && t.status !== "completed" && (
                        <div className="absolute top-[-4px] right-[-4px] bg-red text-white text-[7px] font-black rounded-full w-3 h-3 flex items-center justify-center border border-black">
                          !
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
