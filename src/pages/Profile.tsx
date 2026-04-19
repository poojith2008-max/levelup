import React from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../services/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { 
  Trophy, 
  Settings, 
  Mail, 
  LogOut,
  ChevronRight,
  ShieldCheck,
  Star,
  Target,
  Zap
} from 'lucide-react';
import { motion } from 'framer-motion';


const Profile: React.FC = () => {
  const { user, userData, logout } = useAuth();
  const [showSettings, setShowSettings] = React.useState(false);
  const [newName, setNewName] = React.useState(userData?.name || '');
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (userData?.name) setNewName(userData.name);
  }, [userData]);

  const handleSaveName = async () => {
    if (!user || !newName.trim()) return;
    try {
      setSaving(true);
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, { name: newName.trim() });
      setShowSettings(false);
    } catch (error: any) {
      alert("Failed to update name: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  const achievements = [
    { id: 'first_task', name: 'First Quest', desc: 'Completed your first study task', icon: <Target className="text-blue-400" /> },
    { id: '7_day_streak', name: 'Consistent Learner', desc: 'Maintained a 7-day streak', icon: <FlameIcon className="text-orange-400" /> },
    { id: '50_tasks', name: 'Study Master', desc: 'Completed 50 study tasks', icon: <Trophy className="text-yellow-400" /> },
  ];

  const unlockedIds = userData?.achievements || [];

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20 md:pb-8 px-4">
      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card glass max-w-md w-full p-8 relative"
          >
            <button 
              onClick={() => setShowSettings(false)}
              className="absolute top-4 right-4 text-text-dim hover:text-white"
            >
              ✕
            </button>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Settings className="text-primary" /> Account Settings
            </h2>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-text-dim uppercase tracking-wider">Display Name</label>
                <input 
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="input-field w-full"
                  placeholder="Enter your name"
                />
              </div>
              <div className="space-y-2 opacity-60">
                <label className="text-xs font-bold text-text-dim uppercase tracking-wider">Email Address</label>
                <div className="p-3 bg-white/5 border border-white/10 rounded-lg text-white text-sm">
                  {userData?.email}
                </div>
              </div>
              
              <div className="pt-2 flex flex-col gap-3">
                <button 
                  onClick={handleSaveName}
                  disabled={saving || !newName.trim() || newName === userData?.name}
                  className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button 
                  onClick={() => setShowSettings(false)}
                  className="text-sm text-text-dim hover:text-white transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      <header className="flex flex-col md:flex-row items-center gap-8 card glass p-8">
        <div className="relative">
          <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-4xl font-black text-white shadow-2xl shadow-primary/20">
            {userData?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="absolute -bottom-2 -right-2 bg-accent text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg border-2 border-surface">
            LVL {userData?.level}
          </div>
        </div>

        <div className="text-center md:text-left flex-1">
          <h1 className="text-3xl font-bold text-white">{userData?.name}</h1>
          <p className="text-text-dim flex items-center justify-center md:justify-start gap-2 mt-1">
            <Mail size={16} /> {userData?.email}
          </p>
          <div className="flex flex-wrap gap-3 mt-4 justify-center md:justify-start">
            <div className="bg-white/5 px-4 py-1.5 rounded-lg border border-white/5 text-sm font-medium">
              Joined {userData?.createdAt ? new Date(userData.createdAt.toDate()).toLocaleDateString() : 'Recently'}
            </div>
          </div>
        </div>

        <button 
          onClick={logout}
          className="bg-red-500/10 hover:bg-red-500/20 text-red-500 p-3 rounded-xl transition-all"
        >
          <LogOut size={20} />
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Trophy className="text-secondary" size={20} /> Achievements
          </h2>
          <div className="space-y-4">
            {achievements.map((ach) => {
              const isUnlocked = unlockedIds.includes(ach.id);
              return (
                <div 
                  key={ach.id}
                  className={`
                    card p-4 flex items-center gap-4 transition-all
                    ${isUnlocked ? 'border-primary/20' : 'opacity-40 grayscale'}
                  `}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isUnlocked ? 'bg-primary/10' : 'bg-white/5'}`}>
                    {ach.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-sm">{ach.name}</h3>
                    <p className="text-xs text-text-dim">{ach.desc}</p>
                  </div>
                  {isUnlocked ? (
                    <ShieldCheck className="text-accent" size={20} />
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-white/10" />
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Zap className="text-primary" size={20} /> Player Stats
          </h2>
          <div className="card space-y-6">
            <StatRow label="Total XP Earned" value={`${userData?.xp || 0} XP`} icon={<Star className="text-yellow-500" size={16} />} />
            <StatRow label="Highest Streak" value={`${userData?.streak || 0} Days`} icon={<Zap className="text-primary" size={16} />} />
            <StatRow label="Global Rank" value="#42" icon={<Trophy className="text-secondary" size={16} />} />
            <hr className="border-white/5" />
            <button 
              onClick={() => setShowSettings(true)}
              className="w-full text-left flex items-center justify-between text-text-dim hover:text-white transition-colors group"
            >
              <div className="flex items-center gap-3">
                <Settings size={18} />
                <span className="text-sm font-medium">Account Settings</span>
              </div>
              <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

const StatRow = ({ label, value, icon }: any) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-3 text-text-dim">
      {icon}
      <span className="text-sm">{label}</span>
    </div>
    <span className="text-white font-bold">{value}</span>
  </div>
);

const FlameIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.204 1.146-3" />
  </svg>
);

export default Profile;
