import { useEffect, useState, type FC, type ReactNode } from 'react';
import { Sidebar, type DashboardNavItem } from '../components/Sidebar';
import { Header } from '../components/Header';

interface DashboardLayoutProps {
  children: ReactNode;
  title: string;
  activeNav: DashboardNavItem;
  displayName: string;
  roleLabel: string;
  showStreak: boolean;
  streak: number;
  onNavigate: (item: DashboardNavItem) => void;
  onLogout?: () => void;
  onProfileClick?: () => void;
}

export const DashboardLayout: FC<DashboardLayoutProps> = ({
  children,
  title,
  activeNav,
  displayName,
  roleLabel,
  showStreak,
  streak,
  onNavigate,
  onLogout,
  onProfileClick,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Blokuje przewijanie strony pod mobilnym menu i przywraca pozycję po jego zamknięciu.
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const scrollY = window.scrollY;
    const bodyStyles = {
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
      overflow: document.body.style.overflow,
    };

    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.position = bodyStyles.position;
      document.body.style.top = bodyStyles.top;
      document.body.style.width = bodyStyles.width;
      document.body.style.overflow = bodyStyles.overflow;
      window.scrollTo(0, scrollY);
    };
  }, [mobileMenuOpen]);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen w-full flex font-sans text-ink">
      {/* Stały pasek boczny na dużych ekranach. */}
      <aside className="hidden lg:block w-64 shrink-0 border-r-[3px] border-ink bg-white sticky top-0 h-screen">
        <Sidebar
          activeNav={activeNav}
          displayName={displayName}
          roleLabel={roleLabel}
          showStreak={showStreak}
          streak={streak}
          onNavigate={onNavigate}
          onClose={closeMobileMenu}
          onLogout={onLogout}
          onProfileClick={onProfileClick}
        />
      </aside>

      {/* Mobilne menu przewija się niezależnie od zablokowanej strony. */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            className="fixed inset-0 bg-ink/40 backdrop-blur-xs"
            onClick={closeMobileMenu}
            aria-label="Zamknij menu"
          />
          <div className="relative w-72 max-w-[85vw] h-full overflow-y-auto overscroll-contain border-r-[3px] border-ink bg-white z-10">
            <Sidebar
              activeNav={activeNav}
              displayName={displayName}
              roleLabel={roleLabel}
              showStreak={showStreak}
              streak={streak}
              onNavigate={onNavigate}
              onClose={closeMobileMenu}
              onLogout={onLogout}
              onProfileClick={onProfileClick}
            />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          title={title}
          displayName={displayName}
          mobileMenuOpen={mobileMenuOpen}
          onMenuOpen={() => setMobileMenuOpen(true)}
          onProfileClick={onProfileClick}
        />

        {/* Zawartość strony jest przekazywana do layoutu jako children. */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
};