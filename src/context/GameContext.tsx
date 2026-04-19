import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../services/firebase';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  increment,
  getDoc,
  Timestamp
} from 'firebase/firestore';
import { useAuth } from './AuthContext';
import { differenceInDays, isSameDay } from 'date-fns';

interface Task {
  id: string;
  title: string;
  subject: string;
  difficulty: 'easy' | 'medium' | 'hard';
  completed: boolean;
  createdAt: any;
  userId: string;
}

interface GameContextType {
  tasks: Task[];
  addTask: (title: string, subject: string, difficulty: 'easy' | 'medium' | 'hard') => Promise<void>;
  toggleTask: (taskId: string, currentStatus: boolean, difficulty: 'easy' | 'medium' | 'hard') => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  loadingTasks: boolean;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(true);

  useEffect(() => {
    if (!user) {
      setTasks([]);
      setLoadingTasks(false);
      return;
    }

    const q = query(
      collection(db, 'tasks'), 
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const taskList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Task[];
      
      // Sort client-side to avoid index requirement
      const sortedTasks = taskList.sort((a, b) => 
        b.createdAt?.toMillis() - a.createdAt?.toMillis()
      );

      setTasks(sortedTasks);
      setLoadingTasks(false);
    }, (error) => {
      console.error("Firestore Error:", error);
      setLoadingTasks(false);
    });

    return unsubscribe;
  }, [user]);

  const calculateXP = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 10;
      case 'medium': return 20;
      case 'hard': return 40;
      default: return 10;
    }
  };

  const checkLevelUp = (currentXP: number, currentLevel: number) => {
    const xpNeeded = Math.floor(100 * Math.pow(currentLevel, 1.5));
    if (currentXP >= xpNeeded) {
      return { newLevel: currentLevel + 1, remainingXP: currentXP - xpNeeded };
    }
    return null;
  };

  const updateStreak = async (userId: string) => {
    try {
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists()) return;

      const data = userSnap.data();
      const lastActive = data.lastActive?.toDate();
      const today = new Date();
      
      let newStreak = data.streak || 0;

      if (!lastActive) {
        newStreak = 1;
      } else {
        const diff = differenceInDays(today, lastActive);
        if (isSameDay(today, lastActive)) {
          // Already active today, keep streak
        } else if (diff === 1) {
          newStreak += 1;
        } else if (diff > 1) {
          newStreak = 1;
        }
      }

      await updateDoc(userRef, {
        streak: newStreak,
        lastActive: Timestamp.fromDate(today)
      });
    } catch (error) {
      console.error("Update Streak Error:", error);
    }
  };

  const addTask = async (title: string, subject: string, difficulty: 'easy' | 'medium' | 'hard') => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'tasks'), {
        title,
        subject,
        difficulty,
        completed: false,
        userId: user.uid,
        createdAt: Timestamp.now()
      });
    } catch (error: any) {
      console.error("Add Task Error:", error);
      alert("Failed to add task: " + error.message);
    }
  };

  const toggleTask = async (taskId: string, currentStatus: boolean, difficulty: 'easy' | 'medium' | 'hard') => {
    if (!user) return;
    try {
      const taskRef = doc(db, 'tasks', taskId);
      const newStatus = !currentStatus;
      
      await updateDoc(taskRef, { completed: newStatus });

      if (newStatus) {
        const xpGain = calculateXP(difficulty);
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        
        if (!userSnap.exists()) {
          throw new Error("User profile not found. Please refresh the page.");
        }

        const data = userSnap.data()!;
        let newXP = (data.xp || 0) + xpGain;
        let newLevel = data.level || 1;
        
        const levelUp = checkLevelUp(newXP, newLevel);
        if (levelUp) {
          newXP = levelUp.remainingXP;
          newLevel = levelUp.newLevel;
        }

        await updateDoc(userRef, {
          xp: newXP,
          level: newLevel,
          tasksCompleted: increment(1)
        });

        await updateStreak(user.uid);
        await checkAchievements(user.uid, (data.tasksCompleted || 0) + 1, data.streak || 0);
      }
    } catch (error: any) {
      console.error("Toggle Task Error:", error);
      alert("Failed to update progress: " + error.message);
    }
  };

  const checkAchievements = async (userId: string, totalCompleted: number, streak: number) => {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    const data = userSnap.data()!;
    const achievements = data.achievements || [];

    const newAchievements = [...achievements];
    let changed = false;

    if (totalCompleted >= 1 && !achievements.includes('first_task')) {
      newAchievements.push('first_task');
      changed = true;
    }
    if (streak >= 7 && !achievements.includes('7_day_streak')) {
      newAchievements.push('7_day_streak');
      changed = true;
    }
    if (totalCompleted >= 50 && !achievements.includes('50_tasks')) {
      newAchievements.push('50_tasks');
      changed = true;
    }

    if (changed) {
      await updateDoc(userRef, { achievements: newAchievements });
    }
  };

  const deleteTask = async (taskId: string) => {
    await deleteDoc(doc(db, 'tasks', taskId));
  };

  return (
    <GameContext.Provider value={{ tasks, addTask, toggleTask, deleteTask, loadingTasks }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
