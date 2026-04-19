import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Trophy, 
  Flame, 
  CheckCircle2, 
  BarChart3, 
  TrendingUp,
  Award
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Dashboard: React.FC = () => {
  const { userData } = useAuth();
  const xpNeeded = Math.floor(100 * Math.pow(userData?.level || 1, 1.5));
  const progress = ((userData?.xp || 0) / xpNeeded) * 100;

  // Memoize chart data to prevent recalculation on every render
  const chartData = React.useMemo(() => ({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        fill: true,
        label: 'Tasks Completed',
        data: [2, 5, 3, 8, 4, 6, 9],
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        tension: 0.4,
      },
    ],
  }), []);

  const options = React.useMemo(() => ({
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1e293b',
        titleColor: '#f8fafc',
        bodyColor: '#94a3b8',
        padding: 12,
        borderRadius: 8,
      }
    },
    scales: {
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#94a3b8' }
      },
      x: {
        grid: { display: false },
        ticks: { color: '#94a3b8' }
      }
    }
  }), []);

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20 md:pb-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Welcome back, {userData?.name}!</h1>
          <p className="text-text-dim">Your progress is looking great today.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-orange-500/10 text-orange-500 px-4 py-2 rounded-xl border border-orange-500/20">
            <Flame className="w-5 h-5 fill-current" />
            <span className="font-bold">{userData?.streak || 0} Day Streak</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-4">
        {/* XP Card */}
        <motion.div 
          whileHover={{ y: -5 }}
          className="card md:col-span-2 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <Trophy size={80} />
          </div>
          <div className="relative z-10">
            <div className="flex justify-between items-end mb-4">
              <div>
                <p className="text-text-dim text-sm uppercase tracking-wider font-bold">Current Level</p>
                <h2 className="text-5xl font-black text-white">Lvl {userData?.level}</h2>
              </div>
              <div className="text-right">
                <p className="text-text-dim text-sm">{userData?.xp} / {xpNeeded} XP</p>
              </div>
            </div>
            
            <div className="w-full h-4 bg-white/5 rounded-full overflow-hidden border border-white/5">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-gradient-to-r from-primary to-secondary rounded-full shadow-[0_0_20px_rgba(139,92,246,0.5)]"
              />
            </div>
            <p className="mt-4 text-sm text-text-dim">
              <span className="text-primary font-bold">{xpNeeded - (userData?.xp || 0)} XP</span> more to reach Level {userData?.level + 1}
            </p>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-1 gap-4">
          <StatCard 
            icon={<CheckCircle2 className="text-accent" />} 
            label="Tasks Done" 
            value={userData?.tasksCompleted || 0} 
            color="border-accent/20"
          />
          <StatCard 
            icon={<Award className="text-secondary" />} 
            label="Achievements" 
            value={userData?.achievements?.length || 0} 
            color="border-secondary/20"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 px-4">
        {/* Chart */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <BarChart3 className="text-primary" size={20} />
              Weekly Activity
            </h3>
            <span className="text-xs text-text-dim px-2 py-1 bg-white/5 rounded">Last 7 Days</span>
          </div>
          <div className="h-[300px]">
            <Line data={chartData} options={options} />
          </div>
        </div>

        {/* Recent Achievements */}
        <div className="card">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <TrendingUp className="text-secondary" size={20} />
            Quick Stats
          </h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-text-dim">Subject Focus</span>
              <span className="text-white font-medium">Mathematics</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-dim">Average Daily XP</span>
              <span className="text-white font-medium">42 XP</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-dim">Completion Rate</span>
              <span className="text-accent font-medium">85%</span>
            </div>
            <hr className="border-white/5" />
            <div>
              <p className="text-sm font-bold mb-3">Top Achievement</p>
              <div className="flex items-center gap-3 bg-white/5 p-3 rounded-lg border border-white/5">
                <div className="w-10 h-10 bg-secondary/20 flex items-center justify-center rounded-lg">
                  <Trophy className="text-secondary" size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold">Consistency King</p>
                  <p className="text-xs text-text-dim">7-day study streak</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, color }: any) => (
  <motion.div 
    whileHover={{ scale: 1.02 }}
    className={`bg-surface border ${color} rounded-xl p-4 flex flex-col justify-between h-full`}
  >
    <div className="bg-white/5 w-10 h-10 rounded-lg flex items-center justify-center mb-4">
      {icon}
    </div>
    <div>
      <p className="text-text-dim text-xs font-bold uppercase tracking-wider">{label}</p>
      <h4 className="text-2xl font-black">{value}</h4>
    </div>
  </motion.div>
);

export default Dashboard;
