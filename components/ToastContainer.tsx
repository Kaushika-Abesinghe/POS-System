'use client';

import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { ToastType, usePos } from '@/lib/PosContext';

const STYLE_MAP: Record<
  ToastType,
  { icon: typeof CheckCircle2; accent: string; badge: string }
> = {
  success: {
    icon: CheckCircle2,
    accent: 'border-emerald-500/30 bg-white/95 dark:bg-slate-900/95',
    badge: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
  },
  error: {
    icon: XCircle,
    accent: 'border-rose-500/30 bg-white/95 dark:bg-slate-900/95',
    badge: 'text-rose-600 dark:text-rose-400 bg-rose-500/10',
  },
  warning: {
    icon: AlertTriangle,
    accent: 'border-amber-500/30 bg-white/95 dark:bg-slate-900/95',
    badge: 'text-amber-600 dark:text-amber-400 bg-amber-500/10',
  },
  info: {
    icon: Info,
    accent: 'border-slate-300 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95',
    badge: 'text-slate-600 dark:text-slate-300 bg-slate-500/10',
  },
};

export function ToastContainer() {
  const { toasts, dismissToast } = usePos();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="print:hidden fixed bottom-4 right-4 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const meta = STYLE_MAP[toast.type];
        const Icon = meta.icon;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-lg backdrop-blur-md transition-all ${meta.accent}`}
          >
            <div className={`rounded-xl p-2 shrink-0 ${meta.badge}`}>
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {toast.title}
              </p>
              {toast.message && (
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
