'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Edit3,
  ImagePlus,
  Package,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { ProductThumbnail } from '@/components/ProductThumbnail';
import { usePos } from '@/lib/PosContext';
import { compressImageFile } from '@/lib/productImages';
import { Product, ProductCategory, ProductUnit } from '@/lib/types';
import { daysUntilDate, formatCurrency, roundCurrency } from '@/lib/utils';

const CATEGORIES: ProductCategory[] = [
  'Groceries',
  'Dairy',
  'Beverages',
  'Snacks',
  'Household',
  'Fresh Produce',
];

const UNITS: ProductUnit[] = ['pcs', 'kg', 'g', 'L', 'pack'];

type StockStatusFilter =
  | 'All'
  | 'In Stock'
  | 'Low Stock'
  | 'Out of Stock'
  | 'Expiring Soon';

interface ProductFormState {
  id?: string;
  name: string;
  sku: string;
  category: ProductCategory;
  unit: ProductUnit;
  costPrice: string;
  sellingPrice: string;
  stock: string;
  lowStockThreshold: string;
  batchNo: string;
  expiryDate: string;
  imageUrl: string;
}

const EMPTY_FORM: ProductFormState = {
  name: '',
  sku: '',
  category: 'Groceries',
  unit: 'pcs',
  costPrice: '',
  sellingPrice: '',
  stock: '',
  lowStockThreshold: '10',
  batchNo: '',
  expiryDate: '',
  imageUrl: '',
};

export default function InventoryPage() {
  const { user, todayKey, products, settings, saveProduct, deleteProduct, adjustStock, addToast } =
    usePos();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ProductCategory>('All');
  const [statusFilter, setStatusFilter] = useState<StockStatusFilter>('All');

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const imageInputRef = useRef<HTMLInputElement>(null);

  const [adjustTarget, setAdjustTarget] = useState<Product | null>(null);
  const [adjustDelta, setAdjustDelta] = useState<string>('10');
  const [adjustReason, setAdjustReason] = useState<string>('New Supplier Shipment');

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const nowDate = useMemo(
    () => (todayKey ? new Date(`${todayKey}T00:00:00`) : null),
    [todayKey]
  );

  const sym = settings.currencySymbol || 'Rs.';
  const isAdmin = user?.role === 'admin';

  const summaryCounts = useMemo(() => {
    let low = 0;
    let out = 0;
    let expiring = 0;
    for (const p of products) {
      if (p.stock <= 0) out += 1;
      else if (p.stock <= p.lowStockThreshold) low += 1;
      if (nowDate) {
        const d = daysUntilDate(p.expiryDate, nowDate);
        if (d !== null && d <= 30) expiring += 1;
      }
    }
    return { total: products.length, low, out, expiring };
  }, [products, nowDate]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;

      const isOut = p.stock <= 0;
      const isLow = !isOut && p.stock <= p.lowStockThreshold;
      const expDays = nowDate ? daysUntilDate(p.expiryDate, nowDate) : null;
      const isExpiring = expDays !== null && expDays <= 30;

      if (statusFilter === 'In Stock' && (isOut || isLow)) return false;
      if (statusFilter === 'Low Stock' && !isLow) return false;
      if (statusFilter === 'Out of Stock' && !isOut) return false;
      if (statusFilter === 'Expiring Soon' && !isExpiring) return false;

      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.batchNo.toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter, statusFilter, nowDate]);

  const openAddModal = () => {
    setForm({
      ...EMPTY_FORM,
      sku: `LM-${Math.floor(1000 + products.length * 7 + 10)}`,
    });
    setFormError('');
    setProductModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setForm({
      id: p.id,
      name: p.name,
      sku: p.sku,
      category: p.category,
      unit: p.unit,
      costPrice: String(p.costPrice),
      sellingPrice: String(p.sellingPrice),
      stock: String(p.stock),
      lowStockThreshold: String(p.lowStockThreshold),
      batchNo: p.batchNo,
      expiryDate: p.expiryDate,
      imageUrl: p.imageUrl || '',
    });
    setFormError('');
    setProductModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 240);
      setForm((prev) => ({ ...prev, imageUrl: compressed }));
    } catch {
      addToast('error', 'Could not read image file');
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanSku = form.sku.trim();
    const cleanName = form.name.trim();
    if (!cleanName || !cleanSku) {
      setFormError('Product Name and SKU are required.');
      return;
    }

    const duplicateSku = products.find(
      (p) => p.sku.toLowerCase() === cleanSku.toLowerCase() && p.id !== form.id
    );
    if (duplicateSku) {
      setFormError(`SKU "${cleanSku}" already exists on ${duplicateSku.name}.`);
      return;
    }

    const costPrice = Math.max(0, Number(form.costPrice) || 0);
    const sellingPrice = Math.max(0, Number(form.sellingPrice) || 0);
    const stock = Math.max(0, Number(form.stock) || 0);
    const lowStockThreshold = Math.max(0, Number(form.lowStockThreshold) || 0);

    saveProduct({
      id: form.id,
      name: cleanName,
      sku: cleanSku,
      category: form.category,
      unit: form.unit,
      costPrice,
      sellingPrice,
      stock,
      lowStockThreshold,
      batchNo: form.batchNo.trim() || 'B-DEFAULT',
      expiryDate: form.expiryDate,
      imageUrl: form.imageUrl.trim() || undefined,
    });

    addToast(
      'success',
      form.id ? 'Product updated' : 'Product added',
      `${cleanName} (${cleanSku})`
    );
    setProductModalOpen(false);
  };

  const handleAdjustStockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTarget) return;
    const delta = Number(adjustDelta);
    if (Number.isNaN(delta) || delta === 0) {
      addToast('error', 'Enter a non-zero quantity adjustment');
      return;
    }
    const updated = adjustStock(adjustTarget.id, delta, adjustReason.trim());
    if (updated) {
      addToast(
        'success',
        'Stock adjusted',
        `${updated.name}: now ${updated.stock} ${updated.unit}`
      );
    }
    setAdjustTarget(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteProduct(deleteTarget.id);
    addToast('info', 'Product removed', `${deleteTarget.name} deleted.`);
    setDeleteTarget(null);
  };

  const previewCost = Number(form.costPrice) || 0;
  const previewSell = Number(form.sellingPrice) || 0;
  const previewProfit = roundCurrency(previewSell - previewCost);

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
        {/* Top Header + Summary Pills */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Inventory &amp; Stock Control
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Monitor live quantities, batch expiry dates, and cost margins
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            <span>Add Product</span>
          </button>
        </div>

        {/* Status Summary Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => setStatusFilter('All')}
            className={`rounded-2xl border p-4 text-left transition ${
              statusFilter === 'All'
                ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-500/10'
                : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#1E293B]'
            }`}
          >
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total SKUs
            </p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums">
              {summaryCounts.total}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('Low Stock')}
            className={`rounded-2xl border p-4 text-left transition ${
              statusFilter === 'Low Stock'
                ? 'border-amber-500 bg-amber-50/60 dark:bg-amber-500/10'
                : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#1E293B]'
            }`}
          >
            <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">
              Low Stock
            </p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-amber-600 dark:text-amber-400">
              {summaryCounts.low}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('Out of Stock')}
            className={`rounded-2xl border p-4 text-left transition ${
              statusFilter === 'Out of Stock'
                ? 'border-rose-500 bg-rose-50/60 dark:bg-rose-500/10'
                : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#1E293B]'
            }`}
          >
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              Out of Stock
            </p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-rose-600 dark:text-rose-400">
              {summaryCounts.out}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('Expiring Soon')}
            className={`rounded-2xl border p-4 text-left transition ${
              statusFilter === 'Expiring Soon'
                ? 'border-rose-500 bg-rose-50/60 dark:bg-rose-500/10'
                : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#1E293B]'
            }`}
          >
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              Expiring (&le; 30d)
            </p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-rose-600 dark:text-rose-400">
              {summaryCounts.expiring}
            </p>
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product name, SKU, or batch no..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as 'All' | ProductCategory)
            }
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StockStatusFilter)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
          >
            {(
              [
                'All',
                'In Stock',
                'Low Stock',
                'Out of Stock',
                'Expiring Soon',
              ] as const
            ).map((st) => (
              <option key={st} value={st}>
                Status: {st}
              </option>
            ))}
          </select>
        </div>

        {/* Data Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                  <th className="px-4 py-3.5">Product &amp; Batch</th>
                  <th className="px-4 py-3.5">SKU</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5 text-right">Cost</th>
                  <th className="px-4 py-3.5 text-right">Selling</th>
                  <th className="px-4 py-3.5">Stock Level</th>
                  <th className="px-4 py-3.5">Expiry</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-sm text-slate-400">
                      <Package className="mx-auto mb-2 h-8 w-8 opacity-40" />
                      No products match the active filters.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((p) => {
                    const out = p.stock <= 0;
                    const low = !out && p.stock <= p.lowStockThreshold;
                    const expDays = nowDate ? daysUntilDate(p.expiryDate, nowDate) : null;
                    const expired = expDays !== null && expDays < 0;
                    const expSoon = expDays !== null && expDays >= 0 && expDays <= 30;
                    const marginPct =
                      p.sellingPrice > 0
                        ? roundCurrency(((p.sellingPrice - p.costPrice) / p.sellingPrice) * 100)
                        : 0;

                    return (
                      <tr
                        key={p.id}
                        className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <ProductThumbnail
                              name={p.name}
                              sku={p.sku}
                              category={p.category}
                              imageUrl={p.imageUrl}
                              className="h-10 w-10 rounded-xl"
                            />
                            <div>
                              <p className="font-bold text-slate-900 dark:text-white">
                                {p.name}
                              </p>
                              <p className="text-[11px] text-slate-400 font-mono">
                                Batch: {p.batchNo || '-'} • Unit: {p.unit}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
                          {p.sku}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {p.category}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right font-medium tabular-nums text-slate-600 dark:text-slate-300">
                          {formatCurrency(p.costPrice, sym)}
                        </td>
                        <td className="px-4 py-3.5 text-right tabular-nums">
                          <p className="font-bold text-slate-900 dark:text-white">
                            {formatCurrency(p.sellingPrice, sym)}
                          </p>
                          <p className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                            {marginPct}% margin
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
                              out
                                ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                : low
                                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            }`}
                          >
                            {out
                              ? 'Out of Stock (0)'
                              : `${p.stock} ${p.unit}`}
                            {low && ' • Low'}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          {p.expiryDate ? (
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[11px] font-bold ${
                                expired || expSoon
                                  ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {(expired || expSoon) && (
                                <AlertTriangle className="h-3 w-3" />
                              )}
                              {p.expiryDate}
                              {expired
                                ? ' (Expired)'
                                : expSoon
                                ? ` (${expDays}d)`
                                : ''}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setAdjustTarget(p);
                                setAdjustDelta('10');
                                setAdjustReason('New Supplier Shipment');
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                              title="Quick Stock Adjust"
                            >
                              <ArrowUpDown className="h-3.5 w-3.5" />
                              <span>Stock</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(p)}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                              title="Edit Product"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(p)}
                                className="rounded-lg border border-rose-200 p-1.5 text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/50 dark:text-rose-400 dark:hover:bg-rose-950/30"
                                title="Delete Product (Admin Only)"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {form.id ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-4 space-y-4">
              {/* Product Image Picker & Preview */}
              <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-700 dark:bg-slate-800/50 sm:flex-row sm:items-center">
                <ProductThumbnail
                  name={form.name || 'Product'}
                  sku={form.sku || 'NEW'}
                  category={form.category}
                  imageUrl={form.imageUrl}
                  className="h-16 w-16 rounded-2xl"
                />
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={imageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      <span>Upload Photo</span>
                    </button>
                    {form.imageUrl && (
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, imageUrl: '' })}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Default Icon</span>
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={form.imageUrl}
                    onChange={(e) =>
                      setForm({ ...form, imageUrl: e.target.value })
                    }
                    placeholder="Or paste an image URL (optional — auto-compressed on upload)"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Anchor Full Cream Milk Powder 400g"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    SKU / Barcode *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as ProductCategory })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Unit
                  </label>
                  <select
                    value={form.unit}
                    onChange={(e) =>
                      setForm({ ...form, unit: e.target.value as ProductUnit })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Batch No
                  </label>
                  <input
                    type="text"
                    value={form.batchNo}
                    onChange={(e) => setForm({ ...form, batchNo: e.target.value })}
                    placeholder="e.g. B-2612"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Cost Price ({sym}) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    required
                    value={form.costPrice}
                    onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm tabular-nums outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Selling Price ({sym}) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    required
                    value={form.sellingPrice}
                    onChange={(e) =>
                      setForm({ ...form, sellingPrice: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm tabular-nums outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Stock Qty *
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    required
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm tabular-nums outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Low Stock Threshold
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    required
                    value={form.lowStockThreshold}
                    onChange={(e) =>
                      setForm({ ...form, lowStockThreshold: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm tabular-nums outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={form.expiryDate}
                    onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 px-4 py-2.5 text-xs tabular-nums dark:bg-slate-800">
                Unit Margin Preview:{' '}
                <span
                  className={`font-bold ${
                    previewProfit >= 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600'
                  }`}
                >
                  {formatCurrency(previewProfit, sym)}
                </span>
              </div>

              {formError && (
                <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  {form.id ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Stock Adjust Modal */}
      {adjustTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md">
          <form
            onSubmit={handleAdjustStockSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Quick Stock Adjustment
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {adjustTarget.name} (Current: {adjustTarget.stock}{' '}
                  {adjustTarget.unit})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAdjustTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {[5, 10, 25, 50, -1, -5].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAdjustDelta(String(preset))}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold tabular-nums ${
                    preset > 0
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {preset > 0 ? `+${preset}` : preset} {adjustTarget.unit}
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Adjustment Quantity (+ to add, - to deduct)
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={adjustDelta}
                  onChange={(e) => setAdjustDelta(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base font-bold tabular-nums outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Audit Reason
                </label>
                <input
                  type="text"
                  required
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="e.g. Morning delivery, Spoilage, Count audit"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setAdjustTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Apply &amp; Log
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Product Confirm Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Delete Product?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Are you sure you want to delete{' '}
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {deleteTarget.name}
              </span>{' '}
              ({deleteTarget.sku})? This action will be recorded in Audit Logs.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-700"
              >
                Delete Product
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
