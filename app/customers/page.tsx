'use client';

import React, { useMemo, useState } from 'react';
import {
  Award,
  Edit3,
  History,
  Mail,
  Phone,
  Plus,
  Printer,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { ReceiptModal } from '@/components/pos/ReceiptModal';
import { usePos } from '@/lib/PosContext';
import { Customer, Sale } from '@/lib/types';
import { formatCurrency, formatDateTime, roundCurrency } from '@/lib/utils';

interface CustomerFormState {
  id?: string;
  name: string;
  phone: string;
  email: string;
  loyaltyPoints: string;
  notes: string;
}

const EMPTY_CUSTOMER: CustomerFormState = {
  name: '',
  phone: '',
  email: '',
  loyaltyPoints: '0',
  notes: '',
};

export default function CustomersPage() {
  const { customers, sales, settings, saveCustomer, addToast } = usePos();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<CustomerFormState>(EMPTY_CUSTOMER);
  const [historyCustomer, setHistoryCustomer] = useState<Customer | null>(null);
  const [receiptSale, setReceiptSale] = useState<Sale | null>(null);

  const sym = settings.currencySymbol || 'Rs.';

  const statsByCustomer = useMemo(() => {
    const map = new Map<string, { orders: number; totalSpent: number }>();
    for (const s of sales) {
      if (!s.customerId || s.status !== 'completed') continue;
      const cur = map.get(s.customerId) || { orders: 0, totalSpent: 0 };
      map.set(s.customerId, {
        orders: cur.orders + 1,
        totalSpent: roundCurrency(cur.totalSpent + s.grandTotal),
      });
    }
    return map;
  }, [sales]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const customerHistory = useMemo(() => {
    if (!historyCustomer) return [];
    return sales
      .filter((s) => s.customerId === historyCustomer.id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [historyCustomer, sales]);

  const openAdd = () => {
    setForm(EMPTY_CUSTOMER);
    setModalOpen(true);
  };

  const openEdit = (c: Customer) => {
    setForm({
      id: c.id,
      name: c.name,
      phone: c.phone,
      email: c.email,
      loyaltyPoints: String(c.loyaltyPoints),
      notes: c.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = form.name.trim();
    const phone = form.phone.trim();
    if (!name || !phone) return;

    saveCustomer({
      id: form.id,
      name,
      phone,
      email: form.email.trim(),
      loyaltyPoints: Math.max(0, Math.round(Number(form.loyaltyPoints) || 0)),
      notes: form.notes.trim(),
    });
    addToast(
      'success',
      form.id ? 'Customer updated' : 'Customer registered',
      `${name} (${phone})`
    );
    setModalOpen(false);
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Customers &amp; Loyalty Rewards
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Earning 1 point per {formatCurrency(settings.loyaltyPointsRate, sym)} spent
            </p>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-emerald-600/20 hover:bg-emerald-700"
          >
            <UserPlus className="h-4 w-4" />
            <span>Add Customer</span>
          </button>
        </div>

        {/* Search */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer by name, phone, or email..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
        </div>

        {/* Customer Cards Grid */}
        {filteredCustomers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-14 text-center dark:border-slate-800 dark:bg-[#1E293B]">
            <Users className="mx-auto h-9 w-9 text-slate-300 dark:text-slate-600" />
            <p className="mt-2 text-sm font-semibold text-slate-500">
              No customers found
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredCustomers.map((cust) => {
              const st = statsByCustomer.get(cust.id) || {
                orders: 0,
                totalSpent: 0,
              };
              const isVip = cust.loyaltyPoints >= 200;

              return (
                <div
                  key={cust.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#1E293B]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">
                          {cust.name}
                        </h3>
                        <div className="mt-1.5 space-y-1 text-xs text-slate-500 dark:text-slate-400">
                          <p className="flex items-center gap-1.5">
                            <Phone className="h-3.5 w-3.5" />
                            <span>{cust.phone}</span>
                          </p>
                          {cust.email && (
                            <p className="flex items-center gap-1.5">
                              <Mail className="h-3.5 w-3.5" />
                              <span>{cust.email}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold tabular-nums ${
                          isVip
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        <Award className="h-3.5 w-3.5" />
                        {cust.loyaltyPoints} pts
                      </span>
                    </div>

                    {cust.notes && (
                      <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
                        {cust.notes}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="text-slate-500 dark:text-slate-400">
                        Orders:{' '}
                        <strong className="text-slate-900 dark:text-white">
                          {st.orders}
                        </strong>
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        Total Spent:{' '}
                        <strong className="text-emerald-600 dark:text-emerald-400">
                          {formatCurrency(st.totalSpent, sym)}
                        </strong>
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setHistoryCustomer(cust)}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <History className="h-3.5 w-3.5" />
                        <span>Purchase History</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(cust)}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit Profile</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Customer Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {form.id ? 'Edit Customer' : 'Add Loyalty Customer'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Dilshan Jayawardena"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="077 123 4567"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Email Address
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="customer@example.lk"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>

              {form.id && (
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Loyalty Points Balance
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.loyaltyPoints}
                    onChange={(e) =>
                      setForm({ ...form, loyaltyPoints: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm tabular-nums outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Preferences or VIP notes..."
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{form.id ? 'Save Changes' : 'Add Customer'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Customer Purchase History Modal */}
      {historyCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md">
          <div className="flex max-h-[85vh] w-full max-w-xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {historyCustomer.name} — Purchase History
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {historyCustomer.phone} • {historyCustomer.loyaltyPoints} Loyalty Points
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryCustomer(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {customerHistory.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-400">
                  No purchases recorded for this customer yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {customerHistory.map((sale) => (
                    <div
                      key={sale.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold">
                            {sale.invoiceNumber}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              sale.status === 'completed'
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {sale.status}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {formatDateTime(sale.createdAt)} • {sale.items.length} item(s) • +
                          {sale.loyaltyPointsEarned} pts
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-sm font-extrabold tabular-nums">
                          {formatCurrency(sale.grandTotal, sym)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setReceiptSale(sale)}
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-white dark:border-slate-700 dark:text-slate-300"
                          title="View Receipt"
                        >
                          <Printer className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ReceiptModal
        sale={receiptSale}
        onClose={() => setReceiptSale(null)}
        newSaleLabel="Close"
      />
    </AppShell>
  );
}
