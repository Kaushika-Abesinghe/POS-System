'use client';

import React from 'react';
import { Sale, StoreSettings } from '@/lib/types';
import { formatCurrency, formatDateTime, formatQuantity } from '@/lib/utils';

interface ThermalReceiptProps {
  sale: Sale;
  settings: StoreSettings;
  customerCurrentPoints?: number;
}

export function ThermalReceipt({
  sale,
  settings,
  customerCurrentPoints,
}: ThermalReceiptProps) {
  const sym = settings.currencySymbol || 'Rs.';

  return (
    <div className="thermal-receipt-paper mx-auto w-full max-w-[320px] rounded-xl border border-slate-200 bg-white p-5 font-mono text-[12px] leading-snug text-slate-900 shadow-sm">
      {/* Header */}
      <div className="text-center">
        <p className="text-base font-extrabold tracking-wide uppercase">
          {settings.shopName}
        </p>
        <p className="mt-1 text-[11px] text-slate-600">{settings.address}</p>
        <p className="text-[11px] text-slate-600">Tel: {settings.phone}</p>
      </div>

      <div className="my-3 border-t border-dashed border-slate-400" />

      {/* Invoice Meta */}
      <div className="space-y-1 text-[11px]">
        <div className="flex justify-between">
          <span className="text-slate-500">Invoice:</span>
          <span className="font-bold">{sale.invoiceNumber}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Date:</span>
          <span>{formatDateTime(sale.createdAt)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Cashier:</span>
          <span>{sale.cashierName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Customer:</span>
          <span className="font-semibold">{sale.customerName}</span>
        </div>
        {sale.status === 'refunded' && (
          <div className="mt-1 rounded border border-rose-500 px-2 py-0.5 text-center font-bold text-rose-600 uppercase">
            ** REFUNDED RECEIPT **
          </div>
        )}
      </div>

      <div className="my-3 border-t border-dashed border-slate-400" />

      {/* Itemized Table */}
      <div className="space-y-2">
        <div className="flex justify-between text-[10px] font-bold uppercase text-slate-500">
          <span>Item / Qty</span>
          <span>Amount</span>
        </div>
        {sale.items.map((item, idx) => (
          <div key={`${item.productId}_${idx}`} className="space-y-0.5">
            <div className="font-semibold text-slate-900">{item.name}</div>
            <div className="flex justify-between text-[11px] text-slate-600 tabular-nums">
              <span>
                {formatQuantity(item.quantity, item.unit)} {item.unit} ×{' '}
                {formatCurrency(item.unitPrice, sym)}
                {item.discountPercent > 0 ? ` (-${item.discountPercent}%)` : ''}
              </span>
              <span className="font-semibold text-slate-900">
                {formatCurrency(item.lineTotal, sym)}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="my-3 border-t border-dashed border-slate-400" />

      {/* Totals */}
      <div className="space-y-1 text-[11px] tabular-nums">
        <div className="flex justify-between">
          <span className="text-slate-600">Subtotal</span>
          <span>{formatCurrency(sale.subtotal, sym)}</span>
        </div>
        {sale.totalDiscount > 0 && (
          <div className="flex justify-between text-emerald-700">
            <span>Total Discount</span>
            <span>-{formatCurrency(sale.totalDiscount, sym)}</span>
          </div>
        )}
        {sale.taxAmount > 0 && (
          <div className="flex justify-between">
            <span className="text-slate-600">Tax ({sale.taxPercent}%)</span>
            <span>{formatCurrency(sale.taxAmount, sym)}</span>
          </div>
        )}
        <div className="my-1.5 border-t border-slate-300" />
        <div className="flex justify-between text-sm font-extrabold">
          <span>GRAND TOTAL</span>
          <span>{formatCurrency(sale.grandTotal, sym)}</span>
        </div>
      </div>

      <div className="my-3 border-t border-dashed border-slate-400" />

      {/* Payment Breakdown */}
      <div className="space-y-1 text-[11px] tabular-nums">
        <div className="flex justify-between">
          <span className="text-slate-600">Payment Mode</span>
          <span className="font-bold uppercase">{sale.payment.method}</span>
        </div>
        {sale.payment.cashAmount > 0 && (
          <div className="flex justify-between">
            <span className="text-slate-600">Cash Tendered</span>
            <span>{formatCurrency(sale.payment.cashAmount, sym)}</span>
          </div>
        )}
        {sale.payment.cardAmount > 0 && (
          <div className="flex justify-between">
            <span className="text-slate-600">Card Paid</span>
            <span>{formatCurrency(sale.payment.cardAmount, sym)}</span>
          </div>
        )}
        <div className="flex justify-between font-bold">
          <span>Change / Balance</span>
          <span>{formatCurrency(sale.payment.changeGiven, sym)}</span>
        </div>
      </div>

      {/* Loyalty Points */}
      {sale.customerId && (
        <>
          <div className="my-3 border-t border-dashed border-slate-400" />
          <div className="rounded bg-slate-100 p-2 text-center text-[11px]">
            <p className="font-bold">LOYALTY REWARDS</p>
            <p className="mt-0.5 tabular-nums">
              Points Earned: <span className="font-bold">+{sale.loyaltyPointsEarned} pts</span>
            </p>
            {typeof customerCurrentPoints === 'number' && (
              <p className="tabular-nums text-slate-600">
                Total Balance: {customerCurrentPoints} pts
              </p>
            )}
          </div>
        </>
      )}

      <div className="my-3 border-t border-dashed border-slate-400" />

      {/* Footer */}
      <div className="text-center text-[10px] leading-relaxed text-slate-600">
        <p>{settings.receiptFooter}</p>
        <p className="mt-2 font-bold tracking-widest text-slate-400">
          * {sale.invoiceNumber} *
        </p>
      </div>
    </div>
  );
}
