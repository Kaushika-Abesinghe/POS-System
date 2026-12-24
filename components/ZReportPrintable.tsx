'use client';

import React from 'react';
import { Product, Sale, StoreSettings } from '@/lib/types';
import { formatCurrency, roundCurrency, toLocalDateKey } from '@/lib/utils';

export interface ZReportSummary {
  dateKey: string;
  completedCount: number;
  refundedCount: number;
  grossSales: number;
  totalDiscounts: number;
  totalTax: number;
  refundedTotal: number;
  netSales: number;
  cashCollected: number;
  cardCollected: number;
  totalCost: number;
  grossProfit: number;
  categoryBreakdown: Array<{ category: string; revenue: number; itemsSold: number }>;
}

export function computeZReport(
  sales: Sale[],
  products: Product[],
  dateKey: string
): ZReportSummary {
  const daySales = sales.filter((s) => toLocalDateKey(s.createdAt) === dateKey);
  const completed = daySales.filter((s) => s.status === 'completed');
  const refunded = daySales.filter((s) => s.status === 'refunded');

  const productCategoryMap = new Map(products.map((p) => [p.id, p.category]));
  const catTotals = new Map<string, { revenue: number; itemsSold: number }>();

  let grossSales = 0;
  let totalDiscounts = 0;
  let totalTax = 0;
  let netSales = 0;
  let cashCollected = 0;
  let cardCollected = 0;
  let totalCost = 0;

  for (const s of completed) {
    grossSales = roundCurrency(grossSales + s.subtotal);
    totalDiscounts = roundCurrency(totalDiscounts + s.totalDiscount);
    totalTax = roundCurrency(totalTax + s.taxAmount);
    netSales = roundCurrency(netSales + s.grandTotal);
    totalCost = roundCurrency(totalCost + s.totalCost);

    const netCashForBill = roundCurrency(
      Math.max(0, s.payment.cashAmount - s.payment.changeGiven)
    );
    cashCollected = roundCurrency(cashCollected + netCashForBill);
    cardCollected = roundCurrency(cardCollected + s.payment.cardAmount);

    for (const item of s.items) {
      const cat = productCategoryMap.get(item.productId) || 'Other';
      const cur = catTotals.get(cat) || { revenue: 0, itemsSold: 0 };
      catTotals.set(cat, {
        revenue: roundCurrency(cur.revenue + item.lineTotal),
        itemsSold: roundCurrency(cur.itemsSold + item.quantity),
      });
    }
  }

  const refundedTotal = roundCurrency(
    refunded.reduce((acc, s) => acc + s.grandTotal, 0)
  );
  const grossProfit = roundCurrency(netSales - totalTax - totalCost);

  const categoryBreakdown = Array.from(catTotals.entries())
    .map(([category, data]) => ({ category, ...data }))
    .sort((a, b) => b.revenue - a.revenue);

  return {
    dateKey,
    completedCount: completed.length,
    refundedCount: refunded.length,
    grossSales,
    totalDiscounts,
    totalTax,
    refundedTotal,
    netSales,
    cashCollected,
    cardCollected,
    totalCost,
    grossProfit,
    categoryBreakdown,
  };
}

export function ZReportPrintable({
  summary,
  settings,
}: {
  summary: ZReportSummary;
  settings: StoreSettings;
}) {
  const sym = settings.currencySymbol || 'Rs.';

  return (
    <div className="zreport-paper rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-700">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            End-of-Day Z-Report
          </p>
          <h2 className="mt-1 text-xl font-extrabold">{settings.shopName}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {settings.address} • {settings.phone}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Report Date
          </p>
          <p className="font-mono text-base font-bold">{summary.dateKey}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/60">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Net Sales ({summary.completedCount} bills)
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatCurrency(summary.netSales, sym)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/60">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Cash Drawer Total
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums">
            {formatCurrency(summary.cashCollected, sym)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/60">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Card Settlements
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums">
            {formatCurrency(summary.cardCollected, sym)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/60">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Estimated Gross Profit
          </p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatCurrency(summary.grossProfit, sym)}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="space-y-2.5 rounded-xl border border-slate-200 p-4 text-sm tabular-nums dark:border-slate-700">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Financial Reconciliation
          </h3>
          <div className="flex justify-between">
            <span>Gross Item Subtotal</span>
            <span className="font-semibold">{formatCurrency(summary.grossSales, sym)}</span>
          </div>
          <div className="flex justify-between text-amber-600 dark:text-amber-400">
            <span>Total Discounts Granted</span>
            <span className="font-semibold">-{formatCurrency(summary.totalDiscounts, sym)}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax Collected</span>
            <span className="font-semibold">{formatCurrency(summary.totalTax, sym)}</span>
          </div>
          <div className="flex justify-between text-rose-600 dark:text-rose-400">
            <span>Refunded Sales ({summary.refundedCount})</span>
            <span className="font-semibold">{formatCurrency(summary.refundedTotal, sym)}</span>
          </div>
          <div className="border-t border-slate-200 pt-2 dark:border-slate-700 flex justify-between font-bold">
            <span>Cost of Goods Sold (COGS)</span>
            <span>{formatCurrency(summary.totalCost, sym)}</span>
          </div>
          <div className="flex justify-between text-base font-extrabold text-emerald-600 dark:text-emerald-400">
            <span>Net Revenue</span>
            <span>{formatCurrency(summary.netSales, sym)}</span>
          </div>
        </div>

        <div className="space-y-2.5 rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-700">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Sales by Category
          </h3>
          {summary.categoryBreakdown.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">
              No completed sales recorded on {summary.dateKey}.
            </p>
          ) : (
            <div className="space-y-2 tabular-nums">
              {summary.categoryBreakdown.map((cat) => (
                <div
                  key={cat.category}
                  className="flex items-center justify-between border-b border-slate-100 pb-1.5 last:border-0 dark:border-slate-800"
                >
                  <span className="font-medium">{cat.category}</span>
                  <span className="font-bold">{formatCurrency(cat.revenue, sym)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
