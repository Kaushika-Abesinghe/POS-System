'use client';

import React, { useState } from 'react';
import { Edit3, KeyRound, Plus, Trash2, UserPlus, X } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { usePos } from '@/lib/PosContext';
import { ROLE_META } from '@/lib/rbac';
import { User, UserRole } from '@/lib/types';
import { formatDate } from '@/lib/utils';

interface UserFormState {
  id?: string;
  name: string;
  username: string;
  password: string;
  role: UserRole;
  pin: string;
  active: boolean;
}

const EMPTY_USER: UserFormState = {
  name: '',
  username: '',
  password: '',
  role: 'cashier',
  pin: '',
  active: true,
};

export default function UsersPage() {
  const { user: currentUser, users, saveUser, deleteUser, addToast } = usePos();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<UserFormState>(EMPTY_USER);
  const [formError, setFormError] = useState('');

  const openAdd = () => {
    setForm(EMPTY_USER);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (u: User) => {
    setForm({
      id: u.id,
      name: u.name,
      username: u.username,
      password: u.password,
      role: u.role,
      pin: u.pin || '',
      active: u.active,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const username = form.username.trim();
    const name = form.name.trim();
    if (!name || !username || !form.password) {
      setFormError('Name, Username, and Password are required.');
      return;
    }

    const dup = users.find(
      (u) => u.username.toLowerCase() === username.toLowerCase() && u.id !== form.id
    );
    if (dup) {
      setFormError(`Username "${username}" is already taken.`);
      return;
    }

    saveUser({
      id: form.id,
      name,
      username,
      password: form.password,
      role: form.role,
      pin: form.role === 'cashier' ? undefined : form.pin.trim() || '1234',
      active: form.active,
    });

    addToast(
      'success',
      form.id ? 'User updated' : 'User created',
      `${name} (${form.role})`
    );
    setModalOpen(false);
  };

  const handleDelete = (u: User) => {
    if (currentUser?.id === u.id) {
      addToast('error', 'Cannot delete active user');
      return;
    }
    deleteUser(u.id);
    addToast('info', 'User removed', `${u.name} (${u.username}) deleted.`);
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Staff &amp; Role Management
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage Owner, Manager, and Cashier credentials and override PINs
            </p>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
          >
            <UserPlus className="h-4 w-4" />
            <span>Add Staff Account</span>
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {users.map((u) => {
            const meta = ROLE_META[u.role];
            const isSelf = currentUser?.id === u.id;
            return (
              <div
                key={u.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#1E293B]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {u.name}
                      </h3>
                      <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        @{u.username}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        u.active
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {u.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <span
                    className={`mt-3 inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${meta.badgeClass}`}
                  >
                    {meta.label}
                  </span>

                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {meta.description}
                  </p>

                  {u.pin && (
                    <p className="mt-2 inline-flex items-center gap-1 rounded-lg bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                      <KeyRound className="h-3 w-3" />
                      Override PIN Configured
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <span className="text-[11px] text-slate-400">
                    Added {formatDate(u.createdAt)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(u)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    {!isSelf && (
                      <button
                        type="button"
                        onClick={() => handleDelete(u)}
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-900/50 dark:text-rose-400 dark:hover:bg-rose-950/30"
                        title="Delete user"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {form.id ? 'Edit Staff Account' : 'Create Staff Account'}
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
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Username *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.username}
                    onChange={(e) =>
                      setForm({ ...form, username: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Password *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Role
                  </label>
                  <select
                    value={form.role}
                    onChange={(e) =>
                      setForm({ ...form, role: e.target.value as UserRole })
                    }
                    disabled={currentUser?.id === form.id}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="admin">Owner / Admin</option>
                    <option value="manager">Manager</option>
                    <option value="cashier">Cashier</option>
                  </select>
                </div>

                {form.role !== 'cashier' && (
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-500">
                      Override PIN
                    </label>
                    <input
                      type="text"
                      value={form.pin}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          pin: e.target.value.replace(/\D/g, '').slice(0, 6),
                        })
                      }
                      placeholder="1234"
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2.5 pt-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={form.active}
                  disabled={currentUser?.id === form.id}
                  onChange={(e) =>
                    setForm({ ...form, active: e.target.checked })
                  }
                  className="h-4 w-4 rounded accent-emerald-600"
                />
                <span>Account Active (can sign in)</span>
              </label>

              {formError && (
                <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {formError}
                </p>
              )}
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
                <span>{form.id ? 'Save User' : 'Create User'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
