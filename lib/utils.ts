import { CartItem, CartTotals, DiscountType, ProductUnit, Sale } from './types';

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatCurrency(amount: number, symbol = 'Rs.'): string {
  const safe = Number.isFinite(amount) ? roundCurrency(amount) : 0;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(safe));
  return safe < 0 ? `-${symbol} ${formatted}` : `${symbol} ${formatted}`;
}

export function formatQuantity(qty: number, unit: ProductUnit): string {
  if (isDecimalUnit(unit)) {
    const rounded = Math.round((qty + Number.EPSILON) * 1000) / 1000;
    return `${rounded}`;
  }
  return `${Math.round(qty)}`;
}

export function isDecimalUnit(unit: ProductUnit): boolean {
  return unit === 'kg' || unit === 'g' || unit === 'L';
}

export function formatDateTime(iso: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-LK', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDate(iso: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-LK', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

export function formatTime(iso: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleTimeString('en-LK', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function toLocalDateKey(dateInput: Date | string): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function daysUntilDate(targetYmd: string, now: Date): number | null {
  if (!targetYmd) return null;
  const parts = targetYmd.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  const target = new Date(parts[0], parts[1] - 1, parts[2]);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`;
}

export function generateInvoiceNumber(existingSales: Sale[], now: Date): string {
  const year = now.getFullYear();
  let maxSeq = 0;
  for (const s of existingSales) {
    const match = s.invoiceNumber.match(/INV-\d{4}-(\d+)/);
    if (match) {
      const seq = Number(match[1]);
      if (seq > maxSeq) maxSeq = seq;
    }
  }
  const nextSeq = String(maxSeq + 1).padStart(4, '0');
  return `INV-${year}-${nextSeq}`;
}

export function calculateCartTotals(
  items: CartItem[],
  billDiscountType: DiscountType,
  billDiscountValue: number,
  taxPercent: number
): CartTotals {
  let grossSubtotal = 0;
  let itemDiscountTotal = 0;
  let totalCost = 0;

  for (const item of items) {
    const lineGross = roundCurrency(item.unitPrice * item.quantity);
    const pct = Math.min(100, Math.max(0, item.discountPercent || 0));
    const lineDisc = roundCurrency((lineGross * pct) / 100);
    grossSubtotal = roundCurrency(grossSubtotal + lineGross);
    itemDiscountTotal = roundCurrency(itemDiscountTotal + lineDisc);
    totalCost = roundCurrency(totalCost + item.costPrice * item.quantity);
  }

  const afterItemDiscount = roundCurrency(Math.max(0, grossSubtotal - itemDiscountTotal));

  let billDiscountAmount = 0;
  const safeBillVal = Math.max(0, billDiscountValue || 0);
  if (billDiscountType === 'percent') {
    const clampedPct = Math.min(100, safeBillVal);
    billDiscountAmount = roundCurrency((afterItemDiscount * clampedPct) / 100);
  } else {
    billDiscountAmount = roundCurrency(Math.min(afterItemDiscount, safeBillVal));
  }

  const effectiveBillDiscountPercent =
    afterItemDiscount > 0
      ? roundCurrency((billDiscountAmount / afterItemDiscount) * 100)
      : 0;

  const totalDiscount = roundCurrency(itemDiscountTotal + billDiscountAmount);
  const taxableAmount = roundCurrency(Math.max(0, afterItemDiscount - billDiscountAmount));
  const safeTaxPct = Math.max(0, taxPercent || 0);
  const taxAmount = roundCurrency((taxableAmount * safeTaxPct) / 100);
  const grandTotal = roundCurrency(taxableAmount + taxAmount);
  const estimatedProfit = roundCurrency(taxableAmount - totalCost);

  return {
    grossSubtotal,
    itemDiscountTotal,
    afterItemDiscount,
    billDiscountAmount,
    totalDiscount,
    effectiveBillDiscountPercent,
    taxableAmount,
    taxAmount,
    grandTotal,
    totalCost,
    estimatedProfit,
  };
}
