import { useState } from 'react';

export interface DashboardUser {
  username?: string;
  role?: string;
  streak?: number;
  experience?: number;
  level?: number;
}

type ProgressUpdate = Pick<DashboardUser, 'experience' | 'level'> &
  Partial<Pick<DashboardUser, 'streak'>>;

const getStoredUser = (): DashboardUser | null => {
  const savedUser = localStorage.getItem('user') || sessionStorage.getItem('user');
  return savedUser ? (JSON.parse(savedUser) as DashboardUser) : null;
};

const XP_PER_LEVEL = 100;

export const useCurrentUser = () => {
  const [currentUser, setCurrentUser] = useState<DashboardUser | null>(getStoredUser);

  const setUsername = (username: string) =>
    setCurrentUser((current) => ({ ...current, username }));

  const updateProgress = (updates: ProgressUpdate) => {
    setCurrentUser((current) => ({ ...current, ...updates }));

    const userStorage = localStorage.getItem('user') ? localStorage : sessionStorage;
    const savedUser = userStorage.getItem('user');
    if (savedUser) {
      userStorage.setItem('user', JSON.stringify({ ...JSON.parse(savedUser), ...updates }));
    }
  };

  const xp = currentUser?.experience ?? 0;
  const level = currentUser?.level ?? Math.floor(xp / XP_PER_LEVEL) + 1;
  const xpInCurrentLevel = xp % XP_PER_LEVEL;

  return {
    currentUser,
    setUsername,
    updateProgress,
    xp,
    level,
    xpPerLevel: XP_PER_LEVEL,
    xpInCurrentLevel,
    xpToNextLevel: XP_PER_LEVEL - xpInCurrentLevel,
    levelProgressPercent: Math.min(100, Math.round((xpInCurrentLevel / XP_PER_LEVEL) * 100)),
  };
};