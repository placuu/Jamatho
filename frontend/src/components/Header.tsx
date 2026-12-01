import { Bell, Menu } from 'lucide-react';
import { getInitials } from '../utils/initials';

interface HeaderProps {
  title: string;
  displayName: string;
  mobileMenuOpen: boolean;
  onMenuOpen: () => void;
  onProfileClick?: () => void;
}

export const Header = ({
  title,
  displayName,
  mobileMenuOpen,
  onMenuOpen,
  onProfileClick,
}: HeaderProps) => {
  const initials = getInitials(displayName);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b-[3px] border-ink px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuOpen}
          className="lg:hidden p-2 rounded-xl border-2 border-ink bg-paper text-ink"
          aria-label="Otwórz menu"
          aria-expanded={mobileMenuOpen}
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
          <span className="text-ink font-extrabold">{title}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          className="relative w-10 h-10 rounded-xl border-2 border-ink bg-white hover:bg-paper flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Powiadomienia"
        >
          <Bell className="w-4 h-4 text-ink" />
          <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-pink border border-ink" />
        </button>

        <button
          type="button"
          onClick={onProfileClick}
          className="relative w-10 h-10 rounded-full border-2 border-ink bg-white hover:bg-paper flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Otwórz mój profil"
        >
          {initials}
        </button>
      </div>
    </header>
  );
};
