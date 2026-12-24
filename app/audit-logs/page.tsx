'use client';

import React, { useMemo, useState } from 'react';
import { ClipboardList, Search, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { usePos } from '@/lib/PosContext';
import { ROLE_META } from '@/lib/rbac';
import { AuditActionType } from '@/lib/types';
import { formatDateTime } from '@/lib/utils';

function getActionBadgeStyle(action: AuditActionType): string {
  if (
    action === 'REFUND_SALE' ||
    action === 'PRODUCT_DELETE' ||
    action === 'USER_DELETE' ||
    action === 'DATA_RESET'
  ) {
    return 'bg-rose-500/15 text-rose-700 dark:text-rose-300';
  }
  if (
    action === 'PIN_OVERRIDE' ||
    action === 'DISCOUNT_OVERRIDE' ||
    action === 'CLEAR_CART' ||
    action === 'REMOVE_CART_ITEM' ||
    action === 'HOLD_BILL'
  ) {
    return 'bg-amber-500/15 text-amber-700 dark:text-amber-300';
  }
  if (
    action === 'SALE_COMPLETED' ||
    action === 'STOCK_ADJUST' ||
    action === 'PRODUCT_CREATE' ||
    action === 'DATA_BACKUP'
  ) {
    return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
  }
  return 'bg-slate-500/12 text-slate-700 dark:text-slate-300';
}

export default function AuditLogsPage() {
  const { auditLogs } = usePos();
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState<'ALL' | AuditActionType>('ALL');

  const actionTypes = useMemo(() => {
    const set = new Set<AuditActionType>(auditLogs.map((l) => l.action));
    return Array.from(set).sort();
  }, [auditLogs]);

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return auditLogs.filter((log) => {
      if (actionFilter !== 'ALL' && log.action !== actionFilter) return false;
      if (!q) return true;
      return (
        log.userName.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        (log.authorizedBy && log.authorizedBy.toLowerCase().includes(q))
      );
    });
  }, [auditLogs, search, actionFilter]);

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Security Audit Logs
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Immutable chronological record of sensitive POS, inventory, and system events
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            <span>{auditLogs.length} Logged Events</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by user, action, authorizer, or details..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <select
            value={actionFilter}
            onChange={(e) =>
              setActionFilter(e.target.value as 'ALL' | AuditActionType)
            }
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="ALL">All Action Types</option>
            {actionTypes.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-slate-800 dark:bg-[#1E293B]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                  <th className="px-4 py-3.5">Timestamp</th>
                  <th className="px-4 py-3.5">User</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Action Type</th>
                  <th className="px-4 py-3.5">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-sm text-slate-400">
                      <ClipboardList className="mx-auto mb-2 h-8 w-8 opacity-40" />
                      No audit entries match your search.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                        {formatDateTime(log.timestamp)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs font-bold text-slate-900 dark:text-white">
                        {log.userName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${
                            ROLE_META[log.userRole].badgeClass
                          }`}
                        >
                          {log.userRole}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${getActionBadgeStyle(
                            log.action
                          )}`}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        <p>{log.details}</p>
                        {log.authorizedBy && (
                          <p className="mt-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                            PIN Authorized by: {log.authorizedBy}
                          </p>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
