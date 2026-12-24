'use client';

import React, { useMemo, useState } from 'react';
import {
  Calendar,
  FileBarChart2,
  Printer,
  Receipt,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { ReceiptModal } from '@/components/pos/ReceiptModal';
import {
  computeZReport,
  ZReportPrintable,
} from '@/components/ZReportPrintable';
import { usePos } from '@/lib/PosContext';
import { PaymentMethod, Sale } from '@/lib/types';
import { formatCurrency, formatDateTime, toLocalDateKey } from '@/lib/utils';

export default function SalesPage() {
  const {
    user,
    todayKey,
    sales,
    products,
    settings,
    refundSale,
    triggerPrint,
    addToast,
  } = usePos();

  const [activeTab, setActiveTab] = useState<'history' | 'zreport'>('history');
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState<'all' | PaymentMethod>('all');
  const [cashierFilter, setCashierFilter] = useState('all');

  const [zDateOverride, setZDateOverride] = useState<string | null>(null);
  const zDate = zDateOverride ?? todayKey;
  const [receiptSale, setReceiptSale] = useState<Sale | null>(null);
  const [refundTarget, setRefundTarget] = useState<Sale | null>(null);
  const [refundReason, setRefundReason] = useState('Customer returned goods');

  const sym = settings.currencySymbol || 'Rs.';
  const canManageSales = user?.role === 'admin' || user?.role === 'manager';

  const cashierOptions = useMemo(() => {
    const names = Array.from(new Set(sales.map((s) => s.cashierName)));
    return names.sort();
  }, [sales]);

  const filteredSales = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sales
      .filter((s) => {
        if (dateFilter && toLocalDateKey(s.createdAt) !== dateFilter) return false;
        if (methodFilter !== 'all' && s.payment.method !== methodFilter)
          return false;
        if (cashierFilter !== 'all' && s.cashierName !== cashierFilter)
          return false;
        if (!q) return true;
        return (
          s.invoiceNumber.toLowerCase().includes(q) ||
          s.customerName.toLowerCase().includes(q) ||
          s.cashierName.toLowerCase().includes(q)
        );
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [sales, search, dateFilter, methodFilter, cashierFilter]);

  const zSummary = useMemo(
    () => computeZReport(sales, products, zDate || todayKey),
    [sales, products, zDate, todayKey]
  );

  const handleConfirmRefund = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundTarget) return;
    const refunded = refundSale(refundTarget.id, refundReason.trim());
    if (refunded) {
      addToast(
        'warning',
        'Sale refunded',
        `${refunded.invoiceNumber} refunded and stock restored.`
      );
    }
    setRefundTarget(null);
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {canManageSales ? 'Sales History & Z-Report' : 'Sales History'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {canManageSales
                ? 'Search invoices, reprint receipts, process returns, and generate day-end Z-reports'
                : 'View completed invoices and reprint 80mm customer receipts'}
            </p>
          </div>

          {canManageSales && (
            <div className="flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                  activeTab === 'history'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                <Receipt className="h-3.5 w-3.5" />
                <span>Invoices ({sales.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('zreport')}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                  activeTab === 'zreport'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                <FileBarChart2 className="h-3.5 w-3.5" />
                <span>Day-End Z-Report</span>
              </button>
            </div>
          )}
        </div>

        {activeTab === 'history' ? (
          <>
            {/* Search & Filters */}
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
              <div className="relative flex-1 min-w-[210px]">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search invoice no, customer, or cashier..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-slate-400" />
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
                />
                {dateFilter && (
                  <button
                    type="button"
                    onClick={() => setDateFilter('')}
                    className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Clear
                  </button>
                )}
              </div>

              <select
                value={methodFilter}
                onChange={(e) =>
                  setMethodFilter(e.target.value as 'all' | PaymentMethod)
                }
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="all">All Payments</option>
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="split">Split</option>
              </select>

              <select
                value={cashierFilter}
                onChange={(e) => setCashierFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="all">All Cashiers</option>
                {cashierOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Invoices Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                      <th className="px-4 py-3.5">Invoice</th>
                      <th className="px-4 py-3.5">Date &amp; Time</th>
                      <th className="px-4 py-3.5">Customer</th>
                      <th className="px-4 py-3.5">Cashier</th>
                      <th className="px-4 py-3.5">Payment</th>
                      <th className="px-4 py-3.5 text-right">Total</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredSales.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-sm text-slate-400">
                          No sales invoices match your filter criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredSales.map((sale) => (
                        <tr
                          key={sale.id}
                          className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                        >
                          <td className="px-4 py-3.5 font-mono text-xs font-bold text-slate-900 dark:text-white">
                            {sale.invoiceNumber}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                            {formatDateTime(sale.createdAt)}
                          </td>
                          <td className="px-4 py-3.5 text-xs font-semibold">
                            {sale.customerName}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                            {sale.cashierName}
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              {sale.payment.method}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right font-extrabold tabular-nums">
                            {formatCurrency(sale.grandTotal, sym)}
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                                sale.status === 'completed'
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                              }`}
                            >
                              {sale.status}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setReceiptSale(sale)}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                              >
                                <Printer className="h-3.5 w-3.5" />
                                <span>Receipt</span>
                              </button>
                              {canManageSales && sale.status === 'completed' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRefundTarget(sale);
                                    setRefundReason('Customer returned goods');
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-500/20 dark:text-rose-300"
                                >
                                  <RotateCcw className="h-3.5 w-3.5" />
                                  <span>Refund</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          /* DAY-END Z-REPORT TAB */
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
              <div className="flex items-center gap-3">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Select Report Date
                </label>
                <input
                  type="date"
                  value={zDate}
                  onChange={(e) => setZDateOverride(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  triggerPrint({ type: 'zreport', dateKey: zDate || todayKey })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
              >
                <Printer className="h-4 w-4" />
                <span>Print Z-Report</span>
              </button>
            </div>

            <ZReportPrintable summary={zSummary} settings={settings} />
          </div>
        )}
      </div>

      {/* Reprint Receipt Modal */}
      <ReceiptModal
        sale={receiptSale}
        onClose={() => setReceiptSale(null)}
        newSaleLabel="Close"
      />

      {/* Refund Confirmation Modal */}
      {refundTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md">
          <form
            onSubmit={handleConfirmRefund}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Confirm Refund — {refundTarget.invoiceNumber}
              </h3>
              <button
                type="button"
                onClick={() => setRefundTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 rounded-xl bg-rose-500/10 p-3 text-xs leading-relaxed text-rose-700 dark:text-rose-300">
              This will mark invoice{' '}
              <span className="font-mono font-bold">{refundTarget.invoiceNumber}</span> (
              {formatCurrency(refundTarget.grandTotal, sym)}) as Refunded, restore all
              item quantities back to inventory, and log the event in Audit Logs.
            </p>

            <div className="mt-4">
              <label className="block text-xs font-semibold uppercase text-slate-500">
                Refund Reason *
              </label>
              <input
                type="text"
                required
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-rose-500 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setRefundTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-700"
              >
                Process Refund
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
