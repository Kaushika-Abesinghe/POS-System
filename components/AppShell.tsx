'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  LogOut,
  Menu,
  Moon,
  Package,
  Receipt,
  Settings,
  ShieldAlert,
  ShoppingBag,
  ShoppingCart,
  Sun,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { usePos } from '@/lib/PosContext';
import {
  canAccessRoute,
  getDefaultRouteForRole,
  NAV_ITEMS,
  ROLE_META,
} from '@/lib/rbac';
import { LoginScreen } from './LoginScreen';

const ICON_MAP: Record<string, typeof ShoppingCart> = {
  '/pos': ShoppingCart,
  '/dashboard': BarChart3,
  '/inventory': Package,
  '/sales': Receipt,
  '/customers': Users,
  '/audit-logs': ClipboardList,
  '/users': UserCog,
  '/settings': Settings,
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { mounted, user, logout, theme, toggleTheme, settings } = usePos();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [clockText, setClockText] = useState('');

  useEffect(() => {
    const updateClock = () => {
      setClockText(
        new Date().toLocaleTimeString('en-LK', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    };
    const t = window.setTimeout(updateClock, 0);
    const timer = window.setInterval(updateClock, 30000);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(timer);
    };
  }, []);

  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120]">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 animate-pulse items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            Initializing LuxeMart POS...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  const allowedNavItems = NAV_ITEMS.filter((item) => item.roles.includes(user.role));
  const currentNav = NAV_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );
  const pageTitle = currentNav
    ? user.role === 'cashier' && currentNav.cashierLabel
      ? currentNav.cashierLabel
      : currentNav.label
    : 'LuxeMart POS';

  const hasAccess = canAccessRoute(user.role, pathname);
  const roleMeta = ROLE_META[user.role];

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  return (
    <div className="print:hidden flex min-h-screen bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F1F5F9]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-slate-200/90 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-[#111827] ${
          sidebarCollapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4 dark:border-slate-800">
          <Link href={getDefaultRouteForRole(user.role)} className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-500 text-white shadow-sm">
              <ShoppingBag className="h-4 w-4" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold tracking-tight">
                  {settings.shopName}
                </p>
                <p className="truncate text-[11px] text-slate-400">POS Terminal</p>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {allowedNavItems.map((item) => {
            const Icon = ICON_MAP[item.href] || ShoppingCart;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const label =
              user.role === 'cashier' && item.cashierLabel
                ? item.cashierLabel
                : item.label;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={sidebarCollapsed ? label : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
                } ${sidebarCollapsed ? 'justify-center' : ''}`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom User Info & Logout */}
        <div className="border-t border-slate-100 p-3 dark:border-slate-800">
          {!sidebarCollapsed && (
            <div className="mb-2.5 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
              <p className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                {user.name}
              </p>
              <span
                className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${roleMeta.badgeClass}`}
              >
                {roleMeta.label}
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30 ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl dark:bg-[#111827]">
            <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <ShoppingBag className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-extrabold">{settings.shopName}</p>
                  <p className="text-[11px] text-slate-400">POS Terminal</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
              {allowedNavItems.map((item) => {
                const Icon = ICON_MAP[item.href] || ShoppingCart;
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                const label =
                  user.role === 'cashier' && item.cashierLabel
                    ? item.cashierLabel
                    : item.label;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition ${
                      active
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-slate-100 p-4 dark:border-slate-800">
              <div className="mb-3">
                <p className="text-sm font-bold">{user.name}</p>
                <span
                  className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${roleMeta.badgeClass}`}
                >
                  {roleMeta.label}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-600 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-[#111827]/85 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold tracking-tight sm:text-lg">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {clockText && (
              <span className="hidden sm:inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-semibold text-slate-600 tabular-nums dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {clockText}
              </span>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              aria-label="Toggle dark mode"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="h-3.5 w-3.5 text-slate-600" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Light</span>
                </>
              )}
            </button>

            <div className="hidden md:flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-800">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-semibold">{user.name}</span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-rose-800 dark:hover:bg-rose-950/30 dark:hover:text-rose-400 lg:hidden"
              title="Sign Out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1">
          {hasAccess ? (
            children
          ) : (
            <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-6 py-20 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
                <ShieldAlert className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-xl font-bold">Access Restricted</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Your current role (<span className="font-semibold">{roleMeta.label}</span>) does not
                have permission to access this module.
              </p>
              <button
                type="button"
                onClick={() => router.replace(getDefaultRouteForRole(user.role))}
                className="mt-6 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
              >
                Return to Allowed Workspace
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
