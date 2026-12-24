'use client';

import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Database,
  Download,
  RotateCcw,
  Save,
  Store,
  Upload,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { usePos } from '@/lib/PosContext';
import { StoreSettings } from '@/lib/types';

export default function SettingsPage() {
  const {
    settings,
    todayKey,
    saveSettings,
    exportBackup,
    restoreBackup,
    resetDemoData,
    addToast,
  } = usePos();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [draftForm, setDraftForm] = useState<StoreSettings | null>(null);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const form = draftForm ?? settings;
  const setForm = (next: StoreSettings) => setDraftForm(next);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    saveSettings({
      ...form,
      taxPercent: Math.max(0, Number(form.taxPercent) || 0),
      loyaltyPointsRate: Math.max(1, Number(form.loyaltyPointsRate) || 100),
      managerOverridePin: form.managerOverridePin.trim() || '1234',
    });
    setDraftForm(null);
    addToast('success', 'Settings saved', 'Store profile & POS rules updated.');
  };

  const handleExport = () => {
    const backup = exportBackup();
    if (!backup) return;
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `luxemart-pos-backup-${todayKey || 'export'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addToast('success', 'Backup exported', 'Full JSON database downloaded.');
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = restoreBackup(parsed);
      if (!res.ok) {
        addToast('error', 'Restore failed', res.error);
      } else {
        addToast('success', 'Backup restored', 'Database restored from JSON file.');
      }
    } catch {
      addToast('error', 'Invalid JSON file', 'Could not parse the selected backup.');
    } finally {
      e.target.value = '';
    }
  };

  const handleConfirmReset = () => {
    resetDemoData();
    setDraftForm(null);
    setResetModalOpen(false);
    addToast('warning', 'Demo data reset', 'Restored clean LuxeMart sample dataset.');
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Store Settings &amp; Data Backup
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Configure receipt profile, tax/loyalty rules, and offline localStorage backups
          </p>
        </div>

        {/* Store Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#1E293B]"
        >
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <Store className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Store Profile &amp; POS Rules
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Printed on 80mm thermal receipts and Z-reports
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500">
                Shop Name
              </label>
              <input
                type="text"
                required
                value={form.shopName}
                onChange={(e) => setForm({ ...form, shopName: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500">
                Phone Number
              </label>
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-slate-500">
                Store Address
              </label>
              <input
                type="text"
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500">
                Currency Symbol
              </label>
              <input
                type="text"
                required
                value={form.currencySymbol}
                onChange={(e) =>
                  setForm({ ...form, currencySymbol: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500">
                Tax / VAT Percentage (%)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                value={form.taxPercent}
                onChange={(e) =>
                  setForm({ ...form, taxPercent: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm tabular-nums outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500">
                Loyalty Rate ({form.currencySymbol} per 1 Point)
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={form.loyaltyPointsRate}
                onChange={(e) =>
                  setForm({ ...form, loyaltyPointsRate: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm tabular-nums outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500">
                Default Manager Override PIN
              </label>
              <input
                type="text"
                value={form.managerOverridePin}
                onChange={(e) =>
                  setForm({
                    ...form,
                    managerOverridePin: e.target.value.replace(/\D/g, '').slice(0, 6),
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-slate-500">
                Receipt Footer Message
              </label>
              <textarea
                rows={2}
                value={form.receiptFooter}
                onChange={(e) =>
                  setForm({ ...form, receiptFooter: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
            >
              <Save className="h-4 w-4" />
              <span>Save Store Settings</span>
            </button>
          </div>
        </form>

        {/* Data Management Panel */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <Database className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Data Backup &amp; Recovery
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Export, restore, or reset your local browser database
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-900/50">
              <div>
                <h4 className="text-sm font-bold">Export Backup (.json)</h4>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Download products, sales, held bills, customers, users, and audit logs.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExport}
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" />
                <span>Export JSON</span>
              </button>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-900/50">
              <div>
                <h4 className="text-sm font-bold">Restore Backup (.json)</h4>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Import a previously exported LuxeMart POS JSON snapshot.
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleRestoreFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
              >
                <Upload className="h-4 w-4" />
                <span>Upload &amp; Restore</span>
              </button>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-rose-200 bg-rose-50/50 p-4 dark:border-rose-900/50 dark:bg-rose-950/20">
              <div>
                <h4 className="text-sm font-bold text-rose-700 dark:text-rose-300">
                  Reset Demo Data
                </h4>
                <p className="mt-1 text-xs text-rose-600/80 dark:text-rose-300/80">
                  Wipes custom transactions and restores clean default sample catalog.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setResetModalOpen(true)}
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-700"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset Demo Data</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Confirm Reset Modal */}
      {resetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="text-base font-bold">Reset Entire Database?</h3>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              This will replace all current products, sales, held bills, customers, and
              settings with the default LuxeMart sample dataset. Consider exporting a
              JSON backup first.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-700"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
