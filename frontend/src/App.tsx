import { useState } from 'react';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';

export default function App() {
  const [isResetPasswordPage, setIsResetPasswordPage] = useState<boolean>(() => {
    return window.location.pathname === '/reset-password';
  });

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return Boolean(
      localStorage.getItem('token') || sessionStorage.getItem('token')
    );
  });

  const resetDashboardLocation = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('section');
    url.searchParams.delete('quizId');
    url.searchParams.delete('profile');
    url.hash = '';
    window.history.replaceState(
      window.history.state,
      '',
      `${url.pathname}${url.search}${url.hash}`
    );
  };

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
    resetDashboardLocation();
    setIsLoggedIn(false);
  };

  const handleLoginSuccess = () => {
    resetDashboardLocation();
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