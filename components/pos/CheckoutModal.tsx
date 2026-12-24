'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  Split,
  Sparkles,
  X,
} from 'lucide-react';
import { PaymentBreakdown, PaymentMethod } from '@/lib/types';
import { formatCurrency, roundCurrency } from '@/lib/utils';

interface CheckoutModalProps {
  open: boolean;
  grandTotal: number;
  currencySymbol: string;
  customerName: string;
  loyaltyPointsToEarn: number;
  hasCustomer: boolean;
  onClose: () => void;
  onConfirm: (payment: PaymentBreakdown) => void;
}

const QUICK_CASH = [500, 1000, 2000, 5000];

export function CheckoutModal(props: CheckoutModalProps) {
  if (!props.open) return null;
  return <CheckoutModalBody {...props} />;
}

function CheckoutModalBody({
  grandTotal,
  currencySymbol,
  customerName,
  loyaltyPointsToEarn,
  hasCustomer,
  onClose,
  onConfirm,
}: CheckoutModalProps) {
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [cashInput, setCashInput] = useState(() =>
    grandTotal > 0 ? String(grandTotal) : '0'
  );
  const [cardInput, setCardInput] = useState('0');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const cashVal = Math.max(0, Number(cashInput) || 0);
  const cardVal = Math.max(0, Number(cardInput) || 0);

  let totalPaid = 0;
  if (method === 'cash') totalPaid = cashVal;
  else if (method === 'card') totalPaid = grandTotal;
  else totalPaid = roundCurrency(cashVal + cardVal);

  const balanceDiff = roundCurrency(totalPaid - grandTotal);
  const isSufficient = totalPaid + 0.001 >= grandTotal;
  const changeGiven = isSufficient ? roundCurrency(Math.max(0, balanceDiff)) : 0;
  const remainingDue = !isSufficient ? roundCurrency(Math.abs(balanceDiff)) : 0;
  const hasPartialCashOnCashTab =
    method === 'cash' && cashVal > 0 && remainingDue > 0;

  const switchToSplitWithCurrentCash = (explicitCash?: number) => {
    const chosenCash = roundCurrency(
      Math.max(0, explicitCash !== undefined ? explicitCash : cashVal)
    );
    const remCard = roundCurrency(Math.max(0, grandTotal - chosenCash));
    setMethod('split');
    setCashInput(String(chosenCash));
    setCardInput(String(remCard));
  };

  const handleMethodChange = (next: PaymentMethod) => {
    if (next === 'cash') {
      setMethod('cash');
      if (cashVal <= 0) {
        setCashInput(String(grandTotal));
      }
      setCardInput('0');
    } else if (next === 'card') {
      setMethod('card');
      setCashInput('0');
      setCardInput(String(grandTotal));
    } else {
      // If cashier already entered a partial cash amount (e.g. 200 out of 370),
      // keep that cash amount and automatically put the remaining 170 on Card!
      if (cashVal > 0 && cashVal < grandTotal) {
        switchToSplitWithCurrentCash(cashVal);
      } else {
        setMethod('split');
        setCashInput('0');
        setCardInput(String(grandTotal));
      }
    }
  };

  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSufficient) return;
    const payment: PaymentBreakdown =
      method === 'cash'
        ? {
            method: 'cash',
            cashAmount: roundCurrency(cashVal),
            cardAmount: 0,
            changeGiven,
          }
        : method === 'card'
        ? {
            method: 'card',
            cashAmount: 0,
            cardAmount: roundCurrency(grandTotal),
            changeGiven: 0,
          }
        : {
            method: 'split',
            cashAmount: roundCurrency(cashVal),
            cardAmount: roundCurrency(cardVal),
            changeGiven,
          };
    onConfirm(payment);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Checkout &amp; Payment
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Customer:{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {customerName}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleComplete} className="mt-5 space-y-5">
          <div className="flex items-center justify-between rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-700 p-4 text-white shadow-md">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
                Total Amount Due
              </p>
              <p className="mt-0.5 text-3xl font-extrabold tabular-nums">
                {formatCurrency(grandTotal, currencySymbol)}
              </p>
            </div>
            {hasCustomer && loyaltyPointsToEarn > 0 && (
              <div className="rounded-xl bg-white/15 px-3 py-2 text-right backdrop-blur-sm">
                <p className="flex items-center justify-end gap-1 text-[11px] font-semibold text-amber-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Loyalty Bonus</span>
                </p>
                <p className="text-sm font-bold tabular-nums">
                  +{loyaltyPointsToEarn} pts
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'cash', label: 'Cash', icon: Banknote },
                { id: 'card', label: 'Card', icon: CreditCard },
                { id: 'split', label: 'Cash + Card', icon: Split },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = method === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleMethodChange(tab.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition sm:text-sm ${
                    active
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {method === 'cash' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Cash Tendered ({currencySymbol})
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={cashInput}
                  onChange={(e) => setCashInput(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xl font-bold tabular-nums text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  autoFocus
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {QUICK_CASH.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setCashInput(String(amt))}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold tabular-nums text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-emerald-500"
                  >
                    {currencySymbol} {amt.toLocaleString()}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setCashInput(String(grandTotal))}
                  className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                >
                  Exact
                </button>
              </div>
            </div>
          )}

          {method === 'card' && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center dark:border-slate-700 dark:bg-slate-800/60">
              <CreditCard className="mx-auto h-7 w-7 text-emerald-600 dark:text-emerald-400" />
              <p className="mt-2 text-sm font-bold">Full Card Payment</p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Charge {formatCurrency(grandTotal, currencySymbol)} on POS Card Terminal
              </p>
            </div>
          )}

          {method === 'split' && (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Cash Portion ({currencySymbol})
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={cashInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCashInput(val);
                      const num = Math.max(0, Number(val) || 0);
                      const rem = roundCurrency(Math.max(0, grandTotal - num));
                      setCardInput(String(rem));
                    }}
                    autoFocus
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base font-bold tabular-nums outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Card Portion ({currencySymbol})
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={cardInput}
                    onChange={(e) => setCardInput(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base font-bold tabular-nums outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {[100, 200, 500, 1000, 2000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => switchToSplitWithCurrentCash(amt)}
                      className="rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold tabular-nums text-slate-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      Cash {amt.toLocaleString()}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setCardInput(
                      String(roundCurrency(Math.max(0, grandTotal - cashVal)))
                    )
                  }
                  className="text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                >
                  Auto-fill Card Balance
                </button>
              </div>
            </div>
          )}

          {/* Change / Remaining Balance & Quick Split Action */}
          <div className="space-y-2.5">
            <div
              className={`flex items-center justify-between rounded-xl border px-4 py-3 tabular-nums ${
                isSufficient
                  ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                  : 'border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300'
              }`}
            >
              <span className="text-sm font-semibold">
                {method === 'split' && isSufficient && changeGiven === 0
                  ? `Split Ready (Cash ${formatCurrency(cashVal, currencySymbol)} + Card ${formatCurrency(cardVal, currencySymbol)})`
                  : isSufficient
                  ? 'Change / Balance to Return'
                  : 'Remaining Balance Due'}
              </span>
              <span className="text-lg font-extrabold">
                {formatCurrency(
                  isSufficient ? changeGiven : remainingDue,
                  currencySymbol
                )}
              </span>
            </div>

            {hasPartialCashOnCashTab && (
              <button
                type="button"
                onClick={() => switchToSplitWithCurrentCash(cashVal)}
                className="flex w-full items-center justify-between rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-bold text-amber-800 transition hover:bg-amber-500/20 dark:text-amber-300"
              >
                <span className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  <span>
                    Pay remaining {formatCurrency(remainingDue, currencySymbol)} by
                    Card (Cash {formatCurrency(cashVal, currencySymbol)} + Card{' '}
                    {formatCurrency(remainingDue, currencySymbol)})
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel (Esc)
            </button>
            <button
              type="submit"
              disabled={!isSufficient}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Complete Sale</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
