import { useState } from 'react';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { setDashboardUrl } from './utils/dashboardUrl';

export default function App() {
  const [isResetPasswordPage, setIsResetPasswordPage] = useState<boolean>(() => {
    return window.location.pathname === '/reset-password';
  });

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return Boolean(
      localStorage.getItem('token') || sessionStorage.getItem('token')
    );
  });

  

  const handleBackToLogin = () => {
    window.history.replaceState(window.history.state, '', '/');
    setIsResetPasswordPage(false);
    setIsLoggedIn(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    setDashboardUrl('pulpit', null, 'replace');
    setIsLoggedIn(false);
  };

  const handleLoginSuccess = () => {
    setDashboardUrl('pulpit', null, 'replace');
    setIsLoggedIn(true);
  };

  if (isResetPasswordPage) {
    return <ResetPasswordPage onBackToLogin={handleBackToLogin} />;
  }

  if (isLoggedIn) {
    return <DashboardPage onLogout={handleLogout} />;
  }

  return <LoginPage onLoginSuccess={handleLoginSuccess} />;
}