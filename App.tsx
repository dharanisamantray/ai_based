
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { HomeView } from './views/HomeView';
import { AuditView } from './views/AuditView';
import { AuthView } from './views/AuthView';
import { ProView } from './views/ProView';
import { HistoryView } from './views/HistoryView';
import { AppView, User } from './types';
import { authService } from './services/authService';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.HOME);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const savedUser = authService.getCurrentUser();
    if (savedUser) setUser(savedUser);
  }, []);

  const handleAuthSuccess = (u: User) => {
    setUser(u);
    setCurrentView(AppView.AUDIT);
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setCurrentView(AppView.HOME);
  };

  const handleUpgrade = () => {
    if (user) {
      const updated = { ...user, isPro: true };
      setUser(updated);
      localStorage.setItem('blindspot_auth_user', JSON.stringify(updated));
      setCurrentView(AppView.AUDIT);
    }
  };

  const navigateWithGuard = (view: AppView) => {
    if ((view === AppView.AUDIT || view === AppView.PRO || view === AppView.HISTORY) && !user) {
      setCurrentView(AppView.AUTH);
    } else {
      setCurrentView(view);
    }
  };

  const renderContent = () => {
    switch (currentView) {
      case AppView.HOME:
        return <HomeView onStart={() => navigateWithGuard(AppView.AUDIT)} />;
      case AppView.AUDIT:
        if (!user) return <AuthView onAuthSuccess={handleAuthSuccess} />;
        return <AuditView user={user} onGoPro={() => setCurrentView(AppView.PRO)} />;
      case AppView.AUTH:
        return <AuthView onAuthSuccess={handleAuthSuccess} />;
      case AppView.PRO:
        if (!user) return <AuthView onAuthSuccess={handleAuthSuccess} />;
        return <ProView user={user} onUpgrade={handleUpgrade} />;
      case AppView.HISTORY:
        if (!user) return <AuthView onAuthSuccess={handleAuthSuccess} />;
        return <HistoryView user={user} onSelectAudit={() => setCurrentView(AppView.AUDIT)} />;
      default:
        return <HomeView onStart={() => navigateWithGuard(AppView.AUDIT)} />;
    }
  };

  return (
    <Layout 
      currentView={currentView} 
      onNavigate={navigateWithGuard} 
      user={user} 
      onLogout={handleLogout}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;
