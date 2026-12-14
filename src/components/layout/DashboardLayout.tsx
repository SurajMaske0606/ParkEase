import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  LucideIcon,
  Home,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { NotificationDropdown } from '../common/NotificationDropdown';
import { ProfileDropdown } from '../common/ProfileDropdown';
import { cn } from '../../utils/formatters';

export interface SidebarNavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}

interface DashboardLayoutProps {
  portalName: string;
  portalBadgeColor?: string;
  navItems: SidebarNavItem[];
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  portalName,
  portalBadgeColor = 'bg-royal-50 text-royal border-royal/20',
  navItems,
  children,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const currentNav = navItems.find((item) =>
    item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
  );

  const renderLinks = (isMobile = false) => (
    <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => isMobile && setMobileOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                isActive
                  ? 'bg-royal text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white',
                collapsed && !isMobile ? 'justify-center px-2' : ''
              )
            }
            title={collapsed && !isMobile ? item.label : undefined}
          >
            <Icon className="h-5 w-5 shrink-0" />
            {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-canvas flex">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col bg-navy text-white transition-all duration-200 shrink-0 sticky top-0 h-screen no-print',
          collapsed ? 'w-20' : 'w-64'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          {!collapsed ? (
            <Link to="/">
              <BrandLogo variant="light" size="sm" />
            </Link>
          ) : (
            <Link to="/" className="mx-auto text-lg font-bold text-white">
              P
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {!collapsed && (
          <div className="px-4 pt-4">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-slate-200">
              <Sparkles className="h-3 w-3 text-emerald-400" />
              {portalName}
            </span>
          </div>
        )}

        {renderLinks(false)}

        <div className="border-t border-white/10 p-3">
          <Link
            to="/"
            className={cn(
              'flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition',
              collapsed ? 'justify-center' : ''
            )}
          >
            <Home className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Public Website</span>}
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-navy/60 backdrop-blur-sm"
          />
          <aside className="relative z-10 flex w-64 max-w-[82vw] flex-col bg-navy text-white h-full">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <BrandLogo variant="light" size="sm" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-4 pt-3">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200">
                {portalName}
              </span>
            </div>
            {renderLinks(true)}
            <div className="border-t border-white/10 p-3">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10"
              >
                <Home className="h-4 w-4" />
                Public Website
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/95 backdrop-blur-md px-4 sm:px-6 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${portalBadgeColor}`}>
                  {portalName}
                </span>
                <span className="hidden sm:inline text-slate-300">/</span>
                <span className="hidden sm:inline font-medium text-slate-700 truncate">
                  {currentNav?.label ?? 'Workspace'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden md:inline-flex items-center rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-800">
              Frontend Demo Mode
            </span>
            <NotificationDropdown />
            <ProfileDropdown />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
