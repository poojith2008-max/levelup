import React, { useState } from 'react';
import { NavLink as RouterNavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, CheckSquare, User, LogOut, Zap, Lock, Palette } from 'lucide-react';
import { motion } from 'framer-motion';
import ChangePasswordModal from './ChangePasswordModal';
import AppearanceModal from './AppearanceModal';

const Navbar: React.FC = () => {
  const { userData, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [isAppearanceOpen, setIsAppearanceOpen] = useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Tasks', path: '/tasks', icon: <CheckSquare size={20} /> },
    { name: 'Profile', path: '/profile', icon: <User size={20} /> },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 md:top-0 md:bottom-auto bg-surface/80 backdrop-blur-md border-t md:border-t-0 md:border-b border-white/5 z-50 px-4">
      <div className="max-w-7xl mx-auto h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-primary p-1.5 rounded-lg shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-black tracking-tighter text-white hidden md:block">LevelUp</span>
        </Link>

        <div className="flex items-center gap-1 md:gap-8">
          {navItems.map((item) => (
            <RouterNavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all
                ${isActive 
                  ? 'bg-primary/10 text-primary shadow-[inset_0_0_12px_rgba(124,58,237,0.1)]' 
                  : 'text-text-dim hover:text-white hover:bg-white/5'}
              `}
            >
              {item.icon}
              <span className="hidden md:block">{item.name}</span>
            </RouterNavLink>
          ))}
          
          <button 
            onClick={logout}
            className="flex md:hidden items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-text-dim"
          >
            <LogOut size={20} />
          </button>
        </div>

        <div className="hidden md:flex items-center gap-4 relative" ref={dropdownRef}>
          <button 
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-full border border-white/10 transition-all cursor-pointer"
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-[10px] font-black text-white">
              {userData?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col items-start">
              <span className="text-[10px] font-bold text-accent uppercase leading-none">Lvl {userData?.level}</span>
              <span className="text-xs font-semibold text-white truncate max-w-[80px]">{userData?.name}</span>
            </div>
          </button>

          {showDropdown && (
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="absolute top-full right-0 mt-2 w-56 card glass p-2 shadow-2xl border-white/10 bg-surface border"
            >
              <div className="px-3 py-2 border-b border-white/5 mb-2">
                <p className="text-[10px] font-bold text-text-dim uppercase tracking-wider">Account</p>
              </div>
              <Link 
                to="/profile" 
                onClick={() => setShowDropdown(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-text-dim hover:text-white hover:bg-white/5 transition-all"
              >
                <User size={16} /> Edit Profile
              </Link>
              <button 
                onClick={() => { setShowDropdown(false); setIsChangePasswordOpen(true); }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-text-dim hover:text-white hover:bg-white/5 transition-all"
              >
                <Lock size={16} /> Change Password
              </button>
              <button 
                onClick={() => { setShowDropdown(false); setIsAppearanceOpen(true); }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-text-dim hover:text-white hover:bg-white/5 transition-all"
              >
                <Palette size={16} /> Appearance
              </button>
              <div className="border-t border-white/5 mt-2 pt-2">
                <button 
                  onClick={logout}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-all"
                >
                  <LogOut size={16} /> Logout
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <ChangePasswordModal 
        isOpen={isChangePasswordOpen} 
        onClose={() => setIsChangePasswordOpen(false)} 
      />
      <AppearanceModal 
        isOpen={isAppearanceOpen} 
        onClose={() => setIsAppearanceOpen(false)} 
      />
    </nav>
  );
};

export default Navbar;
