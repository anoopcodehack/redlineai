import { useState, useEffect } from "react";
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  addDoc, 
  query, 
  orderBy, 
  writeBatch 
} from "firebase/firestore";
import { signInAnonymously, onAuthStateChanged, User, GoogleAuthProvider, signInWithPopup, signOut, updateProfile } from "firebase/auth";
import { db, auth } from "../lib/firebase";
import { Task, Habit, Nudge, AgentLog } from "../types";

export function useTasks() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [isSandbox, setIsSandbox] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [nudges, setNudges] = useState<Nudge[]>([]);
  const [logs, setLogs] = useState<AgentLog[]>([]);

  const [loading, setLoading] = useState(true);

  // Authenticate anonymously on load with sandbox fallback
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setIsSandbox(currentUser.uid === "sandbox-guest");
        setAuthLoading(false);
      } else {
        try {
          const credentials = await signInAnonymously(auth);
          setUser(credentials.user);
          setIsSandbox(false);
          setAuthLoading(false);
        } catch (error) {
          const savedName = localStorage.getItem("redline_sandbox_user_display_name") || "Sandbox Guest";
          const savedPhotoURL = localStorage.getItem("redline_sandbox_user_photo_url") || "";
          console.log("Anonymous authentication fall back dynamically configured (Sandbox Mode).", (error as any)?.message || error);
          setIsSandbox(true);
          setUser({
            uid: "sandbox-guest",
            email: "sandbox-guest@redline.ai",
            displayName: savedName,
            photoURL: savedPhotoURL
          } as any);
          setAuthLoading(false);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Listen for user collections in Firestore realtime OR load from localStorage for Sandbox Mode
  useEffect(() => {
    if (!user) return;

    if (isSandbox) {
      setLoading(true);
      const storedTasks = localStorage.getItem("redline_sandbox_tasks");
      const storedHabits = localStorage.getItem("redline_sandbox_habits");
      const storedNudges = localStorage.getItem("redline_sandbox_nudges");
      const storedLogs = localStorage.getItem("redline_sandbox_logs");

      setTasks(storedTasks ? JSON.parse(storedTasks) : [
        {
          id: "task-1",
          title: "Investor Pitch Deck Draft",
          category: "Work",
          deadline: new Date(Date.now() + 55 * 60 * 1000).toISOString(),
          estimatedTime: 1.5,
          complexity: "high",
          status: "pending",
          riskLevel: "high",
          createdAt: new Date().toISOString()
        },
        {
          id: "task-2",
          title: "Quarterly Revenue Audit",
          category: "Work",
          deadline: new Date(Date.now() + 3.5 * 3600 * 1000).toISOString(),
          estimatedTime: 2,
          complexity: "high",
          status: "pending",
          riskLevel: "high",
          createdAt: new Date().toISOString()
        }
      ]);

      setHabits(storedHabits ? JSON.parse(storedHabits) : [
        {
          id: "habit-1",
          title: "Standup at 9 AM",
          frequency: "daily",
          streak: 12,
          history: [],
          createdAt: new Date().toISOString()
        }
      ]);

      setNudges(storedNudges ? JSON.parse(storedNudges) : [
        {
          id: "nudge-1",
          message: "Detected potential bottleneck in Pitch Deck draft. Estimated time is tight.",
          severity: "warning",
          read: false,
          timestamp: new Date().toISOString()
        }
      ]);

      setLogs(storedLogs ? JSON.parse(storedLogs) : [
        {
          id: "log-1",
          timestamp: new Date().toISOString(),
          type: "system",
          title: "Local Sandbox Sync Initiated",
          message: "RedlineAI is now operating securely inside your local web preview isolated sandbox.",
          reasoning: "Firestore restricted anonymous connections, switched dynamically to local storage model fallback."
        }
      ]);

      setLoading(false);
      return;
    }

    setLoading(true);

    const tasksQuery = query(collection(db, "users", user.uid, "tasks"), orderBy("createdAt", "desc"));
    const unsubscribeTasks = onSnapshot(tasksQuery, (snapshot) => {
      const items: Task[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as Task);
      });
      setTasks(items);
    }, (err) => console.error("Tasks sync err:", err));

    const habitsQuery = query(collection(db, "users", user.uid, "habits"), orderBy("createdAt", "desc"));
    const unsubscribeHabits = onSnapshot(habitsQuery, (snapshot) => {
      const items: Habit[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as Habit);
      });
      setHabits(items);
    }, (err) => console.error("Habits sync err:", err));

    const nudgesQuery = query(collection(db, "users", user.uid, "nudges"), orderBy("timestamp", "desc"));
    const unsubscribeNudges = onSnapshot(nudgesQuery, (snapshot) => {
      const items: Nudge[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as Nudge);
      });
      setNudges(items);
    }, (err) => console.error("Nudges sync err:", err));

    const logsQuery = query(collection(db, "users", user.uid, "logs"), orderBy("timestamp", "desc"));
    const unsubscribeLogs = onSnapshot(logsQuery, (snapshot) => {
      const items: AgentLog[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as AgentLog);
      });
      setLogs(items);
      setLoading(false);
    }, (err) => {
      console.error("Logs sync err:", err);
      setLoading(false);
    });

    return () => {
      unsubscribeTasks();
      unsubscribeHabits();
      unsubscribeNudges();
      unsubscribeLogs();
    };
  }, [user, isSandbox]);

  // Persist sandbox state to localStorage
  useEffect(() => {
    if (isSandbox && user) {
      localStorage.setItem("redline_sandbox_tasks", JSON.stringify(tasks));
    }
  }, [tasks, isSandbox, user]);

  useEffect(() => {
    if (isSandbox && user) {
      localStorage.setItem("redline_sandbox_habits", JSON.stringify(habits));
    }
  }, [habits, isSandbox, user]);

  useEffect(() => {
    if (isSandbox && user) {
      localStorage.setItem("redline_sandbox_nudges", JSON.stringify(nudges));
    }
  }, [nudges, isSandbox, user]);

  useEffect(() => {
    if (isSandbox && user) {
      localStorage.setItem("redline_sandbox_logs", JSON.stringify(logs));
    }
  }, [logs, isSandbox, user]);

  // -----------------------------------------------------------
  // Mutators
  // -----------------------------------------------------------

  const addTask = async (t: Omit<Task, "id" | "createdAt" | "status">) => {
    if (!user) return;
    const docId = Math.random().toString(36).substring(7);
    const newTask: Task = {
      ...t,
      id: docId,
      status: "pending",
      createdAt: new Date().toISOString()
    };
    if (isSandbox) {
      setTasks(prev => [newTask, ...prev]);
    } else {
      const taskCol = collection(db, "users", user.uid, "tasks");
      await setDoc(doc(taskCol, docId), newTask);
    }
    return newTask;
  };

  const updateTask = async (taskId: string, updates: Partial<Task>) => {
    if (!user) return;
    if (isSandbox) {
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...updates } : t));
    } else {
      const taskDocRef = doc(db, "users", user.uid, "tasks", taskId);
      await updateDoc(taskDocRef, updates);
    }
  };

  const deleteTask = async (taskId: string) => {
    if (!user) return;
    if (isSandbox) {
      setTasks(prev => prev.filter(t => t.id !== taskId));
    } else {
      const taskDocRef = doc(db, "users", user.uid, "tasks", taskId);
      await deleteDoc(taskDocRef);
    }
  };

  const addHabit = async (h: Omit<Habit, "id" | "createdAt" | "streak">) => {
    if (!user) return;
    const docId = Math.random().toString(36).substring(7);
    const newHabit: Habit = {
      ...h,
      id: docId,
      streak: 0,
      history: [],
      createdAt: new Date().toISOString()
    };
    if (isSandbox) {
      setHabits(prev => [newHabit, ...prev]);
    } else {
      const habitCol = collection(db, "users", user.uid, "habits");
      await setDoc(doc(habitCol, docId), newHabit);
    }
  };

  const completeHabit = async (habitId: string) => {
    if (!user) return;
    const todayStr = new Date().toISOString().split("T")[0];
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    const history = habit.history || [];
    if (history.includes(todayStr)) return; // Already completed today

    const updatedHistory = [...history, todayStr];
    let newStreak = habit.streak + 1;

    // Check if the last completion was yesterday to maintain streak
    if (habit.lastCompleted) {
      const lastDate = new Date(habit.lastCompleted);
      const todayDate = new Date(todayStr);
      const diffTime = Math.abs(todayDate.getTime() - lastDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays > 1) {
        // Streak broken
        newStreak = 1;
      }
    }

    const updatedHabit = {
      ...habit,
      streak: newStreak,
      lastCompleted: todayStr,
      history: updatedHistory
    };

    const newLog: AgentLog = {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date().toISOString(),
      type: "action",
      title: "Completed Recurring Habit",
      message: `Completed "${habit.title}"! Active streak is now ${newStreak} days. Keep pushing.`,
      reasoning: "User successfully synced habit check-off. Habit metrics incremented in real-time."
    };

    if (isSandbox) {
      setHabits(prev => prev.map(h => h.id === habitId ? updatedHabit : h));
      setLogs(prev => [newLog, ...prev]);
    } else {
      const docRef = doc(db, "users", user.uid, "habits", habitId);
      await updateDoc(docRef, {
        streak: newStreak,
        lastCompleted: todayStr,
        history: updatedHistory
      });

      // Add immediate action log
      const logCol = collection(db, "users", user.uid, "logs");
      await addDoc(logCol, newLog);
    }
  };

  const deleteHabit = async (habitId: string) => {
    if (!user) return;
    if (isSandbox) {
      setHabits(prev => prev.filter(h => h.id !== habitId));
    } else {
      const docRef = doc(db, "users", user.uid, "habits", habitId);
      await deleteDoc(docRef);
    }
  };

  const markNudgeRead = async (nudgeId: string) => {
    if (!user) return;
    if (isSandbox) {
      setNudges(prev => prev.map(n => n.id === nudgeId ? { ...n, read: true } : n));
    } else {
      const docRef = doc(db, "users", user.uid, "nudges", nudgeId);
      await updateDoc(docRef, { read: true });
    }
  };

  const deleteNudge = async (nudgeId: string) => {
    if (!user) return;
    if (isSandbox) {
      setNudges(prev => prev.filter(n => n.id !== nudgeId));
    } else {
      const docRef = doc(db, "users", user.uid, "nudges", nudgeId);
      await deleteDoc(docRef);
    }
  };

  const clearNudges = async () => {
    if (!user) return;
    if (isSandbox) {
      setNudges([]);
    } else {
      const batch = writeBatch(db);
      nudges.forEach((nudge) => {
        const docRef = doc(db, "users", user.uid, "nudges", nudge.id);
        batch.delete(docRef);
      });
      await batch.commit();
    }
  };

  const clearLogs = async () => {
    if (!user) return;
    if (isSandbox) {
      setLogs([]);
    } else {
      const batch = writeBatch(db);
      logs.forEach((log) => {
        const docRef = doc(db, "users", user.uid, "logs", log.id);
        batch.delete(docRef);
      });
      await batch.commit();
    }
  };

  const batchWriteState = async (updatedTasks: Task[], updatedNudges: Nudge[], updatedLogs: AgentLog[]) => {
    if (!user) return;
    if (isSandbox) {
      setTasks(prev => {
        const map = new Map(prev.map(t => [t.id, t]));
        updatedTasks.forEach(t => map.set(t.id, t));
        return Array.from(map.values());
      });
      setNudges(prev => {
        const map = new Map(prev.map(n => [n.id, n]));
        updatedNudges.forEach(n => map.set(n.id, n));
        return Array.from(map.values());
      });
      setLogs(prev => {
        const map = new Map(prev.map(l => [l.id, l]));
        updatedLogs.forEach(l => map.set(l.id, l));
        return Array.from(map.values());
      });
    } else {
      const batch = writeBatch(db);

      // Write tasks
      updatedTasks.forEach((t) => {
        const dRef = doc(db, "users", user.uid, "tasks", t.id);
        batch.set(dRef, t, { merge: true });
      });

      // Write nudges
      updatedNudges.forEach((n) => {
        const dRef = doc(db, "users", user.uid, "nudges", n.id);
        batch.set(dRef, n);
      });

      // Write logs
      updatedLogs.forEach((l) => {
        const dRef = doc(db, "users", user.uid, "logs", l.id);
        batch.set(dRef, l);
      });

      await batch.commit();
    }
  };

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const credentials = await signInWithPopup(auth, provider);
      setUser(credentials.user);
      setIsSandbox(false);
    } catch (error) {
      console.error("Google Sign-In failed:", error);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setIsSandbox(false);
    } catch (error) {
      console.error("Sign-out failed:", error);
    }
  };

  const updateUserProfile = async (displayName: string, photoURL?: string) => {
    if (!user) return;
    if (isSandbox) {
      const updatedUser = {
        ...user,
        displayName,
        photoURL: photoURL || ""
      } as any;
      setUser(updatedUser);
      localStorage.setItem("redline_sandbox_user_display_name", displayName);
      if (photoURL !== undefined) {
        localStorage.setItem("redline_sandbox_user_photo_url", photoURL);
      }
    } else {
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { displayName, photoURL });
        setUser({
          ...auth.currentUser,
          displayName,
          photoURL: photoURL || auth.currentUser.photoURL
        } as any);
      }
    }
  };

  return {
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
  };
}
