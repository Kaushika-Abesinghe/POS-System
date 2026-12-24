'use client';

import React, { useEffect } from 'react';
import { CheckCircle2, Printer, RotateCcw, X } from 'lucide-react';
import { usePos } from '@/lib/PosContext';
import { Sale } from '@/lib/types';
import { ThermalReceipt } from '../ThermalReceipt';

interface ReceiptModalProps {
  sale: Sale | null;
  onClose: () => void;
  newSaleLabel?: string;
}

export function ReceiptModal({
  sale,
  onClose,
  newSaleLabel = 'New Sale (Enter)',
}: ReceiptModalProps) {
  const { settings, customers, setPrintPayload, triggerPrint } = usePos();

  useEffect(() => {
    if (sale) {
      setPrintPayload({ type: 'receipt', sale });
    }
    return () => {
      setPrintPayload(null);
    };
  }, [sale, setPrintPayload]);

  useEffect(() => {
    if (!sale) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [sale, onClose]);

  if (!sale) return null;

  const customer = sale.customerId
    ? customers.find((c) => c.id === sale.customerId)
    : undefined;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-md">
      <div className="flex max-h-[92vh] w-full max-w-md flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                80mm Thermal Receipt
              </h2>
              <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                {sale.invoiceNumber}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-100/80 p-5 dark:bg-slate-950/60">
          <ThermalReceipt
            sale={sale}
            settings={settings}
            customerCurrentPoints={customer?.loyaltyPoints}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-slate-100 p-4 dark:border-slate-800">
          <button
            type="button"
            onClick={() => triggerPrint({ type: 'receipt', sale })}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Printer className="h-4 w-4" />
            <span>Print / Save PDF</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{newSaleLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
