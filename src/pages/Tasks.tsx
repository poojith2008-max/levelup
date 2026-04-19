import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Circle, 
  BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Tasks: React.FC = () => {
  const { tasks, addTask, toggleTask, deleteTask, loadingTasks } = useGame();
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [isAdding, setIsAdding] = useState(false);

  const handleAddTask = React.useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !subject) return;
    await addTask(title, subject, difficulty);
    setTitle('');
    setSubject('');
    setIsAdding(false);
  }, [title, subject, difficulty, addTask]);

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'easy': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'medium': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case 'hard': return 'text-rose-400 bg-rose-400/10 border-rose-400/20';
      default: return 'text-text-dim bg-white/5';
    }
  };

  const getDifficultyXP = (diff: string) => {
    switch (diff) {
      case 'easy': return '10 XP';
      case 'medium': return '20 XP';
      case 'hard': return '40 XP';
      default: return '10 XP';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20 md:pb-8 px-4">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Study Tasks</h1>
          <p className="text-text-dim">Complete tasks to earn XP and level up.</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="btn-primary flex items-center gap-2"
        >
          {isAdding ? 'Cancel' : (
            <>
              <Plus size={20} /> Add Task
            </>
          )}
        </button>
      </header>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleAddTask} className="card glass p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-text-dim uppercase tracking-wider">Task Title</label>
                  <input 
                    type="text" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="input-field w-full" 
                    placeholder="Enter task title"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-text-dim uppercase tracking-wider">Subject</label>
                  <input 
                    type="text" 
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="input-field w-full" 
                    placeholder="Enter subject"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-6 md:items-center justify-between">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-text-dim uppercase tracking-wider block mb-2">Difficulty</label>
                  <div className="flex gap-4">
                    {['easy', 'medium', 'hard'].map((d) => (
                      <label key={d} className="flex items-center gap-2 cursor-pointer group">
                        <input 
                          type="radio" 
                          name="difficulty" 
                          value={d}
                          checked={difficulty === d}
                          onChange={(e) => setDifficulty(e.target.value as any)}
                          className="hidden"
                        />
                        <div className={`
                          px-4 py-2 rounded-lg border-2 transition-all capitalize
                          ${difficulty === d 
                            ? 'bg-primary border-primary text-white shadow-lg shadow-primary/30' 
                            : 'border-white/5 bg-white/5 text-text-dim hover:border-white/10'}
                        `}>
                          {d}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
                <button type="submit" className="btn-primary h-12 px-8">
                  Create Quest
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        {loadingTasks ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-text-dim">Loading your quests...</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-20 card glass">
            <div className="bg-white/5 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
              <BookOpen className="text-text-dim" size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">No tasks yet</h3>
            <p className="text-text-dim mb-8">Start your journey by adding your first study task.</p>
            <button onClick={() => setIsAdding(true)} className="btn-primary">Add Your First Task</button>
          </div>
        ) : (
          tasks.map((task) => (
            <motion.div 
              layout
              key={task.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`
                card flex items-center justify-between gap-4 p-4 md:p-6 transition-all
                ${task.completed ? 'opacity-60 bg-white/[0.02] grayscale-[0.5]' : 'hover:border-primary/30'}
              `}
            >
              <div className="flex items-center gap-4 flex-1">
                <button 
                  onClick={() => toggleTask(task.id, task.completed, task.difficulty)}
                  className={`
                    transition-all transform hover:scale-110 active:scale-95
                    ${task.completed ? 'text-accent' : 'text-text-dim hover:text-primary'}
                  `}
                >
                  {task.completed ? <CheckCircle2 size={28} /> : <Circle size={28} />}
                </button>
                <div className="min-w-0">
                  <h3 className={`text-lg font-bold truncate ${task.completed ? 'line-through text-text-dim' : 'text-white'}`}>
                    {task.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 mt-1">
                    <span className="text-xs font-medium text-text-dim flex items-center gap-1">
                      <BookOpen size={12} /> {task.subject}
                    </span>
                    <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded border ${getDifficultyColor(task.difficulty)}`}>
                      {task.difficulty} • {getDifficultyXP(task.difficulty)}
                    </span>
                  </div>
                </div>
              </div>
              
              <button 
                onClick={() => deleteTask(task.id)}
                className="text-text-dim hover:text-red-500 p-2 rounded-lg hover:bg-red-500/10 transition-colors"
              >
                <Trash2 size={20} />
              </button>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default Tasks;
