import { ForgeBrandMark } from './ForgeBrandMark';
import { Link, useNavigate } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { ForgeAppearanceSwitch } from '../context/ForgeAppearance';
import { useApp } from '../context/AppContext';
import { signOutUser } from '../lib/firebase';
import { LivePriceStrip } from './LivePriceStrip';
import { NotificationCenter } from './NotificationCenter';

interface NavbarProps {
  onOpenSideMenu: () => void;
}

export function Navbar({ onOpenSideMenu }: NavbarProps) {
  const { user } = useApp();
  const navigate = useNavigate();

  const handleAuthAction = async () => {
    if (user) {
      await signOutUser();
      navigate('/');
    } else {
      navigate('/login');
    }
  };

  return (
    <header
      data-testid="app-navbar"
      className="sticky top-0 z-40 border-b border-slate-800/80 bg-[var(--sf-panel)]"
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between flex-wrap gap-2 lg:gap-4 px-3 py-3 sm:px-6 lg:px-8">
        {/* Zone 1: Menu Trigger + Brand Mark */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="open-side-menu-btn"
            onClick={onOpenSideMenu}
            aria-label="Open Main Side Menu"
            className="forge-chrome-control inline-flex items-center gap-1.5 px-2.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Menu</span>
          </button>

          <Link
            to="/"
            aria-label="Signal Forge home"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sf-accent)] rounded-md"
          >
            <ForgeBrandMark className="h-7 w-7" />
            <span className="font-display text-sm sm:text-lg font-bold tracking-tight text-white hidden sm:inline">
              Signal Forge
            </span>
          </Link>
        </div>

        {/* Zone 3: Notification Center & Primary Auth Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <ForgeAppearanceSwitch />
          {user && <NotificationCenter /> }

          <button
            type="button"
            onClick={handleAuthAction}
            data-testid="nav-auth-btn"
            className="inline-flex items-center justify-center rounded-lg forge-primary-action px-3 sm:px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sf-accent)]"
          >
            {user ? 'Sign Out' : 'Sign In'}
          </button>
        </div>
      </div>
      <LivePriceStrip compact />
    </header>
  );
}
