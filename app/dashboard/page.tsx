'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Clock,
  DollarSign,
  PackagePlus,
  Receipt,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '@/components/AppShell';
import { ReceiptModal } from '@/components/pos/ReceiptModal';
import { usePos } from '@/lib/PosContext';
import { Sale } from '@/lib/types';
import {
  daysUntilDate,
  formatCurrency,
  formatDateTime,
  roundCurrency,
  toLocalDateKey,
} from '@/lib/utils';

export default function DashboardPage() {
  const { mounted, todayKey, sales, products, settings, theme } = usePos();
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);

  const sym = settings.currencySymbol || 'Rs.';
  const isDark = theme === 'dark';

  const metrics = useMemo(() => {
    if (!mounted || !todayKey) {
      return {
        todaySalesTotal: 0,
        todayBillsCount: 0,
        todayProfit: 0,
        profitMarginPct: 0,
        lowStockCount: 0,
        expiringCount: 0,
        totalAlerts: 0,
        trendData: [] as Array<{ day: string; sales: number; profit: number }>,
        categoryData: [] as Array<{ category: string; revenue: number }>,
        topProducts: [] as Array<{ name: string; qty: number; revenue: number }>,
        recentSales: [] as Sale[],
      };
    }

    const completedSales = sales.filter((s) => s.status === 'completed');
    const todayCompleted = completedSales.filter(
      (s) => toLocalDateKey(s.createdAt) === todayKey
    );

    const todaySalesTotal = roundCurrency(
      todayCompleted.reduce((acc, s) => acc + s.grandTotal, 0)
    );
    const todayBillsCount = todayCompleted.length;
    const todayProfit = roundCurrency(
      todayCompleted.reduce((acc, s) => acc + s.estimatedProfit, 0)
    );
    const profitMarginPct =
      todaySalesTotal > 0
        ? roundCurrency((todayProfit / todaySalesTotal) * 100)
        : 0;

    // Low stock & expiry alerts
    const now = new Date();
    let lowStockCount = 0;
    let expiringCount = 0;
    const alertProductIds = new Set<string>();

    for (const p of products) {
      if (p.stock <= p.lowStockThreshold) {
        lowStockCount += 1;
        alertProductIds.add(p.id);
      }
      const days = daysUntilDate(p.expiryDate, now);
      if (days !== null && days <= 30) {
        expiringCount += 1;
        alertProductIds.add(p.id);
      }
    }

    // 7-day trend
    const trendData: Array<{ day: string; sales: number; profit: number }> = [];
    for (let offset = -6; offset <= 0; offset++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
      const key = toLocalDateKey(d);
      const label = d.toLocaleDateString('en-LK', {
        month: 'short',
        day: 'numeric',
      });
      const daySales = completedSales.filter(
        (s) => toLocalDateKey(s.createdAt) === key
      );
      trendData.push({
        day: label,
        sales: roundCurrency(daySales.reduce((a, s) => a + s.grandTotal, 0)),
        profit: roundCurrency(daySales.reduce((a, s) => a + s.estimatedProfit, 0)),
      });
    }

    // Top Selling Categories & Products across all completed sales
    const productCatMap = new Map(products.map((p) => [p.id, p.category]));
    const catRevenueMap = new Map<string, number>();
    const prodStatsMap = new Map<string, { name: string; qty: number; revenue: number }>();

    for (const s of completedSales) {
      for (const item of s.items) {
        const cat = productCatMap.get(item.productId) || 'Other';
        catRevenueMap.set(
          cat,
          roundCurrency((catRevenueMap.get(cat) || 0) + item.lineTotal)
        );
        const existing = prodStatsMap.get(item.productId) || {
          name: item.name,
          qty: 0,
          revenue: 0,
        };
        prodStatsMap.set(item.productId, {
          name: item.name,
          qty: roundCurrency(existing.qty + item.quantity),
          revenue: roundCurrency(existing.revenue + item.lineTotal),
        });
      }
    }

    const categoryData = Array.from(catRevenueMap.entries())
      .map(([category, revenue]) => ({ category, revenue }))
      .sort((a, b) => b.revenue - a.revenue);

    const topProducts = Array.from(prodStatsMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const recentSales = [...sales]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 6);

    return {
      todaySalesTotal,
      todayBillsCount,
      todayProfit,
      profitMarginPct,
      lowStockCount,
      expiringCount,
      totalAlerts: alertProductIds.size,
      trendData,
      categoryData,
      topProducts,
      recentSales,
    };
  }, [mounted, todayKey, sales, products]);

  const gridStroke = isDark ? '#334155' : '#e2e8f0';
  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    borderColor: isDark ? '#334155' : '#e2e8f0',
    borderRadius: '12px',
    color: isDark ? '#f8fafc' : '#0f172a',
    fontSize: '12px',
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
        {/* Quick Header & Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Store Performance Overview
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live sales velocity, profit margins, and inventory health for{' '}
              <span className="font-semibold">{settings.shopName}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/inventory"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-[#1E293B] dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <PackagePlus className="h-4 w-4 text-emerald-600" />
              <span>Manage Stock</span>
            </Link>
            <Link
              href="/pos"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>Open POS Terminal</span>
            </Link>
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Today&apos;s Sales
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <DollarSign className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {formatCurrency(metrics.todaySalesTotal, sym)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Net completed revenue today
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Today&apos;s Bills
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-500/12 text-slate-700 dark:text-slate-300">
                <Receipt className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {metrics.todayBillsCount}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Avg basket:{' '}
              <span className="font-semibold tabular-nums">
                {formatCurrency(
                  metrics.todayBillsCount > 0
                    ? metrics.todaySalesTotal / metrics.todayBillsCount
                    : 0,
                  sym
                )}
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Estimated Profit
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
              {formatCurrency(metrics.todayProfit, sym)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Margin today:{' '}
              <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {metrics.profitMarginPct}%
              </span>
            </p>
          </div>

          <Link
            href="/inventory"
            className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:border-amber-400 dark:border-slate-800 dark:bg-[#1E293B] dark:hover:border-amber-500/60"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Stock / Expiry Alerts
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold tabular-nums text-rose-600 dark:text-rose-400">
              {metrics.totalAlerts}
            </p>
            <p className="mt-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>
                {metrics.lowStockCount} low stock • {metrics.expiringCount} expiring
              </span>
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </p>
          </Link>
        </div>

        {/* Charts Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* 7-Day Sales & Profit Trend */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#1E293B] lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  7-Day Sales &amp; Profit Trend
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Daily revenue vs estimated gross profit
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  Sales
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                  Profit
                </span>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metrics.trendData}>
                  <defs>
                    <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="profitFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#D97706" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#D97706" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="day" stroke={tickColor} fontSize={11} tickLine={false} />
                  <YAxis
                    stroke={tickColor}
                    fontSize={11}
                    tickLine={false}
                    tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(val) => formatCurrency(Number(val || 0), sym)}
                  />
                  <Area
                    type="monotone"
                    dataKey="sales"
                    name="Sales"
                    stroke="#059669"
                    strokeWidth={2.5}
                    fill="url(#salesFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="profit"
                    name="Est. Profit"
                    stroke="#D97706"
                    strokeWidth={2}
                    fill="url(#profitFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Top Selling Categories */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#1E293B] lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Top Selling Categories
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Revenue contribution across store aisles
                </p>
              </div>
              <BarChart3 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.categoryData} layout="vertical" margin={{ left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                  <XAxis
                    type="number"
                    stroke={tickColor}
                    fontSize={11}
                    tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`}
                  />
                  <YAxis
                    dataKey="category"
                    type="category"
                    width={92}
                    stroke={tickColor}
                    fontSize={11}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(val) => formatCurrency(Number(val || 0), sym)}
                  />
                  <Bar dataKey="revenue" name="Revenue" fill="#10B981" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Bottom Grid: Top Products & Recent Transactions */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Top Products */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#1E293B] lg:col-span-5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Top Selling Products
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Best performers by revenue
            </p>

            <div className="mt-4 space-y-3">
              {metrics.topProducts.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-400">
                  No sales data available yet.
                </p>
              ) : (
                metrics.topProducts.map((prod, idx) => (
                  <div
                    key={prod.name}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/50"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                          {prod.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {prod.qty} units sold
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(prod.revenue, sym)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#1E293B] lg:col-span-7">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Recent Transactions
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Click any invoice to preview or reprint its 80mm receipt
                </p>
              </div>
              <Link
                href="/sales"
                className="text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
              >
                View All →
              </Link>
            </div>

            <div className="mt-4 space-y-2.5">
              {metrics.recentSales.map((sale) => (
                <button
                  key={sale.id}
                  type="button"
                  onClick={() => setSelectedSale(sale)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3 text-left transition hover:border-emerald-400/60 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                        {sale.invoiceNumber}
                      </span>
                      <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {sale.payment.method}
                      </span>
                      {sale.status === 'refunded' && (
                        <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700 dark:text-rose-300">
                          Refunded
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <Clock className="h-3 w-3" />
                      <span>
                        {sale.customerName} • {formatDateTime(sale.createdAt)}
                      </span>
                    </p>
                  </div>

                  <div className="text-right tabular-nums shrink-0">
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {formatCurrency(sale.grandTotal, sym)}
                    </p>
                    <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      +{formatCurrency(sale.estimatedProfit, sym)} profit
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ReceiptModal
        sale={selectedSale}
        onClose={() => setSelectedSale(null)}
        newSaleLabel="Close"
      />
    </AppShell>
  );
}
