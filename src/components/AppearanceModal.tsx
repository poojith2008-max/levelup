import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, X, Check } from 'lucide-react';
import { createPortal } from 'react-dom';

interface AppearanceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const THEMES = [
  { id: 'purple', name: 'Mystic Purple', primary: '#8b5cf6', dark: '#7c3aed' },
  { id: 'blue', name: 'Ocean Blue', primary: '#3b82f6', dark: '#2563eb' },
  { id: 'emerald', name: 'Emerald Green', primary: '#10b981', dark: '#059669' },
  { id: 'rose', name: 'Crimson Rose', primary: '#f43f5e', dark: '#e11d48' },
  { id: 'amber', name: 'Sunset Amber', primary: '#f59e0b', dark: '#d97706' },
];

const AppearanceModal: React.FC<AppearanceModalProps> = ({ isOpen, onClose }) => {
  const [activeTheme, setActiveTheme] = useState('purple');

  useEffect(() => {
    const saved = localStorage.getItem('app-theme-id');
    if (saved) {
      setActiveTheme(saved);
    }
  }, []);

  const handleSelectTheme = (theme: typeof THEMES[0]) => {
    setActiveTheme(theme.id);
    localStorage.setItem('app-theme-id', theme.id);
    document.documentElement.style.setProperty('--color-primary', theme.primary);
    document.documentElement.style.setProperty('--color-primary-dark', theme.dark);
  };

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="card glass max-w-[320px] w-full p-5 relative shadow-2xl border border-white/20"
          >
            <button 
              onClick={onClose}
              className="absolute top-3 right-3 text-text-dim hover:text-white"
            >
              <X size={18} />
            </button>

            <div className="text-center mb-5">
              <h2 className="text-lg font-bold text-white flex items-center justify-center gap-2">
                <Palette size={18} className="text-primary" /> Appearance
              </h2>
              <p className="text-[10px] text-text-dim mt-1">Choose your accent color</p>
            </div>

            <div className="space-y-3">
              {THEMES.map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => handleSelectTheme(theme)}
                  className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${
                    activeTheme === theme.id 
                      ? 'bg-white/10 border-primary shadow-[0_0_15px_rgba(0,0,0,0.2)] shadow-primary/20' 
                      : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-6 h-6 rounded-full shadow-inner"
                      style={{ backgroundColor: theme.primary }}
                    />
                    <span className="text-xs font-semibold text-white">{theme.name}</span>
                  </div>
                  {activeTheme === theme.id && (
                    <Check size={16} className="text-primary" />
                  )}
                </button>
              ))}
            </div>

            <div className="pt-5 flex justify-center">
              <button 
                onClick={onClose} 
                className="btn-primary w-full py-2 text-xs font-bold"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
};

export default AppearanceModal;
