import { UserRole } from './types';

export interface NavItemConfig {
  href: string;
  label: string;
  cashierLabel?: string;
  roles: UserRole[];
}

export const NAV_ITEMS: NavItemConfig[] = [
  {
    href: '/pos',
    label: 'POS Billing',
    roles: ['admin', 'manager', 'cashier'],
  },
  {
    href: '/dashboard',
    label: 'Dashboard',
    roles: ['admin', 'manager'],
  },
  {
    href: '/inventory',
    label: 'Inventory',
    roles: ['admin', 'manager'],
  },
  {
    href: '/sales',
    label: 'Sales & Z-Report',
    cashierLabel: 'Sales History',
    roles: ['admin', 'manager', 'cashier'],
  },
  {
    href: '/customers',
    label: 'Customers',
    roles: ['admin', 'manager'],
  },
  {
    href: '/audit-logs',
    label: 'Audit Logs',
    roles: ['admin'],
  },
  {
    href: '/users',
    label: 'Users',
    roles: ['admin'],
  },
  {
    href: '/settings',
    label: 'Settings',
    roles: ['admin'],
  },
];

export function canAccessRoute(role: UserRole, pathname: string): boolean {
  const normalized = pathname === '/' ? '/pos' : pathname;
  const item = NAV_ITEMS.find(
    (nav) => normalized === nav.href || normalized.startsWith(`${nav.href}/`)
  );
  if (!item) return true;
  return item.roles.includes(role);
}

export function getDefaultRouteForRole(role: UserRole): string {
  return role === 'cashier' ? '/pos' : '/dashboard';
}

export const ROLE_META: Record<
  UserRole,
  { label: string; badgeClass: string; description: string }
> = {
  admin: {
    label: 'Owner / Admin',
    badgeClass:
      'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
    description: 'Full access to POS, inventory, audit logs, users & settings',
  },
  manager: {
    label: 'Manager',
    badgeClass:
      'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25',
    description: 'POS, stock management, customers, sales & Z-reports',
  },
  cashier: {
    label: 'Cashier',
    badgeClass:
      'bg-slate-500/12 text-slate-700 dark:text-slate-300 border-slate-500/25',
    description: 'POS billing & receipt view/reprint only',
  },
};
