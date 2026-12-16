import { useState } from 'react';
import { getStoredUser, updateStoredUser } from '../utils/authStorage'

export interface DashboardUser {
  username?: string;
  role?: string;
  streak?: number;
  experience?: number;
  level?: number;
}

type ProgressUpdate = Pick<DashboardUser, 'experience' | 'level'> &
  Partial<Pick<DashboardUser, 'streak'>>;



const XP_PER_LEVEL = 100;

export const useCurrentUser = () => {
  const [currentUser, setCurrentUser] = useState<DashboardUser | null>(getStoredUser);

  const setUsername = (username: string) =>
    setCurrentUser((current) => ({ ...current, username }));

  const updateProgress = (updates: ProgressUpdate) => {
    setCurrentUser((current) => ({ ...current, ...updates }));
    updateStoredUser(updates);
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