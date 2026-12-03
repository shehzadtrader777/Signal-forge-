import { ForgeBrandMark } from './ForgeBrandMark';
import { useMemo } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { ForgeAppearanceSwitch } from '../context/ForgeAppearance';
import { useApp } from '../context/AppContext';
import { signOutUser } from '../lib/firebase';
import { useRbacIdentity } from '../hooks/useRbacIdentity';
import { NotificationCenter } from './NotificationCenter';

const PUBLIC_NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/dashboard', label: 'Workspace', end: false },
  { to: '/signals', label: 'Signals', end: false },
  { to: '/trading-desk', label: 'Trading Desk', end: false },
  { to: '/signal-history', label: 'Trade History', end: false },
  { to: '/about', label: 'About', end: false },
];

const SIGNED_IN_NAV_ITEMS = [
  { to: '/', label: 'Dashboard', end: true, requiresConsoleRbac: false },
  { to: '/home', label: 'Public Site', end: false, requiresConsoleRbac: false },
  { to: '/portfolio', label: 'Portfolio', end: false, requiresConsoleRbac: false },
  { to: '/signals', label: 'Signals', end: false, requiresConsoleRbac: false },
  { to: '/trading-desk', label: 'Trading Desk', end: false, requiresConsoleRbac: false },
  { to: '/signal-history', label: 'History', end: false, requiresConsoleRbac: false },
  { to: '/backtesting', label: 'Backtesting', end: false, requiresConsoleRbac: false },
  { to: '/trust-console', label: 'Test Console', end: false, requiresConsoleRbac: true },
  { to: '/alerts', label: 'Alerts', end: false, requiresConsoleRbac: false },
];

interface NavbarProps {
  onOpenSideMenu: () => void;
}

export function Navbar({ onOpenSideMenu }: NavbarProps) {
  const { user } = useApp();
  const { rbac } = useRbacIdentity();
  const navigate = useNavigate();

  const visibleNavItems = useMemo(() => {
    if (!user) return PUBLIC_NAV_ITEMS;
    return SIGNED_IN_NAV_ITEMS.filter(
      (item) => !item.requiresConsoleRbac || rbac.canAccessTestConsole
    );
  }, [user, rbac.canAccessTestConsole]);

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
        <div className="flex items-center gap-2.5 shrink-0">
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
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sf-accent)] rounded-md"
          >
            <ForgeBrandMark className="h-8 w-8" />
            <span className="font-display text-sm sm:text-lg font-bold tracking-tight text-white">
              Signal Forge
            </span>
          </Link>
        </div>

        {/* Zone 2: Clean Public or Signed-In Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex order-last xl:order-none w-full xl:w-auto min-w-0 overflow-x-auto items-center gap-1 text-[13px] font-medium"
        >
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `forge-chrome-control inline-flex items-center whitespace-nowrap shrink-0 px-2.5 transition-colors duration-150 ${
                  isActive
                    ? 'border-[var(--sf-muted)] text-[var(--sf-ink)]'
                    : 'text-[var(--sf-muted)]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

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
            {user ? `Sign Out (${user.displayName?.split(' ')[0] || 'Trader'})` : 'Sign In'}
          </button>
        </div>
      </div>
    </header>
  );
}
