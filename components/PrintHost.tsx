'use client';

import React from 'react';
import { usePos } from '@/lib/PosContext';
import { ThermalReceipt } from './ThermalReceipt';
import { computeZReport, ZReportPrintable } from './ZReportPrintable';

export function PrintHost() {
  const { printPayload, settings, customers, sales, products } = usePos();

  if (!printPayload) return null;

  if (printPayload.type === 'receipt') {
    const cust = printPayload.sale.customerId
      ? customers.find((c) => c.id === printPayload.sale.customerId)
      : undefined;
    return (
      <div className="hidden print:block bg-white text-black">
        <ThermalReceipt
          sale={printPayload.sale}
          settings={settings}
          customerCurrentPoints={cust?.loyaltyPoints}
        />
      </div>
    );
  }

  const summary = computeZReport(sales, products, printPayload.dateKey);
  return (
    <div className="hidden print:block bg-white text-black p-4">
      <ZReportPrintable summary={summary} settings={settings} />
    </div>
  );
}
