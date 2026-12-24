'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Crown,
  Eye,
  EyeOff,
  Lock,
  Moon,
  ShieldCheck,
  ShoppingBag,
  Sun,
  UserCheck,
  User as UserIcon,
} from 'lucide-react';
import { usePos } from '@/lib/PosContext';
import { getDefaultRouteForRole } from '@/lib/rbac';

const DEMO_ACCOUNTS = [
  {
    role: 'Owner / Admin',
    username: 'admin',
    password: 'admin123',
    badge: 'Full System Access',
    icon: Crown,
    cardStyle:
      'border-emerald-200/90 hover:border-emerald-400 bg-emerald-50/50 dark:border-emerald-500/25 dark:bg-emerald-950/20 dark:hover:border-emerald-500/60',
    iconStyle: 'bg-emerald-600 text-white',
    badgeStyle:
      'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  },
  {
    role: 'Store Manager',
    username: 'manager',
    password: 'manager123',
    badge: 'POS, Stock & Reports',
    icon: UserCheck,
    cardStyle:
      'border-amber-200/90 hover:border-amber-400 bg-amber-50/50 dark:border-amber-500/25 dark:bg-amber-950/20 dark:hover:border-amber-500/60',
    iconStyle: 'bg-amber-600 text-white',
    badgeStyle:
      'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  },
  {
    role: 'Cashier',
    username: 'cashier',
    password: 'cashier123',
    badge: 'POS & Reprint Only',
    icon: ShoppingBag,
    cardStyle:
      'border-slate-200 hover:border-slate-400 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-800/60 dark:hover:border-slate-500',
    iconStyle: 'bg-slate-700 text-white dark:bg-slate-600',
    badgeStyle:
      'bg-slate-500/15 text-slate-700 dark:text-slate-300',
  },
] as const;

export function LoginScreen() {
  const router = useRouter();
  const { login, settings, theme, toggleTheme } = usePos();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (u: string, p: string) => {
    setError('');
    const session = login(u, p);
    if (!session) {
      setError('Invalid username or password, or account is inactive.');
      return;
    }
    router.replace(getDefaultRouteForRole(session.role));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleLogin(username, password);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F1F5F9]">
      {/* Decorative subtle background glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl dark:bg-emerald-500/15" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl dark:bg-amber-500/10" />

      {/* Top Bar */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-500 text-white shadow-md shadow-emerald-600/20">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-bold tracking-tight">
              {settings.shopName || 'LuxeMart POS'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Offline-First Supermarket Terminal
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {theme === 'light' ? (
            <>
              <Moon className="h-4 w-4 text-slate-600" />
              <span>Dark Mode</span>
            </>
          ) : (
            <>
              <Sun className="h-4 w-4 text-amber-400" />
              <span>Light Mode</span>
            </>
          )}
        </button>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto grid max-w-6xl items-center gap-8 px-4 pb-12 pt-4 sm:px-6 lg:grid-cols-12 lg:py-10">
        {/* Left Hero & Quick Demo Cards */}
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Zero-Backend Offline Ready • Role-Based Security</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
              Precision Checkout for Modern Supermarkets.
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              Built for rapid keyboard &amp; mouse billing, split payments, 80mm thermal receipts,
              live margin analytics, and tamper-evident audit trails—all running directly in your browser.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Quick-Fill Demo Accounts (Click to Fill, Arrow for Instant Login)
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.icon;
                return (
                  <div
                    key={acc.username}
                    onClick={() => {
                      setUsername(acc.username);
                      setPassword(acc.password);
                      setError('');
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setUsername(acc.username);
                        setPassword(acc.password);
                        setError('');
                      }
                    }}
                    className={`group cursor-pointer rounded-2xl border p-4 transition-all shadow-sm hover:-translate-y-0.5 hover:shadow-md ${acc.cardStyle}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${acc.iconStyle}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setUsername(acc.username);
                          setPassword(acc.password);
                          handleLogin(acc.username, acc.password);
                        }}
                        title={`Instant sign in as ${acc.role}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/80 text-slate-700 shadow-sm transition hover:bg-emerald-600 hover:text-white dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-emerald-600"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-3 text-sm font-bold text-slate-900 dark:text-slate-100">
                      {acc.role}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {acc.username} / {acc.password}
                    </p>
                    <span
                      className={`mt-2.5 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${acc.badgeStyle}`}
                    >
                      {acc.badge}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Sign-In Card */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-[#1E293B] dark:shadow-none sm:p-8">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Sign in to Terminal
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Enter your staff credentials or choose a demo role card.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Username
                </label>
                <div className="relative">
                  <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. admin, manager, cashier"
                    autoComplete="username"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:focus:bg-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-11 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:focus:bg-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 active:scale-[0.99]"
              >
                <span>Sign In to Workspace</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-500 dark:border-slate-700/70 dark:text-slate-400">
              Manager PIN Override for Cashier Restrictions:{' '}
              <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">
                1234
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
