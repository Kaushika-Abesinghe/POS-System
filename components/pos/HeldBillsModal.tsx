'use client';

import React, { useEffect } from 'react';
import { Clock, Play, Trash2, X } from 'lucide-react';
import { HeldBill } from '@/lib/types';
import { calculateCartTotals, formatCurrency, formatDateTime } from '@/lib/utils';

interface HeldBillsModalProps {
  open: boolean;
  heldBills: HeldBill[];
  currencySymbol: string;
  taxPercent: number;
  onClose: () => void;
  onRecall: (bill: HeldBill) => void;
  onDelete: (billId: string) => void;
}

export function HeldBillsModal({
  open,
  heldBills,
  currencySymbol,
  taxPercent,
  onClose,
  onRecall,
  onDelete,
}: HeldBillsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md">
      <div className="flex max-h-[85vh] w-full max-w-xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Held Bills ({heldBills.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Recall a paused cart to resume checkout
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {heldBills.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center dark:border-slate-700">
              <Clock className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600" />
              <p className="mt-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
                No held bills right now
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Use &ldquo;Hold Bill&rdquo; on any active cart to park it here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {heldBills.map((bill) => {
                const totals = calculateCartTotals(
                  bill.items,
                  bill.billDiscountType,
                  bill.billDiscountValue,
                  taxPercent
                );
                return (
                  <div
                    key={bill.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/60 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                          {bill.note || 'Parked Bill'}
                        </span>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                          {bill.customerName}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {bill.items.length} line item(s) • Held by {bill.cashierName} •{' '}
                        {formatDateTime(bill.createdAt)}
                      </p>
                      <p className="text-sm font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(totals.grandTotal, currencySymbol)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onDelete(bill.id)}
                        className="rounded-xl border border-rose-200 p-2 text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/50 dark:text-rose-400 dark:hover:bg-rose-950/30"
                        title="Discard held bill"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRecall(bill)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700"
                      >
                        <Play className="h-3.5 w-3.5" />
                        <span>Recall Bill</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
