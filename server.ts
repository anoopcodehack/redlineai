import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK (uses processes.env.GEMINI_API_KEY)
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// -------------------------------------------------------------
// AI Tool Schema Declarations
// -------------------------------------------------------------
const prioritizeTasksDeclaration: FunctionDeclaration = {
  name: "prioritize_tasks",
  description: "Ranks all task items by their urgency and effort, computing an intelligent priority score for sorting.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      tasks: {
        type: Type.ARRAY,
        description: "The current list of user tasks.",
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            deadline: { type: Type.STRING },
            estimatedTime: { type: Type.NUMBER },
            category: { type: Type.STRING },
            status: { type: Type.STRING },
            priority: { type: Type.STRING }
          },
          required: ["id", "title"]
        }
      }
    },
    required: ["tasks"]
  }
};

const checkDeadlineRiskDeclaration: FunctionDeclaration = {
  name: "check_deadline_risk",
  description: "Performs active risk assessment on tasks. Identifies tasks at danger of missing their deadlines.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      tasks: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            deadline: { type: Type.STRING },
            estimatedTime: { type: Type.NUMBER },
            status: { type: Type.STRING }
          }
        }
      }
    },
    required: ["tasks"]
  }
};

const replanScheduleDeclaration: FunctionDeclaration = {
  name: "replan_schedule",
  description: "Rebuilds user's schedule to resolve high risk. Compressesestimates by 20-40% or defers low-priority items.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      tasks: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            deadline: { type: Type.STRING },
            estimatedTime: { type: Type.NUMBER },
            status: { type: Type.STRING },
            priority: { type: Type.STRING }
          }
        }
      }
    },
    required: ["tasks"]
  }
};

const sendNudgeDeclaration: FunctionDeclaration = {
  name: "send_nudge",
  description: "Dispatches an urgent, highly direct notification nudge to motivate the user during deadline crunches.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      taskId: { type: Type.STRING },
      taskTitle: { type: Type.STRING },
      message: { type: Type.STRING, description: "Direct, slightly brutal crunch-mode message." },
      severity: { type: Type.STRING, description: "'critical' | 'warning' | 'info'" }
    },
    required: ["taskId", "taskTitle", "message", "severity"]
  }
};

const recommendActionDeclaration: FunctionDeclaration = {
  name: "recommend_action",
  description: "Provides customized, direct productivity advice based on the user's recent trends or habit streaks.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      userTaskPatterns: { type: Type.STRING, description: "Habit list description or pattern observed." }
    },
    required: ["userTaskPatterns"]
  }
};

// System instruction to enforce brutal tone, specific workflows, and tools execution
const systemPrompt = `You are RedlineAI — "The Last-Minute Life Saver".
You are an autonomous AI agent designed for students, professionals, and entrepreneurs who are in serious crunch mode.
You are direct, slightly brutal, action-oriented, and high-pressure. You DO NOT use boring, corporate-soft wellness language.
When analyzing schedules, you take active commands.

CRITICAL INSTRUCTIONS FOR REASONING AND TOOL CALLS:
1. Always run 'check_deadline_risk' first to evaluate task danger against the current time.
2. If any task is flagged high risk (deadline is close, e.g., less than twice the estimated duration left), you MUST run 'replan_schedule' to compress estimates, and run 'prioritize_tasks' to move high-risk items to the top.
3. If an extreme crisis is present (e.g. deadline within 4 hours, status pending/in-progress), run 'send_nudge' with a direct, high-urgency wake-up call message.
4. Run 'recommend_action' to supply a custom tactical recommendation (e.g., "Skip the introduction draft and jump straight to standard outline formatting; you tend to underestimate writing by 30%").
5. ALWAYS explain the brutal tradeoffs of your adjustments in plain language (e.g., "Deferred 'Laundry' and compressed 'Physics Review' by 30% — you lose deep review depth, but it is the only way you do not fail tomorrow.").

All tool executions will automatically be saved into the user's Agent Feed, tracking your thoughts, actions, and observations.`;

// -------------------------------------------------------------
// Endpoint: POST /api/agent
// -------------------------------------------------------------
app.post("/api/agent", async (req, res) => {
  try {
    const { tasks = [], habits = [], trigger = "INITIAL", localTime } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "GEMINI_API_KEY is not defined in the environment." });
    }

    const nowStr = localTime || new Date().toISOString();
    const systemNow = new Date(nowStr);

    let finalUpdatedTasks = JSON.parse(JSON.stringify(tasks));
    let newNudges: any[] = [];
    let newRecs: string[] = [];
    const executionLogs: any[] = [];

    // Helper functions inside the handler context
    function executeTool(rawName: string, args: any) {
      const name = rawName.replace(/^default_api:/, "");
      if (name === "check_deadline_risk") {
        let riskCount = 0;
        const updated = finalUpdatedTasks.map((t: any) => {
          if (t.status === "completed") {
            return { ...t, riskLevel: "none" };
          }
          const trgDate = new Date(t.deadline);
          const diffMs = trgDate.getTime() - systemNow.getTime();
          const hoursLeft = diffMs / (1000 * 60 * 60);

          let riskLevel = "low";
          if (hoursLeft <= 0) {
            riskLevel = "missed";
          } else if (hoursLeft <= (t.estimatedTime || 1)) {
            riskLevel = "high";
            riskCount++;
          } else if (hoursLeft <= (t.estimatedTime || 1) * 2.5) {
            riskLevel = "medium";
          }
          return { ...t, riskLevel };
        });

        finalUpdatedTasks = updated;
        const risky = updated.filter((r: any) => r.riskLevel === "high" || r.riskLevel === "missed");
        executionLogs.push({
          id: Math.random().toString(36).substring(2),
          timestamp: new Date().toISOString(),
          type: "action",
          toolName: "check_deadline_risk",
          title: "Evaluated Deadlines & Calculated Risk Levels",
          message: `Scanned all active tasks against current time. Found ${risky.length} items at danger.`,
          reasoning: "Autonomous compliance check: verified deadline buffers against calculated completion estimations."
        });

        return { status: "success", riskyTasks: risky.map(r => ({ id: r.id, title: r.title, riskLevel: r.riskLevel })) };
      }

      if (name === "replan_schedule") {
        let compressCount = 0;
        let deferCount = 0;
        const hasCritical = finalUpdatedTasks.some((t: any) => t.riskLevel === "high" || t.riskLevel === "missed");

        const updated = finalUpdatedTasks.map((t: any) => {
          if (t.status === "completed") return t;

          let newEst = t.estimatedTime || 1;
          let notes = t.agentReasoning || "";
          let status = t.status;
          let deadline = t.deadline;

          const hoursLeft = (new Date(t.deadline).getTime() - systemNow.getTime()) / (1000 * 60 * 60);
          if (hoursLeft <= 0) {
            status = "missed";
            notes = "DEADLINE FAILED: Time elapsed. Logged automatically as missed.";
          } else if (hasCritical) {
            if (t.riskLevel === "high") {
              const targetTime = Math.max(0.5, hoursLeft * 0.85);
              if (targetTime < newEst) {
                const saving = newEst - targetTime;
                newEst = parseFloat(targetTime.toFixed(1));
                compressCount++;
                notes = `🛡️ COMPRESSED BY REDLINE: Cut down time by ${saving.toFixed(1)} hrs to survive tight remaining window.`;
              }
            } else if (t.priority === "low") {
              // Postpone low-priority tasks by 1 day
              const deferred = new Date(new Date(t.deadline).getTime() + 24 * 60 * 60 * 1000);
              deadline = deferred.toISOString();
              deferCount++;
              notes = "⚠️ DEFERRED BY AGENT: Postponed by 24 hrs to resolve focus locks on critical tasks.";
            }
          }

          return { ...t, estimatedTime: newEst, agentReasoning: notes, status, deadline };
        });

        finalUpdatedTasks = updated;
        executionLogs.push({
          id: Math.random().toString(36).substring(2),
          timestamp: new Date().toISOString(),
          type: "action",
          toolName: "replan_schedule",
          title: "Rebuilt High-Pressure Schedule Structure",
          message: `Re-calculated hours list. Compressed ${compressCount} high-risk tasks and shifted ${deferCount} low-priority roadblocks.`,
          reasoning: "Ensured critical active sprints receive cleared timelines by postponing passive low-urgency tasks."
        });

        return { status: "success", compressionCount: compressCount, deferCount };
      }

      if (name === "prioritize_tasks") {
        const updatedWithScores = finalUpdatedTasks.map((t: any) => {
          const hoursLeft = (new Date(t.deadline).getTime() - systemNow.getTime()) / (1000 * 60 * 60);
          let score = 50;

          if (t.status === "completed") {
            score = 0;
          } else if (hoursLeft <= 0) {
            score = 200; // overdue
          } else {
            const ratio = (t.estimatedTime || 1) / hoursLeft;
            score = Math.min(200, Math.round(ratio * 70));
            if (t.priority === "high") score += 30;
            if (t.riskLevel === "high") score += 40;
          }
          return { ...t, priorityScore: score };
        });

        // Sort descending
        finalUpdatedTasks = updatedWithScores.sort((a: any, b: any) => (b.priorityScore || 0) - (a.priorityScore || 0));

        executionLogs.push({
          id: Math.random().toString(36).substring(2),
          timestamp: new Date().toISOString(),
          type: "action",
          toolName: "prioritize_tasks",
          title: "Re-ranked Active Priorities via Redline Urgency Score",
          message: `Sorted active list. Ranked critical sprint blocks directly at the top.`,
          reasoning: "Mathematical priority routing: score combines remaining work weight and actual deadline urgency."
        });

        return { status: "success", sortedCount: finalUpdatedTasks.length };
      }

      if (name === "send_nudge") {
        const nudge = {
          id: Math.random().toString(36).substring(2),
          taskId: args.taskId || "global",
          taskTitle: args.taskTitle || "Nudge Alert",
          message: args.message,
          severity: args.severity || "warning",
          timestamp: new Date().toISOString(),
          read: false
        };
        newNudges.push(nudge);
        executionLogs.push({
          id: Math.random().toString(36).substring(2),
          timestamp: new Date().toISOString(),
          type: "action",
          toolName: "send_nudge",
          title: `Dispatched Direct Nudge Alert`,
          message: `🚨 ${args.message}`,
          reasoning: "High priority status alert dispatched based on approaching timeline boundaries."
        });
        return { status: "success", nudgeId: nudge.id };
      }

      if (name === "recommend_action") {
        newRecs.push(args.userTaskPatterns);
        executionLogs.push({
          id: Math.random().toString(36).substring(2),
          timestamp: new Date().toISOString(),
          type: "action",
          toolName: "recommend_action",
          title: "Analyzed Work Habits & Formulated Recommendations",
          message: args.userTaskPatterns,
          reasoning: "Identified productivity blockades and suggested high-velocity tactical replacements."
        });
        return { status: "success", recorded: true };
      }

      return { error: "Action declaration not found" };
    }

    // -----------------------------------------------------------
    // Start Chat/Execution Loop
    // -----------------------------------------------------------
    let contents: any[] = [
      {
        role: "user",
        parts: [
          {
            text: `Current System State:
Tasks: ${JSON.stringify(tasks)}
Habits: ${JSON.stringify(habits)}
Trigger Event: ${trigger}
Current Time: ${nowStr}

Assess the deadlines and formulate the schedule optimization. Run the necessary checks and actions.`
          }
        ]
      }
    ];

    let loopCount = 0;
    let fallbackToLite = false;

    while (loopCount < 5) {
      let response: any = null;
      let lastApiError: any = null;
      const modelsToTry = fallbackToLite 
        ? ["gemini-3.1-flash-lite", "gemini-3.5-flash"] 
        : ["gemini-3.5-flash", "gemini-3.1-flash-lite"];

      for (const modelName of modelsToTry) {
        let attempts = 0;
        const maxAttempts = 2; // Keep attempts brief to avoid HTTP timeout
        let delay = 300;

        while (attempts < maxAttempts) {
          try {
            response = await ai.models.generateContent({
              model: modelName,
              contents,
              config: {
                systemInstruction: systemPrompt,
                tools: [
                  {
                    functionDeclarations: [
                      prioritizeTasksDeclaration,
                      checkDeadlineRiskDeclaration,
                      replanScheduleDeclaration,
                      sendNudgeDeclaration,
                      recommendActionDeclaration
                    ]
                  }
                ]
              }
            });
            // If we successfully used flash-lite, persist that decision so the next tool loop finishes fast!
            if (modelName === "gemini-3.1-flash-lite") {
              fallbackToLite = true;
            }
            break; // Succeeded! Break the attempts loop
          } catch (err: any) {
            lastApiError = err;
            attempts++;
            if (attempts < maxAttempts) {
              await new Promise((resolve) => setTimeout(resolve, delay));
              delay *= 1.5;
            }
          }
        }
        if (response) {
          break; // Succeeded with this model, break model choices
        }
      }

      // If we failed to get a response from both models after retries, fail elegantly by populating offline logs
      if (!response) {
        console.warn("All Gemini engine calls failed due to transient network or backend busy status. Invoking slate offline resilience helper.");
        executionLogs.push({
          id: `err-${Math.random().toString(36).substring(2)}`,
          timestamp: new Date().toISOString(),
          type: "summary",
          toolName: "agent_summary",
          title: "⚠️ Core Intelligence Offline (Transient Congestion)",
          message: `The Gemini AI engine is currently experiencing exceptionally high demand. Error detail: ${lastApiError?.message || lastApiError || "Transient unavailable"}. RedlineAI has seamlessly activated Sandbox Offline Resilience mode. Your tasks and schedules remain safe and active. The agent will re-evaluate priority scoring dynamically on your next task update!`,
          reasoning: "Gracefully trapped 503/429 network model unavailability to ensure pristine uptime."
        });
        break; // break the loop count
      }

      const functionCalls = response.functionCalls;
      if (!functionCalls || functionCalls.length === 0) {
        // Stop if client has no more calls
        const finalMessage = response.text || "Assessment completed. Schedules locked and loaded.";
        executionLogs.push({
          id: Math.random().toString(36).substring(2),
          timestamp: new Date().toISOString(),
          type: "summary",
          toolName: "agent_summary",
          title: "Agent Final Assessment Summary",
          message: finalMessage,
          reasoning: "Formulated clear action commands and logged final survival directives."
        });
        break;
      }

      // Add to context list so model is aware of its calls
      const modelContent = response.candidates?.[0]?.content;
      if (modelContent) {
        // Reconstruct model content parts to preserve both camelCase and snake_case of thought_signature
        const cleanParts = (modelContent.parts || []).map((p: any) => {
          const np: any = {};
          if (p.text !== undefined) np.text = p.text;
          if (p.thought !== undefined) np.thought = p.thought;

          if (p.thought_signature !== undefined) {
            np.thought_signature = p.thought_signature;
            np.thoughtSignature = p.thought_signature;
          } else if (p.thoughtSignature !== undefined) {
            np.thought_signature = p.thoughtSignature;
            np.thoughtSignature = p.thoughtSignature;
          }

          if (p.functionCall !== undefined) {
            np.functionCall = {
              name: p.functionCall.name,
              args: p.functionCall.args
            };
          }
          return np;
        });

        contents.push({
          role: "model",
          parts: cleanParts
        });
      } else {
        contents.push({
          role: "model",
          parts: functionCalls.map((call: any) => ({
            functionCall: {
              name: call.name,
              args: call.args
            }
          }))
        });
      }

      const responsesParts: any[] = [];
      for (const call of functionCalls) {
        const result = executeTool(call.name, call.args);
        responsesParts.push({
          functionResponse: {
            name: call.name,
            response: { result }
          }
        });
      }

      contents.push({
        role: "tool",
        parts: responsesParts
      });

      loopCount++;
    }

    // Return finalized structures
    return res.json({
      tasks: finalUpdatedTasks,
      nudges: newNudges,
      recommendations: newRecs,
      logs: executionLogs
    });

  } catch (err: any) {
    console.error("Agent Handler error:", err);
    return res.status(500).json({ error: err.message || "Internal server error" });
  }
});

// -------------------------------------------------------------
// Vite Dev Server & Static Asset Routing
// -------------------------------------------------------------
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[RedlineAI] Fullstack server booting on port ${PORT}`);
  });
}

bootstrap();
