import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { GameProvider } from './context/GameContext';
import Navbar from './components/Navbar';

// Lazy loading pages
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Tasks = lazy(() => import('./pages/Tasks'));
const Profile = lazy(() => import('./pages/Profile'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));

// Protected Route Component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full" />
    </div>
  );
  
  if (!user) return <Navigate to="/login" />;
  
  return (
    <div className="min-h-screen bg-background text-text selection:bg-primary/30">
      <Navbar />
      <main className="container mx-auto px-4 pt-4 md:pt-24">
        {children}
      </main>
    </div>
  );
};

const App: React.FC = () => {
  React.useEffect(() => {
    const THEMES: Record<string, { primary: string; dark: string }> = {
      purple: { primary: '#8b5cf6', dark: '#7c3aed' },
      blue: { primary: '#3b82f6', dark: '#2563eb' },
      emerald: { primary: '#10b981', dark: '#059669' },
      rose: { primary: '#f43f5e', dark: '#e11d48' },
      amber: { primary: '#f59e0b', dark: '#d97706' },
    };
    const saved = localStorage.getItem('app-theme-id');
    if (saved && THEMES[saved]) {
      document.documentElement.style.setProperty('--color-primary', THEMES[saved].primary);
      document.documentElement.style.setProperty('--color-primary-dark', THEMES[saved].dark);
    }
  }, []);

  return (
    <AuthProvider>
      <GameProvider>
        <Router>
          <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-background">
              <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full" />
            </div>
          }>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              
              <Route path="/" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              
              <Route path="/tasks" element={
                <ProtectedRoute>
                  <Tasks />
                </ProtectedRoute>
              } />
              
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } />
              
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </Suspense>
        </Router>
      </GameProvider>
    </AuthProvider>
  );
};

export default App;
