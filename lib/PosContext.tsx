'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { ActorInfo, CompleteSaleInput, dataService } from './dataService';
import {
  AuditActionType,
  AuditLog,
  Customer,
  DatabaseBackup,
  HeldBill,
  Product,
  Sale,
  SessionUser,
  StoreSettings,
  ThemeMode,
  User,
  UserRole,
} from './types';
import { generateId, toLocalDateKey } from './utils';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}

export type PrintPayload =
  | { type: 'receipt'; sale: Sale }
  | { type: 'zreport'; dateKey: string }
  | null;

const DEFAULT_SETTINGS: StoreSettings = {
  shopId: 'shop_luxemart_01',
  shopName: 'LuxeMart Supermarket',
  address: 'No. 142, Galle Road, Colombo 03, Sri Lanka',
  phone: '+94 11 258 9400',
  currencySymbol: 'Rs.',
  taxPercent: 0,
  loyaltyPointsRate: 100,
  receiptFooter:
    'Thank you for shopping at LuxeMart! Returns accepted within 3 days with original receipt.',
  managerOverridePin: '1234',
  updatedAt: '',
};

interface PosContextValue {
  mounted: boolean;
  todayKey: string;
  theme: ThemeMode;
  toggleTheme: () => void;
  user: SessionUser | null;
  login: (username: string, password: string) => SessionUser | null;
  logout: () => void;
  products: Product[];
  sales: Sale[];
  heldBills: HeldBill[];
  customers: Customer[];
  users: User[];
  auditLogs: AuditLog[];
  settings: StoreSettings;
  toasts: ToastItem[];
  addToast: (type: ToastType, title: string, message?: string) => void;
  dismissToast: (id: string) => void;
  refreshAll: () => void;
  printPayload: PrintPayload;
  setPrintPayload: (payload: PrintPayload) => void;
  triggerPrint: (payload: Exclude<PrintPayload, null>) => void;
  verifyManagerPin: (pin: string) => { name: string; role: UserRole; username: string } | null;
  logAudit: (action: AuditActionType, details: string, authorizedBy?: string) => void;
  saveProduct: (
    input: Omit<Product, 'id' | 'shopId' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => Product | null;
  deleteProduct: (productId: string) => boolean;
  adjustStock: (productId: string, delta: number, reason: string) => Product | null;
  completeSale: (input: Omit<CompleteSaleInput, 'actor'>) => Sale | null;
  refundSale: (saleId: string, reason: string) => Sale | null;
  holdBill: (bill: Omit<HeldBill, 'id' | 'shopId' | 'createdAt'>) => HeldBill | null;
  deleteHeldBill: (billId: string, isRecall?: boolean) => boolean;
  saveCustomer: (
    input: Omit<Customer, 'id' | 'shopId' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => Customer | null;
  saveUser: (
    input: Omit<User, 'id' | 'shopId' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => User | null;
  deleteUser: (userId: string) => boolean;
  saveSettings: (nextSettings: StoreSettings) => StoreSettings | null;
  exportBackup: () => DatabaseBackup | null;
  restoreBackup: (raw: unknown) => { ok: boolean; error?: string };
  resetDemoData: () => void;
}

const PosContext = createContext<PosContextValue | undefined>(undefined);

export function PosProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [todayKey, setTodayKey] = useState('');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [user, setUser] = useState<SessionUser | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [heldBills, setHeldBills] = useState<HeldBill[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [printPayload, setPrintPayload] = useState<PrintPayload>(null);

  const refreshAll = useCallback(() => {
    dataService.ensureInitialized();
    setProducts(dataService.getProducts());
    setSales(dataService.getSales());
    setHeldBills(dataService.getHeldBills());
    setCustomers(dataService.getCustomers());
    setUsers(dataService.getUsers());
    setAuditLogs(dataService.getAuditLogs());
    setSettings(dataService.getSettings());
    setUser(dataService.getSession());
    setTodayKey(toLocalDateKey(new Date()));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      dataService.ensureInitialized();
      const savedTheme = dataService.getTheme();
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
      refreshAll();
      setMounted(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [refreshAll]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (type: ToastType, title: string, message?: string) => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'light' ? 'dark' : 'light';
      dataService.setTheme(next);
      document.documentElement.classList.toggle('dark', next === 'dark');
      return next;
    });
  }, []);

  const getActor = useCallback((): ActorInfo | null => {
    if (!user) return null;
    return {
      userId: user.id,
      userName: user.name,
      userRole: user.role,
    };
  }, [user]);

  const login = useCallback(
    (username: string, password: string): SessionUser | null => {
      const loggedIn = dataService.login(username, password);
      if (loggedIn) {
        refreshAll();
        addToast('success', `Welcome back, ${loggedIn.name}`, `Signed in as ${loggedIn.role}`);
      }
      return loggedIn;
    },
    [addToast, refreshAll]
  );

  const logout = useCallback(() => {
    const actor = getActor();
    dataService.logout(actor || undefined);
    setUser(null);
    refreshAll();
    addToast('info', 'Signed out', 'Your session has been closed safely.');
  }, [addToast, getActor, refreshAll]);

  const triggerPrint = useCallback((payload: Exclude<PrintPayload, null>) => {
    setPrintPayload(payload);
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        window.print();
      }, 80);
    });
  }, []);

  const verifyManagerPin = useCallback((pin: string) => {
    return dataService.verifyManagerPin(pin);
  }, []);

  const logAudit = useCallback(
    (action: AuditActionType, details: string, authorizedBy?: string) => {
      const actor = getActor();
      if (!actor) return;
      dataService.addAuditLog({
        ...actor,
        action,
        details,
        authorizedBy,
      });
      setAuditLogs(dataService.getAuditLogs());
    },
    [getActor]
  );

  const saveProduct = useCallback(
    (
      input: Omit<Product, 'id' | 'shopId' | 'createdAt' | 'updatedAt'> & { id?: string }
    ) => {
      const actor = getActor();
      if (!actor) return null;
      const saved = dataService.saveProduct(input, actor);
      refreshAll();
      return saved;
    },
    [getActor, refreshAll]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      const actor = getActor();
      if (!actor) return false;
      const ok = dataService.deleteProduct(productId, actor);
      refreshAll();
      return ok;
    },
    [getActor, refreshAll]
  );

  const adjustStock = useCallback(
    (productId: string, delta: number, reason: string) => {
      const actor = getActor();
      if (!actor) return null;
      const updated = dataService.adjustStock(productId, delta, reason, actor);
      refreshAll();
      return updated;
    },
    [getActor, refreshAll]
  );

  const completeSale = useCallback(
    (input: Omit<CompleteSaleInput, 'actor'>) => {
      const actor = getActor();
      if (!actor) return null;
      const sale = dataService.completeSale({ ...input, actor });
      refreshAll();
      return sale;
    },
    [getActor, refreshAll]
  );

  const refundSale = useCallback(
    (saleId: string, reason: string) => {
      const actor = getActor();
      if (!actor) return null;
      const sale = dataService.refundSale(saleId, actor, reason);
      refreshAll();
      return sale;
    },
    [getActor, refreshAll]
  );

  const holdBill = useCallback(
    (bill: Omit<HeldBill, 'id' | 'shopId' | 'createdAt'>) => {
      const actor = getActor();
      if (!actor) return null;
      const held = dataService.holdBill(bill, actor);
      refreshAll();
      return held;
    },
    [getActor, refreshAll]
  );

  const deleteHeldBill = useCallback(
    (billId: string, isRecall = false) => {
      const actor = getActor();
      if (!actor) return false;
      const ok = dataService.deleteHeldBill(billId, actor, isRecall);
      refreshAll();
      return ok;
    },
    [getActor, refreshAll]
  );

  const saveCustomer = useCallback(
    (
      input: Omit<Customer, 'id' | 'shopId' | 'createdAt' | 'updatedAt'> & { id?: string }
    ) => {
      const actor = getActor();
      if (!actor) return null;
      const saved = dataService.saveCustomer(input, actor);
      refreshAll();
      return saved;
    },
    [getActor, refreshAll]
  );

  const saveUser = useCallback(
    (input: Omit<User, 'id' | 'shopId' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
      const actor = getActor();
      if (!actor) return null;
      const saved = dataService.saveUser(input, actor);
      refreshAll();
      return saved;
    },
    [getActor, refreshAll]
  );

  const deleteUser = useCallback(
    (userId: string) => {
      const actor = getActor();
      if (!actor) return false;
      const ok = dataService.deleteUser(userId, actor);
      refreshAll();
      return ok;
    },
    [getActor, refreshAll]
  );

  const saveSettings = useCallback(
    (nextSettings: StoreSettings) => {
      const actor = getActor();
      if (!actor) return null;
      const saved = dataService.saveSettings(nextSettings, actor);
      refreshAll();
      return saved;
    },
    [getActor, refreshAll]
  );

  const exportBackup = useCallback(() => {
    const actor = getActor();
    if (!actor) return null;
    const backup = dataService.exportBackup(actor);
    refreshAll();
    return backup;
  }, [getActor, refreshAll]);

  const restoreBackup = useCallback(
    (raw: unknown) => {
      const actor = getActor();
      if (!actor) return { ok: false, error: 'Not signed in.' };
      const res = dataService.restoreBackup(raw, actor);
      if (res.ok) refreshAll();
      return res;
    },
    [getActor, refreshAll]
  );

  const resetDemoData = useCallback(() => {
    const actor = getActor();
    if (!actor) return;
    dataService.resetDemoData(actor);
    refreshAll();
  }, [getActor, refreshAll]);

  const value = useMemo<PosContextValue>(
    () => ({
      mounted,
      todayKey,
      theme,
      toggleTheme,
      user,
      login,
      logout,
      products,
      sales,
      heldBills,
      customers,
      users,
      auditLogs,
      settings,
      toasts,
      addToast,
      dismissToast,
      refreshAll,
      printPayload,
      setPrintPayload,
      triggerPrint,
      verifyManagerPin,
      logAudit,
      saveProduct,
      deleteProduct,
      adjustStock,
      completeSale,
      refundSale,
      holdBill,
      deleteHeldBill,
      saveCustomer,
      saveUser,
      deleteUser,
      saveSettings,
      exportBackup,
      restoreBackup,
      resetDemoData,
    }),
    [
      mounted,
      todayKey,
      theme,
      toggleTheme,
      user,
      login,
      logout,
      products,
      sales,
      heldBills,
      customers,
      users,
      auditLogs,
      settings,
      toasts,
      addToast,
      dismissToast,
      refreshAll,
      printPayload,
      triggerPrint,
      verifyManagerPin,
      logAudit,
      saveProduct,
      deleteProduct,
      adjustStock,
      completeSale,
      refundSale,
      holdBill,
      deleteHeldBill,
      saveCustomer,
      saveUser,
      deleteUser,
      saveSettings,
      exportBackup,
      restoreBackup,
      resetDemoData,
    ]
  );

  return <PosContext.Provider value={value}>{children}</PosContext.Provider>;
}

export function usePos(): PosContextValue {
  const ctx = useContext(PosContext);
  if (!ctx) {
    throw new Error('usePos must be used within a PosProvider');
  }
  return ctx;
}
