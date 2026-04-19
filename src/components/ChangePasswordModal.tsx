import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, X, Eye, EyeOff } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { getFriendlyErrorMessage } from '../utils/authErrors';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const handleSubmit = async () => {
    if (!user || !user.email) return;
    const cPass = currentPassword;
    const nPass = newPassword;

    if (!cPass || !nPass) return setError("Fill all fields");
    if (nPass !== confirmPassword) return setError("Passwords mismatch");
    if (nPass.length < 6) return setError("Min 6 characters");

    try {
      setLoading(true);
      onClose();
      const credential = EmailAuthProvider.credential(user.email, cPass);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, nPass);
      alert("Success! Please login again.");
      await logout();
      window.location.reload();
    } catch (err: any) {
      alert("Error: " + getFriendlyErrorMessage(err.code));
    } finally {
      setLoading(false);
    }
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
                <Lock size={18} className="text-primary" /> Security
              </h2>
            </div>

            {error && (
              <div className="text-[10px] text-red-400 text-center mb-4 font-bold">{error}</div>
            )}

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-text-dim uppercase tracking-wider">Current Password</label>
                <div className="relative">
                  <input 
                    type={showCurrent ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="input-field w-full pr-9 text-xs py-1.5"
                    placeholder="Current password"
                  />
                  <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-dim">
                    {showCurrent ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-text-dim uppercase tracking-wider">New Password</label>
                <div className="relative">
                  <input 
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="input-field w-full pr-9 text-xs py-1.5"
                    placeholder="New password"
                  />
                  <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-dim">
                    {showNew ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-text-dim uppercase tracking-wider">Confirm Password</label>
                <input 
                  type={showNew ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input-field w-full text-xs py-1.5"
                  placeholder="Repeat new password"
                />
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <button 
                  onClick={handleSubmit}
                  disabled={loading}
                  className="btn-primary w-full py-2 text-xs font-bold"
                >
                  {loading ? 'Updating...' : 'Save Password'}
                </button>
                <button onClick={onClose} className="text-[10px] text-text-dim hover:text-white transition-colors">
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  // Use createPortal to mount it to document.body
  // This bypasses any z-index or backdrop-blur CSS containment from the Navbar
  return createPortal(modalContent, document.body);
};

export default ChangePasswordModal;
