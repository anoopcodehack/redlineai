import { useState } from "react";
import { Task, Habit, Nudge, AgentLog } from "../types";

export function useAgent(
  tasks: Task[],
  habits: Habit[],
  batchWriteState: (updatedTasks: Task[], updatedNudges: Nudge[], updatedLogs: AgentLog[]) => Promise<void>
) {
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const triggerAgentCycle = async (trigger: string = "STATE_CHANGE", customTasks?: Task[]) => {
    if (isThinking) return;
    setIsThinking(true);
    setError(null);

    // Allow passing in newly modified tasks before they even sync fully if needed
    const targetTasks = customTasks || tasks;

    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          tasks: targetTasks.map(t => ({
            id: t.id,
            title: t.title,
            deadline: t.deadline,
            estimatedTime: t.estimatedTime,
            category: t.category,
            status: t.status,
            priority: t.priority,
            priorityScore: t.priorityScore || 0,
            riskLevel: t.riskLevel || "low",
            agentReasoning: t.agentReasoning || ""
          })),
          habits: habits.map(h => ({
            id: h.id,
            title: h.title,
            streak: h.streak,
            frequency: h.frequency
          })),
          trigger,
          localTime: new Date().toISOString()
        })
      });

      if (!response.ok) {
        throw new Error("Server communication fault with RedlineAI core.");
      }

      const result = await response.json();
      if (result.error) {
        throw new Error(result.error);
      }

      // Batch write the updated outcomes back to Firestore
      await batchWriteState(
        result.tasks || [],
        result.nudges || [],
        result.logs || []
      );
    } catch (err: any) {
      console.error("Agent cycle failed:", err);
      setError(err?.message || "Failed to sync with productivity agent.");
    } finally {
      setIsThinking(false);
    }
  };

  return {
    isThinking,
    error,
    triggerAgentCycle
  };
}
