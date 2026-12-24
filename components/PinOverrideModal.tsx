'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Delete, KeyRound, ShieldAlert, X } from 'lucide-react';
import { usePos } from '@/lib/PosContext';

interface PinOverrideModalProps {
  open: boolean;
  actionLabel: string;
  description: string;
  onCancel: () => void;
  onAuthorized: (authorizerName: string) => void;
}

export function PinOverrideModal(props: PinOverrideModalProps) {
  if (!props.open) return null;
  return <PinOverrideModalBody {...props} />;
}

function PinOverrideModalBody({
  actionLabel,
  description,
  onCancel,
  onAuthorized,
}: PinOverrideModalProps) {
  const { verifyManagerPin, logAudit } = usePos();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onCancel]);

  const submitPin = (candidate: string) => {
    const auth = verifyManagerPin(candidate);
    if (!auth) {
      setError('Invalid Manager / Admin PIN. Please try again.');
      setPin('');
      inputRef.current?.focus();
      return;
    }
    logAudit(
      'PIN_OVERRIDE',
      `${actionLabel}: ${description}`,
      `${auth.name} (${auth.role})`
    );
    onAuthorized(`${auth.name} (${auth.role})`);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitPin(pin);
  };

  const appendDigit = (digit: string) => {
    if (pin.length >= 6) return;
    const next = pin + digit;
    setPin(next);
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-md">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700/80 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Manager PIN Required
              </h3>
              <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                {actionLabel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
          {description}
        </p>

        <form onSubmit={handleFormSubmit} className="mt-4">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Enter 4-Digit Override PIN
          </label>
          <div className="relative mt-1.5">
            <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              ref={inputRef}
              type="password"
              inputMode="numeric"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value.replace(/\D/g, '').slice(0, 6));
                setError('');
              }}
              placeholder="••••"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-center font-mono text-lg tracking-[0.5em] text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          {error && (
            <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <div className="mt-4 grid grid-cols-3 gap-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => appendDigit(digit)}
                className="rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-sm font-bold text-slate-800 transition hover:bg-slate-100 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setPin('');
                setError('');
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => appendDigit('0')}
              className="rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-sm font-bold text-slate-800 transition hover:bg-slate-100 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => setPin((prev) => prev.slice(0, -1))}
              className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              aria-label="Backspace"
            >
              <Delete className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span>Demo Manager PIN:</span>
            <button
              type="button"
              onClick={() => {
                setPin('1234');
                setError('');
              }}
              className="rounded-md bg-amber-500/10 px-2 py-0.5 font-mono font-semibold text-amber-700 hover:bg-amber-500/20 dark:text-amber-300"
            >
              Use 1234
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={pin.length === 0}
              className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Authorize
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
