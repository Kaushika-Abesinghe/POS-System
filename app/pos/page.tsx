'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArchiveRestore,
  Award,
  Barcode,
  Minus,
  PauseCircle,
  Percent,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PinOverrideModal } from '@/components/PinOverrideModal';
import { ProductThumbnail } from '@/components/ProductThumbnail';
import { CheckoutModal } from '@/components/pos/CheckoutModal';
import { HeldBillsModal } from '@/components/pos/HeldBillsModal';
import { ReceiptModal } from '@/components/pos/ReceiptModal';
import { usePos } from '@/lib/PosContext';
import {
  CartItem,
  DiscountType,
  HeldBill,
  PaymentBreakdown,
  Product,
  ProductCategory,
  Sale,
} from '@/lib/types';
import {
  calculateCartTotals,
  daysUntilDate,
  formatCurrency,
  isDecimalUnit,
  roundCurrency,
} from '@/lib/utils';

const CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Groceries',
  'Dairy',
  'Beverages',
  'Snacks',
  'Household',
  'Fresh Produce',
];

type PendingPinRequest = {
  actionLabel: string;
  description: string;
  onApproved: (authorizer: string) => void;
};

function CartQtyInput({
  value,
  decimalAllowed,
  onCommit,
}: {
  value: number;
  decimalAllowed: boolean;
  onCommit: (nextQty: number) => void;
}) {
  const [draft, setDraft] = useState(String(value));
  const [focused, setFocused] = useState(false);

  const commit = () => {
    const parsed = parseFloat(draft);
    if (Number.isNaN(parsed) || parsed <= 0) {
      setDraft(String(value));
      return;
    }
    onCommit(parsed);
  };

  return (
    <input
      type="number"
      step={decimalAllowed ? 'any' : '1'}
      min="0"
      value={focused ? draft : String(value)}
      onFocus={(e) => {
        setFocused(true);
        setDraft(String(value));
        e.currentTarget.select();
      }}
      onChange={(e) => {
        const next = e.target.value;
        setDraft(next);
        const parsed = parseFloat(next);
        if (!Number.isNaN(parsed) && parsed > 0 && !next.endsWith('.')) {
          onCommit(parsed);
        }
      }}
      onBlur={() => {
        setFocused(false);
        commit();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.currentTarget.blur();
        }
      }}
      className="w-14 bg-transparent text-center text-xs font-bold tabular-nums outline-none"
    />
  );
}

export default function PosPage() {
  const {
    mounted,
    todayKey,
    user,
    products,
    customers,
    heldBills,
    settings,
    addToast,
    completeSale,
    holdBill,
    deleteHeldBill,
    logAudit,
  } = usePos();

  const searchInputRef = useRef<HTMLInputElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerDropdownOpen, setCustomerDropdownOpen] = useState(false);

  const [billDiscountType, setBillDiscountType] = useState<DiscountType>('percent');
  const [billDiscountValue, setBillDiscountValue] = useState<number>(0);

  const [mobileView, setMobileView] = useState<'catalog' | 'cart'>('catalog');
  const [holdModalOpen, setHoldModalOpen] = useState(false);
  const [holdNote, setHoldNote] = useState('');
  const [heldModalOpen, setHeldModalOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);
  const [pinRequest, setPinRequest] = useState<PendingPinRequest | null>(null);
  const [lastOverrideAuthorizer, setLastOverrideAuthorizer] = useState<string | undefined>(
    undefined
  );

  // Reference date derived from mounted todayKey for expiry badge calculation
  const nowDate = useMemo(
    () => (todayKey ? new Date(`${todayKey}T00:00:00`) : null),
    [todayKey]
  );

  const sym = settings.currencySymbol || 'Rs.';
  const isCashier = user?.role === 'cashier';

  const totals = useMemo(
    () =>
      calculateCartTotals(cart, billDiscountType, billDiscountValue, settings.taxPercent),
    [cart, billDiscountType, billDiscountValue, settings.taxPercent]
  );

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) || null,
    [customers, selectedCustomerId]
  );

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [customers, customerSearch]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, selectedCategory]);

  const cartQtyByProduct = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of cart) {
      map.set(item.productId, roundCurrency((map.get(item.productId) || 0) + item.quantity));
    }
    return map;
  }, [cart]);

  // Keyboard shortcuts: F2 Focus Search, F9 Open Checkout, Esc close dropdowns/modals
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault();
        setMobileView('catalog');
        window.setTimeout(() => searchInputRef.current?.focus(), 20);
      } else if (e.key === 'F9') {
        if (
          cart.length > 0 &&
          !checkoutOpen &&
          !completedSale &&
          !pinRequest &&
          !holdModalOpen &&
          !heldModalOpen
        ) {
          e.preventDefault();
          setCheckoutOpen(true);
        }
      } else if (e.key === 'Escape') {
        setCustomerDropdownOpen(false);
        setHoldModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [cart.length, checkoutOpen, completedSale, pinRequest, holdModalOpen, heldModalOpen]);

  const addProductToCart = (product: Product, qtyToAdd?: number) => {
    if (product.stock <= 0) {
      addToast('error', 'Out of stock', `${product.name} has 0 stock remaining.`);
      return;
    }

    const defaultIncrement = qtyToAdd ?? (product.unit === 'g' ? 100 : 1);
    const actualIncrement = Math.min(defaultIncrement, product.stock);

    const existing = cart.find((i) => i.productId === product.id);
    if (existing) {
      const nextQty = Math.round((existing.quantity + actualIncrement + Number.EPSILON) * 1000) / 1000;
      if (nextQty > product.stock) {
        addToast(
          'warning',
          'Stock limit reached',
          `Only ${product.stock} ${product.unit} available for ${product.name}.`
        );
        return;
      }
      setCart((prev) =>
        prev.map((i) =>
          i.productId === product.id
            ? { ...i, quantity: nextQty, maxStock: product.stock }
            : i
        )
      );
    } else {
      setCart((prev) => [
        ...prev,
        {
          productId: product.id,
          sku: product.sku,
          name: product.name,
          unit: product.unit,
          costPrice: product.costPrice,
          unitPrice: product.sellingPrice,
          quantity: actualIncrement,
          maxStock: product.stock,
          discountPercent: 0,
        },
      ]);
    }

    addToast('success', 'Added to bill', `${product.name}`);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    const raw = searchQuery.trim();
    if (!raw) return;

    const exactSku = products.find(
      (p) => p.sku.toLowerCase() === raw.toLowerCase()
    );
    if (exactSku) {
      e.preventDefault();
      addProductToCart(exactSku);
      setSearchQuery('');
    }
  };

  const requestRemoveItem = (item: CartItem) => {
    const performRemove = (authorizer?: string) => {
      setCart((prev) => prev.filter((i) => i.productId !== item.productId));
      logAudit(
        'REMOVE_CART_ITEM',
        `Removed ${item.name} (${item.quantity} ${item.unit}) from active cart`,
        authorizer
      );
      addToast('info', 'Item removed', `${item.name} removed from bill.`);
    };

    if (isCashier) {
      setPinRequest({
        actionLabel: 'Remove Item from Bill',
        description: `Cashier requires Manager PIN to remove "${item.name}" after adding it to the bill.`,
        onApproved: (auth) => {
          setLastOverrideAuthorizer(auth);
          performRemove(auth);
        },
      });
      return;
    }

    performRemove();
  };

  const updateItemQuantity = (item: CartItem, nextQtyRaw: number) => {
    if (Number.isNaN(nextQtyRaw)) return;
    if (nextQtyRaw <= 0) {
      requestRemoveItem(item);
      return;
    }

    const liveProduct = products.find((p) => p.id === item.productId);
    const maxAllowed = liveProduct ? liveProduct.stock : item.maxStock;
    const clamped = Math.min(
      maxAllowed,
      Math.round((nextQtyRaw + Number.EPSILON) * 1000) / 1000
    );

    if (nextQtyRaw > maxAllowed) {
      addToast(
        'warning',
        'Stock limit reached',
        `Maximum available stock is ${maxAllowed} ${item.unit}.`
      );
    }

    setCart((prev) =>
      prev.map((i) =>
        i.productId === item.productId
          ? { ...i, quantity: clamped, maxStock: maxAllowed }
          : i
      )
    );
  };

  const updateLineDiscount = (item: CartItem, nextPctRaw: number) => {
    const pct = Math.min(100, Math.max(0, Number.isNaN(nextPctRaw) ? 0 : nextPctRaw));

    const applyPct = (authorizer?: string) => {
      setCart((prev) =>
        prev.map((i) =>
          i.productId === item.productId ? { ...i, discountPercent: pct } : i
        )
      );
      if (authorizer) {
        logAudit(
          'DISCOUNT_OVERRIDE',
          `Approved ${pct}% line discount on ${item.name}`,
          authorizer
        );
      }
    };

    if (isCashier && pct > 5 && pct > item.discountPercent) {
      setPinRequest({
        actionLabel: 'Line Discount > 5%',
        description: `Cashier discount limit is 5%. Authorize ${pct}% discount on "${item.name}"?`,
        onApproved: (auth) => {
          setLastOverrideAuthorizer(auth);
          applyPct(auth);
        },
      });
      return;
    }

    applyPct();
  };

  const handleBillDiscountChange = (type: DiscountType, rawVal: number) => {
    const cleanVal = Math.max(0, Number.isNaN(rawVal) ? 0 : rawVal);
    const effectivePct =
      type === 'percent'
        ? Math.min(100, cleanVal)
        : totals.afterItemDiscount > 0
        ? (cleanVal / totals.afterItemDiscount) * 100
        : 0;

    const applyBillDiscount = (authorizer?: string) => {
      setBillDiscountType(type);
      setBillDiscountValue(type === 'percent' ? Math.min(100, cleanVal) : cleanVal);
      if (authorizer) {
        logAudit(
          'DISCOUNT_OVERRIDE',
          `Approved bill discount of ${type === 'percent' ? `${cleanVal}%` : `${sym} ${cleanVal}`} (${effectivePct.toFixed(1)}%)`,
          authorizer
        );
      }
    };

    if (isCashier && effectivePct > 5) {
      setPinRequest({
        actionLabel: 'Bill Discount > 5%',
        description: `Cashier discount limit is 5%. Authorize bill discount of ${
          type === 'percent' ? `${cleanVal}%` : formatCurrency(cleanVal, sym)
        } (${effectivePct.toFixed(1)}% of subtotal)?`,
        onApproved: (auth) => {
          setLastOverrideAuthorizer(auth);
          applyBillDiscount(auth);
        },
      });
      return;
    }

    applyBillDiscount();
  };

  const resetCartState = () => {
    setCart([]);
    setSelectedCustomerId('');
    setBillDiscountType('percent');
    setBillDiscountValue(0);
    setLastOverrideAuthorizer(undefined);
  };

  const handleClearCart = () => {
    if (cart.length === 0) return;

    const performClear = (authorizer?: string) => {
      const count = cart.length;
      resetCartState();
      logAudit('CLEAR_CART', `Cleared active cart (${count} item line(s))`, authorizer);
      addToast('info', 'Cart cleared');
    };

    if (isCashier) {
      setPinRequest({
        actionLabel: 'Clear Active Cart',
        description: `Cashier requires Manager PIN to clear ${cart.length} item(s) from the active bill.`,
        onApproved: (auth) => performClear(auth),
      });
      return;
    }

    performClear();
  };

  const handleConfirmHoldBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 || !user) return;
    holdBill({
      note: holdNote.trim() || `Bill #${heldBills.length + 1}`,
      customerId: selectedCustomerId || null,
      customerName: selectedCustomer?.name || 'Walk-in Customer',
      items: cart,
      billDiscountType,
      billDiscountValue,
      cashierId: user.id,
      cashierName: user.name,
    });
    resetCartState();
    setHoldNote('');
    setHoldModalOpen(false);
    addToast('warning', 'Bill held', 'Cart saved to Held Bills list.');
  };

  const handleRecallBill = (bill: HeldBill) => {
    const syncItems: CartItem[] = [];
    for (const item of bill.items) {
      const live = products.find((p) => p.id === item.productId);
      if (!live || live.stock <= 0) continue;
      syncItems.push({
        ...item,
        maxStock: live.stock,
        quantity: Math.min(item.quantity, live.stock),
      });
    }

    setCart(syncItems);
    setSelectedCustomerId(bill.customerId || '');
    setBillDiscountType(bill.billDiscountType);
    setBillDiscountValue(bill.billDiscountValue);
    deleteHeldBill(bill.id, true);
    setHeldModalOpen(false);
    addToast('success', 'Bill recalled', `Loaded "${bill.note || bill.customerName}".`);
  };

  const handleCompleteSale = (payment: PaymentBreakdown) => {
    const sale = completeSale({
      items: cart,
      billDiscountType,
      billDiscountValue,
      payment,
      customerId: selectedCustomerId || null,
      overrideAuthorizedBy: lastOverrideAuthorizer,
    });
    if (!sale) return;

    setCheckoutOpen(false);
    resetCartState();
    setCompletedSale(sale);
    addToast(
      'success',
      'Sale completed!',
      `${sale.invoiceNumber} • ${formatCurrency(sale.grandTotal, sym)}`
    );
  };

  const cartItemCount = cart.reduce((acc, i) => acc + i.quantity, 0);
  const potentialLoyaltyPoints = selectedCustomer
    ? Math.floor(totals.grandTotal / Math.max(1, settings.loyaltyPointsRate || 100))
    : 0;

  return (
    <AppShell>
      <div className="flex h-[calc(100vh-4rem)] flex-col lg:flex-row overflow-hidden">
        {/* LEFT PANEL: CATALOG */}
        <section
          className={`flex-1 flex-col overflow-hidden p-4 sm:p-5 ${
            mobileView === 'catalog' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Search + Held Bills Bar */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search item name or scan/type SKU + Enter..."
                className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-10 pr-24 text-sm text-slate-900 shadow-xs outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-[#1E293B] dark:text-slate-100"
              />
              <div className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1.5 sm:flex">
                <kbd className="rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  F2
                </kbd>
                <Barcode className="h-4 w-4 text-slate-400" />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setHeldModalOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs font-bold text-amber-700 transition hover:bg-amber-500/20 dark:text-amber-300"
            >
              <ArchiveRestore className="h-4 w-4" />
              <span>Recall Bill</span>
              {heldBills.length > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-600 px-1.5 text-[11px] font-extrabold text-white">
                  {heldBills.length}
                </span>
              )}
            </button>
          </div>

          {/* Horizontal Scrollable Category Filter Pills */}
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#1E293B] dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Product Grid */}
          <div className="mt-4 flex-1 overflow-y-auto pb-20 lg:pb-2">
            {filteredProducts.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/50 text-center dark:border-slate-800 dark:bg-slate-900/40">
                <ShoppingBag className="h-8 w-8 text-slate-300 dark:text-slate-600" />
                <p className="mt-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                  No matching products found
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Try another search keyword or category filter.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                {filteredProducts.map((product) => {
                  const outOfStock = product.stock <= 0;
                  const lowStock =
                    !outOfStock && product.stock <= product.lowStockThreshold;
                  const expiryDays =
                    mounted && nowDate
                      ? daysUntilDate(product.expiryDate, nowDate)
                      : null;
                  const nearExpiry =
                    expiryDays !== null && expiryDays >= 0 && expiryDays <= 30;
                  const expired = expiryDays !== null && expiryDays < 0;
                  const inCartQty = cartQtyByProduct.get(product.id) || 0;

                  return (
                    <button
                      key={product.id}
                      type="button"
                      disabled={outOfStock}
                      onClick={() => addProductToCart(product)}
                      className={`group relative flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all ${
                        outOfStock
                          ? 'cursor-not-allowed border-slate-200/70 bg-slate-100/70 opacity-50 dark:border-slate-800 dark:bg-slate-900/50'
                          : 'border-slate-200/90 bg-white shadow-xs hover:-translate-y-0.5 hover:border-emerald-500/60 hover:shadow-md active:scale-[0.98] dark:border-slate-800 dark:bg-[#1E293B] dark:hover:border-emerald-500/60'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <ProductThumbnail
                            name={product.name}
                            sku={product.sku}
                            category={product.category}
                            imageUrl={product.imageUrl}
                            className="h-12 w-12 rounded-xl"
                          />
                          <div className="flex flex-col items-end gap-1">
                            {inCartQty > 0 ? (
                              <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold text-white tabular-nums">
                                {inCartQty} in cart
                              </span>
                            ) : (
                              <span
                                className={`flex h-6 w-6 items-center justify-center rounded-lg transition ${
                                  outOfStock
                                    ? 'bg-slate-200 text-slate-400 dark:bg-slate-800'
                                    : 'bg-emerald-500/12 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white dark:text-emerald-300'
                                }`}
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </span>
                            )}
                            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                              {product.sku}
                            </span>
                          </div>
                        </div>

                        <h3 className="mt-2.5 line-clamp-2 text-sm font-bold leading-snug text-slate-900 dark:text-slate-100">
                          {product.name}
                        </h3>
                        <p className="mt-0.5 text-[11px] font-medium text-slate-400">
                          {product.category}
                        </p>
                      </div>

                      <div className="mt-3 space-y-2 border-t border-slate-100 pt-2.5 dark:border-slate-700/60">
                        <div className="flex items-baseline justify-between gap-1">
                          <span className="text-base font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
                            {formatCurrency(product.sellingPrice, sym)}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-400">
                            / {product.unit}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                              outOfStock
                                ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                : lowStock
                                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                            }`}
                          >
                            {outOfStock
                              ? 'Out of Stock'
                              : `${product.stock} ${product.unit} left`}
                          </span>

                          {(nearExpiry || expired) && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:text-rose-300">
                              <AlertTriangle className="h-2.5 w-2.5" />
                              {expired ? 'Expired' : `${expiryDays}d exp`}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT PANEL: ACTIVE CART / BILL */}
        <aside
          className={`w-full lg:w-[420px] xl:w-[450px] shrink-0 flex-col border-l border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827] ${
            mobileView === 'cart' ? 'flex flex-1' : 'hidden lg:flex'
          }`}
        >
          {/* Customer Selector */}
          <div className="border-b border-slate-100 p-4 dark:border-slate-800">
            <div className="relative">
              <button
                type="button"
                onClick={() => setCustomerDropdownOpen((o) => !o)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left transition hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-800/80"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <UserCheck className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                      {selectedCustomer ? selectedCustomer.name : 'Walk-in Customer'}
                    </p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {selectedCustomer
                        ? `${selectedCustomer.phone} • ${selectedCustomer.loyaltyPoints} pts`
                        : 'Tap to link loyalty customer'}
                    </p>
                  </div>
                </div>
                {selectedCustomer ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                    <Award className="h-3 w-3" />
                    VIP
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    Change
                  </span>
                )}
              </button>

              {customerDropdownOpen && (
                <div className="absolute left-0 right-0 top-full z-30 mt-2 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  <input
                    type="text"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Search customer name or phone..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                    autoFocus
                  />
                  <div className="mt-2 max-h-48 space-y-1 overflow-y-auto">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCustomerId('');
                        setCustomerDropdownOpen(false);
                        setCustomerSearch('');
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold ${
                        selectedCustomerId === ''
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>Walk-in Customer (Default)</span>
                    </button>
                    {filteredCustomers.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setSelectedCustomerId(c.id);
                          setCustomerDropdownOpen(false);
                          setCustomerSearch('');
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs ${
                          selectedCustomerId === c.id
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div>
                          <p className="font-bold">{c.name}</p>
                          <p className="text-[11px] text-slate-400">{c.phone}</p>
                        </div>
                        <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                          {c.loyaltyPoints} pts
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 pb-24 lg:pb-4">
            {cart.length === 0 ? (
              <div className="flex h-full min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 p-6 text-center dark:border-slate-800">
                <ShoppingCart className="h-9 w-9 text-slate-300 dark:text-slate-600" />
                <p className="mt-3 text-sm font-bold text-slate-600 dark:text-slate-300">
                  Your bill is empty
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Click items on the left or scan a SKU + press Enter.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {cart.map((item) => {
                  const decimalAllowed = isDecimalUnit(item.unit);
                  const stepVal =
                    item.unit === 'g' ? 50 : decimalAllowed ? 0.5 : 1;
                  const lineGross = roundCurrency(item.unitPrice * item.quantity);
                  const lineNet = roundCurrency(
                    lineGross * (1 - (item.discountPercent || 0) / 100)
                  );
                  const matchedProduct = products.find(
                    (p) => p.id === item.productId
                  );

                  return (
                    <div
                      key={item.productId}
                      className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/50"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ProductThumbnail
                            name={item.name}
                            sku={item.sku}
                            category={matchedProduct?.category || 'Groceries'}
                            imageUrl={matchedProduct?.imageUrl}
                            className="h-9 w-9 rounded-lg"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                              {item.name}
                            </p>
                            <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                              {formatCurrency(item.unitPrice, sym)} / {item.unit}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => requestRemoveItem(item)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                          title="Remove item"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                        {/* Qty Stepper + Decimal Input */}
                        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900">
                          <button
                            type="button"
                            onClick={() =>
                              updateItemQuantity(item, item.quantity - stepVal)
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <CartQtyInput
                            value={item.quantity}
                            decimalAllowed={decimalAllowed}
                            onCommit={(nextQty) => updateItemQuantity(item, nextQty)}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateItemQuantity(item, item.quantity + stepVal)
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* Line Discount % */}
                        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900">
                          <Percent className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="1"
                            value={item.discountPercent || ''}
                            placeholder="0"
                            onChange={(e) =>
                              updateLineDiscount(
                                item,
                                parseFloat(e.target.value || '0')
                              )
                            }
                            title="Line discount (%)"
                            className="w-10 bg-transparent text-right text-xs font-semibold tabular-nums outline-none"
                          />
                          <span className="text-[10px] font-semibold text-slate-400">
                            off
                          </span>
                        </div>

                        <div className="text-right tabular-nums">
                          <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                            {formatCurrency(lineNet, sym)}
                          </p>
                          {item.discountPercent > 0 && (
                            <p className="text-[10px] line-through text-slate-400">
                              {formatCurrency(lineGross, sym)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bill Summary & Actions */}
          <div className="border-t border-slate-200 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-slate-900/90">
            {/* Bill Discount Row */}
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Bill Discount
              </span>
              <div className="flex items-center gap-1.5">
                <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => handleBillDiscountChange('percent', 0)}
                    className={`rounded-md px-2 py-1 text-[11px] font-bold transition ${
                      billDiscountType === 'percent'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-500 dark:text-slate-300'
                    }`}
                  >
                    %
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBillDiscountChange('fixed', 0)}
                    className={`rounded-md px-2 py-1 text-[11px] font-bold transition ${
                      billDiscountType === 'fixed'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-500 dark:text-slate-300'
                    }`}
                  >
                    {sym}
                  </button>
                </div>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={billDiscountValue || ''}
                  placeholder="0"
                  disabled={cart.length === 0}
                  onChange={(e) =>
                    handleBillDiscountChange(
                      billDiscountType,
                      parseFloat(e.target.value || '0')
                    )
                  }
                  className="w-24 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-right text-xs font-bold tabular-nums outline-none focus:border-emerald-500 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            </div>

            {/* Totals Breakdown */}
            <div className="space-y-1.5 border-t border-slate-200/80 pt-3 text-xs tabular-nums dark:border-slate-800">
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {formatCurrency(totals.grossSubtotal, sym)}
                </span>
              </div>
              {totals.totalDiscount > 0 && (
                <div className="flex justify-between text-amber-600 dark:text-amber-400">
                  <span>Discount Savings</span>
                  <span className="font-semibold">
                    -{formatCurrency(totals.totalDiscount, sym)}
                  </span>
                </div>
              )}
              {settings.taxPercent > 0 && (
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Tax ({settings.taxPercent}%)</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {formatCurrency(totals.taxAmount, sym)}
                  </span>
                </div>
              )}
              <div className="flex items-baseline justify-between pt-1">
                <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Grand Total
                </span>
                <span className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(totals.grandTotal, sym)}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-4 space-y-2.5 pb-14 lg:pb-0">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={cart.length === 0}
                  onClick={() => setHoldModalOpen(true)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2.5 text-xs font-bold text-amber-700 transition hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-45 dark:text-amber-300"
                >
                  <PauseCircle className="h-4 w-4" />
                  <span>Hold Bill</span>
                </button>
                <button
                  type="button"
                  disabled={cart.length === 0}
                  onClick={handleClearCart}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-45 dark:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Clear Cart</span>
                </button>
              </div>

              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => setCheckoutOpen(true)}
                className="flex w-full items-center justify-between rounded-2xl bg-emerald-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span>Checkout / Pay</span>
                <span className="flex items-center gap-2 tabular-nums">
                  <span>{formatCurrency(totals.grandTotal, sym)}</span>
                  <kbd className="rounded-md bg-emerald-700/80 px-1.5 py-0.5 font-mono text-[10px]">
                    F9
                  </kbd>
                </span>
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* MOBILE BOTTOM QUICK-NAV BAR (Catalog <-> Cart) */}
      <div className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-2 border-t border-slate-200 bg-white/95 p-2 backdrop-blur-md dark:border-slate-800 dark:bg-[#111827]/95 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileView('catalog')}
          className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
            mobileView === 'catalog'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <ShoppingBag className="h-4 w-4" />
          <span>Catalog ({filteredProducts.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileView('cart')}
          className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition tabular-nums ${
            mobileView === 'cart'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <ShoppingCart className="h-4 w-4" />
          <span>
            Cart ({Math.round(cartItemCount * 100) / 100}) •{' '}
            {formatCurrency(totals.grandTotal, sym)}
          </span>
        </button>
      </div>

      {/* Hold Bill Note Modal */}
      {holdModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-md">
          <form
            onSubmit={handleConfirmHoldBill}
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Hold Current Bill
              </h3>
              <button
                type="button"
                onClick={() => setHoldModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Add an optional customer note or reference to recall this cart later.
            </p>
            <input
              type="text"
              value={holdNote}
              onChange={(e) => setHoldNote(e.target.value)}
              placeholder="e.g. Counter 2 — grabbing fresh bread"
              className="mt-4 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800"
              autoFocus
            />
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setHoldModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
              >
                Park Bill
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Held Bills Modal */}
      <HeldBillsModal
        open={heldModalOpen}
        heldBills={heldBills}
        currencySymbol={sym}
        taxPercent={settings.taxPercent}
        onClose={() => setHeldModalOpen(false)}
        onRecall={handleRecallBill}
        onDelete={(id) => {
          deleteHeldBill(id, false);
          addToast('info', 'Held bill discarded');
        }}
      />

      {/* Checkout & Split Payment Modal */}
      <CheckoutModal
        open={checkoutOpen}
        grandTotal={totals.grandTotal}
        currencySymbol={sym}
        customerName={selectedCustomer ? selectedCustomer.name : 'Walk-in Customer'}
        loyaltyPointsToEarn={potentialLoyaltyPoints}
        hasCustomer={Boolean(selectedCustomer)}
        onClose={() => setCheckoutOpen(false)}
        onConfirm={handleCompleteSale}
      />

      {/* 80mm Thermal Receipt Preview Modal */}
      <ReceiptModal sale={completedSale} onClose={() => setCompletedSale(null)} />

      {/* Cashier Manager PIN Override Modal */}
      <PinOverrideModal
        open={Boolean(pinRequest)}
        actionLabel={pinRequest?.actionLabel || ''}
        description={pinRequest?.description || ''}
        onCancel={() => setPinRequest(null)}
        onAuthorized={(authorizer) => {
          const cb = pinRequest?.onApproved;
          setPinRequest(null);
          cb?.(authorizer);
        }}
      />
    </AppShell>
  );
}
