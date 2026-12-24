import { getDefaultProductPhotoUrl } from './productImages';
import { createSeedData, DEFAULT_SHOP_ID } from './seedData';
import {
  AuditActionType,
  AuditLog,
  CartItem,
  Customer,
  DatabaseBackup,
  DiscountType,
  HeldBill,
  PaymentBreakdown,
  Product,
  Sale,
  SaleItem,
  SessionUser,
  StoreSettings,
  ThemeMode,
  User,
  UserRole,
} from './types';
import {
  calculateCartTotals,
  generateId,
  generateInvoiceNumber,
  roundCurrency,
} from './utils';

const STORAGE_KEYS = {
  INITIALIZED: 'luxemart_pos_v1_initialized',
  PHOTO_MIGRATED: 'luxemart_pos_v1_default_photos_v1',
  PRODUCTS: 'luxemart_pos_v1_products',
  SALES: 'luxemart_pos_v1_sales',
  HELD_BILLS: 'luxemart_pos_v1_held_bills',
  CUSTOMERS: 'luxemart_pos_v1_customers',
  USERS: 'luxemart_pos_v1_users',
  AUDIT_LOGS: 'luxemart_pos_v1_audit_logs',
  SETTINGS: 'luxemart_pos_v1_settings',
  SESSION: 'luxemart_pos_v1_session',
  THEME: 'luxemart_pos_v1_theme',
} as const;

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export interface ActorInfo {
  userId: string;
  userName: string;
  userRole: UserRole;
  authorizedBy?: string;
}

export interface CompleteSaleInput {
  items: CartItem[];
  billDiscountType: DiscountType;
  billDiscountValue: number;
  payment: PaymentBreakdown;
  customerId: string | null;
  actor: ActorInfo;
  overrideAuthorizedBy?: string;
}

export const dataService = {
  ensureInitialized(): void {
    if (!isBrowser()) return;
    const alreadySeeded = window.localStorage.getItem(STORAGE_KEYS.INITIALIZED);
    const hasProducts = window.localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (alreadySeeded && hasProducts) {
      if (!window.localStorage.getItem(STORAGE_KEYS.PHOTO_MIGRATED)) {
        const existingProducts = readJson<Product[]>(STORAGE_KEYS.PRODUCTS, []);
        let changed = false;
        const migrated = existingProducts.map((product) => {
          if (product.imageUrl && product.imageUrl.trim()) return product;
          const defaultPhoto = getDefaultProductPhotoUrl(product.sku);
          if (!defaultPhoto) return product;
          changed = true;
          return { ...product, imageUrl: defaultPhoto };
        });
        if (changed) {
          writeJson(STORAGE_KEYS.PRODUCTS, migrated);
        }
        window.localStorage.setItem(STORAGE_KEYS.PHOTO_MIGRATED, 'true');
      }
      return;
    }

    const seed = createSeedData(new Date());
    writeJson(STORAGE_KEYS.PRODUCTS, seed.products);
    writeJson(STORAGE_KEYS.SALES, seed.sales);
    writeJson(STORAGE_KEYS.HELD_BILLS, seed.heldBills);
    writeJson(STORAGE_KEYS.CUSTOMERS, seed.customers);
    writeJson(STORAGE_KEYS.USERS, seed.users);
    writeJson(STORAGE_KEYS.AUDIT_LOGS, seed.auditLogs);
    writeJson(STORAGE_KEYS.SETTINGS, seed.settings);
    window.localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    window.localStorage.setItem(STORAGE_KEYS.PHOTO_MIGRATED, 'true');
  },

  // Theme
  getTheme(): ThemeMode {
    if (!isBrowser()) return 'light';
    const raw = window.localStorage.getItem(STORAGE_KEYS.THEME);
    return raw === 'dark' ? 'dark' : 'light';
  },

  setTheme(theme: ThemeMode): void {
    if (!isBrowser()) return;
    window.localStorage.setItem(STORAGE_KEYS.THEME, theme);
  },

  // Auth / Session
  getSession(): SessionUser | null {
    return readJson<SessionUser | null>(STORAGE_KEYS.SESSION, null);
  },

  setSession(user: SessionUser | null): void {
    if (!isBrowser()) return;
    if (!user) {
      window.localStorage.removeItem(STORAGE_KEYS.SESSION);
      return;
    }
    writeJson(STORAGE_KEYS.SESSION, user);
  },

  login(username: string, password: string): SessionUser | null {
    this.ensureInitialized();
    const users = this.getUsers();
    const matched = users.find(
      (u) =>
        u.active &&
        u.username.toLowerCase() === username.trim().toLowerCase() &&
        u.password === password
    );
    if (!matched) return null;

    const sessionUser: SessionUser = {
      id: matched.id,
      shopId: matched.shopId,
      username: matched.username,
      name: matched.name,
      role: matched.role,
      pin: matched.pin,
      active: matched.active,
      createdAt: matched.createdAt,
      updatedAt: matched.updatedAt,
    };
    this.setSession(sessionUser);
    this.addAuditLog({
      userId: matched.id,
      userName: matched.name,
      userRole: matched.role,
      action: 'LOGIN',
      details: `Signed in as ${matched.username} (${matched.role})`,
    });
    return sessionUser;
  },

  logout(actor?: ActorInfo): void {
    if (actor) {
      this.addAuditLog({
        ...actor,
        action: 'LOGOUT',
        details: `Signed out from session`,
      });
    }
    this.setSession(null);
  },

  verifyManagerPin(pin: string): { name: string; role: UserRole; username: string } | null {
    this.ensureInitialized();
    const cleanPin = pin.trim();
    if (!cleanPin) return null;

    const users = this.getUsers();
    const matchedUser = users.find(
      (u) =>
        u.active &&
        (u.role === 'admin' || u.role === 'manager') &&
        u.pin &&
        u.pin === cleanPin
    );
    if (matchedUser) {
      return {
        name: matchedUser.name,
        role: matchedUser.role,
        username: matchedUser.username,
      };
    }

    const settings = this.getSettings();
    if (settings.managerOverridePin === cleanPin) {
      return {
        name: 'Store Supervisor',
        role: 'manager',
        username: 'pin_override',
      };
    }
    return null;
  },

  // Products
  getProducts(): Product[] {
    this.ensureInitialized();
    return readJson<Product[]>(STORAGE_KEYS.PRODUCTS, []);
  },

  saveProduct(
    input: Omit<Product, 'id' | 'shopId' | 'createdAt' | 'updatedAt'> & { id?: string },
    actor: ActorInfo
  ): Product {
    const products = this.getProducts();
    const nowIso = new Date().toISOString();

    if (input.id) {
      const idx = products.findIndex((p) => p.id === input.id);
      if (idx !== -1) {
        const updated: Product = {
          ...products[idx],
          ...input,
          id: products[idx].id,
          updatedAt: nowIso,
        };
        const next = [...products];
        next[idx] = updated;
        writeJson(STORAGE_KEYS.PRODUCTS, next);
        this.addAuditLog({
          ...actor,
          action: 'PRODUCT_UPDATE',
          details: `Updated product ${updated.name} (${updated.sku}) — Stock: ${updated.stock} ${updated.unit}, Price: Rs. ${updated.sellingPrice}`,
        });
        return updated;
      }
    }

    const created: Product = {
      ...input,
      id: generateId('prd'),
      shopId: DEFAULT_SHOP_ID,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    writeJson(STORAGE_KEYS.PRODUCTS, [created, ...products]);
    this.addAuditLog({
      ...actor,
      action: 'PRODUCT_CREATE',
      details: `Added product ${created.name} (${created.sku}) — Initial stock: ${created.stock} ${created.unit}`,
    });
    return created;
  },

  deleteProduct(productId: string, actor: ActorInfo): boolean {
    const products = this.getProducts();
    const target = products.find((p) => p.id === productId);
    if (!target) return false;
    const next = products.filter((p) => p.id !== productId);
    writeJson(STORAGE_KEYS.PRODUCTS, next);
    this.addAuditLog({
      ...actor,
      action: 'PRODUCT_DELETE',
      details: `Deleted product ${target.name} (${target.sku})`,
    });
    return true;
  },

  adjustStock(productId: string, delta: number, reason: string, actor: ActorInfo): Product | null {
    const products = this.getProducts();
    const idx = products.findIndex((p) => p.id === productId);
    if (idx === -1) return null;

    const current = products[idx];
    const nextStock = Math.max(
      0,
      Math.round((current.stock + delta + Number.EPSILON) * 1000) / 1000
    );
    const updated: Product = {
      ...current,
      stock: nextStock,
      updatedAt: new Date().toISOString(),
    };
    const next = [...products];
    next[idx] = updated;
    writeJson(STORAGE_KEYS.PRODUCTS, next);

    const sign = delta >= 0 ? `+${delta}` : `${delta}`;
    this.addAuditLog({
      ...actor,
      action: 'STOCK_ADJUST',
      details: `Adjusted stock for ${updated.name} (${sign} ${updated.unit}, new stock: ${updated.stock}) — Reason: ${reason || 'Manual adjustment'}`,
    });
    return updated;
  },

  // Sales
  getSales(): Sale[] {
    this.ensureInitialized();
    return readJson<Sale[]>(STORAGE_KEYS.SALES, []);
  },

  completeSale(input: CompleteSaleInput): Sale {
    const now = new Date();
    const nowIso = now.toISOString();
    const products = this.getProducts();
    const sales = this.getSales();
    const settings = this.getSettings();
    const customers = this.getCustomers();

    const totals = calculateCartTotals(
      input.items,
      input.billDiscountType,
      input.billDiscountValue,
      settings.taxPercent
    );

    const saleItems: SaleItem[] = input.items.map((ci) => {
      const lineGross = roundCurrency(ci.unitPrice * ci.quantity);
      const discPct = Math.min(100, Math.max(0, ci.discountPercent || 0));
      const discAmt = roundCurrency((lineGross * discPct) / 100);
      return {
        productId: ci.productId,
        sku: ci.sku,
        name: ci.name,
        unit: ci.unit,
        quantity: ci.quantity,
        costPrice: ci.costPrice,
        unitPrice: ci.unitPrice,
        discountPercent: discPct,
        discountAmount: discAmt,
        lineTotal: roundCurrency(lineGross - discAmt),
      };
    });

    // Deduct stock
    const updatedProducts = products.map((p) => {
      const soldQty = input.items
        .filter((i) => i.productId === p.id)
        .reduce((acc, i) => acc + i.quantity, 0);
      if (soldQty <= 0) return p;
      const newStock = Math.max(
        0,
        Math.round((p.stock - soldQty + Number.EPSILON) * 1000) / 1000
      );
      return { ...p, stock: newStock, updatedAt: nowIso };
    });
    writeJson(STORAGE_KEYS.PRODUCTS, updatedProducts);

    // Loyalty customer update
    let customerName = 'Walk-in Customer';
    let loyaltyPointsEarned = 0;
    if (input.customerId) {
      const cIdx = customers.findIndex((c) => c.id === input.customerId);
      if (cIdx !== -1) {
        customerName = customers[cIdx].name;
        const rate = Math.max(1, settings.loyaltyPointsRate || 100);
        loyaltyPointsEarned = Math.floor(totals.grandTotal / rate);
        const nextCustomers = [...customers];
        nextCustomers[cIdx] = {
          ...customers[cIdx],
          loyaltyPoints: customers[cIdx].loyaltyPoints + loyaltyPointsEarned,
          updatedAt: nowIso,
        };
        writeJson(STORAGE_KEYS.CUSTOMERS, nextCustomers);
      }
    }

    const invoiceNumber = generateInvoiceNumber(sales, now);
    const sale: Sale = {
      id: generateId('sale'),
      shopId: settings.shopId || DEFAULT_SHOP_ID,
      invoiceNumber,
      items: saleItems,
      subtotal: totals.grossSubtotal,
      itemDiscountTotal: totals.itemDiscountTotal,
      billDiscountType: input.billDiscountType,
      billDiscountValue: input.billDiscountValue,
      billDiscountAmount: totals.billDiscountAmount,
      totalDiscount: totals.totalDiscount,
      taxPercent: settings.taxPercent,
      taxAmount: totals.taxAmount,
      grandTotal: totals.grandTotal,
      totalCost: totals.totalCost,
      estimatedProfit: totals.estimatedProfit,
      payment: input.payment,
      customerId: input.customerId,
      customerName,
      loyaltyPointsEarned,
      cashierId: input.actor.userId,
      cashierName: input.actor.userName,
      status: 'completed',
      createdAt: nowIso,
    };

    writeJson(STORAGE_KEYS.SALES, [sale, ...sales]);

    this.addAuditLog({
      ...input.actor,
      action: 'SALE_COMPLETED',
      details: `Completed ${invoiceNumber} (${input.payment.method.toUpperCase()}) for ${customerName} — Total: ${settings.currencySymbol} ${totals.grandTotal.toFixed(2)}`,
      authorizedBy: input.overrideAuthorizedBy,
    });

    return sale;
  },

  refundSale(saleId: string, actor: ActorInfo, reason: string): Sale | null {
    const sales = this.getSales();
    const idx = sales.findIndex((s) => s.id === saleId);
    if (idx === -1 || sales[idx].status === 'refunded') return null;

    const nowIso = new Date().toISOString();
    const target = sales[idx];

    // Restore stock
    const products = this.getProducts();
    const updatedProducts = products.map((p) => {
      const returnedQty = target.items
        .filter((i) => i.productId === p.id)
        .reduce((acc, i) => acc + i.quantity, 0);
      if (returnedQty <= 0) return p;
      return {
        ...p,
        stock: Math.round((p.stock + returnedQty + Number.EPSILON) * 1000) / 1000,
        updatedAt: nowIso,
      };
    });
    writeJson(STORAGE_KEYS.PRODUCTS, updatedProducts);

    // Deduct loyalty points if earned
    if (target.customerId && target.loyaltyPointsEarned > 0) {
      const customers = this.getCustomers();
      const cIdx = customers.findIndex((c) => c.id === target.customerId);
      if (cIdx !== -1) {
        const nextCustomers = [...customers];
        nextCustomers[cIdx] = {
          ...customers[cIdx],
          loyaltyPoints: Math.max(
            0,
            customers[cIdx].loyaltyPoints - target.loyaltyPointsEarned
          ),
          updatedAt: nowIso,
        };
        writeJson(STORAGE_KEYS.CUSTOMERS, nextCustomers);
      }
    }

    const refundedSale: Sale = {
      ...target,
      status: 'refunded',
      refundReason: reason || 'Customer return',
      refundedAt: nowIso,
      refundedBy: actor.userName,
    };
    const nextSales = [...sales];
    nextSales[idx] = refundedSale;
    writeJson(STORAGE_KEYS.SALES, nextSales);

    this.addAuditLog({
      ...actor,
      action: 'REFUND_SALE',
      details: `Refunded invoice ${target.invoiceNumber} (Rs. ${target.grandTotal.toFixed(2)}) — Reason: ${reason || 'Customer return'}`,
    });

    return refundedSale;
  },

  // Held Bills
  getHeldBills(): HeldBill[] {
    this.ensureInitialized();
    return readJson<HeldBill[]>(STORAGE_KEYS.HELD_BILLS, []);
  },

  holdBill(
    bill: Omit<HeldBill, 'id' | 'shopId' | 'createdAt'>,
    actor: ActorInfo
  ): HeldBill {
    const bills = this.getHeldBills();
    const created: HeldBill = {
      ...bill,
      id: generateId('hold'),
      shopId: DEFAULT_SHOP_ID,
      createdAt: new Date().toISOString(),
    };
    writeJson(STORAGE_KEYS.HELD_BILLS, [created, ...bills]);
    this.addAuditLog({
      ...actor,
      action: 'HOLD_BILL',
      details: `Held bill "${created.note || created.customerName}" with ${created.items.length} line item(s)`,
    });
    return created;
  },

  deleteHeldBill(billId: string, actor: ActorInfo, isRecall = false): boolean {
    const bills = this.getHeldBills();
    const target = bills.find((b) => b.id === billId);
    if (!target) return false;
    writeJson(
      STORAGE_KEYS.HELD_BILLS,
      bills.filter((b) => b.id !== billId)
    );
    this.addAuditLog({
      ...actor,
      action: isRecall ? 'RECALL_BILL' : 'DELETE_HELD_BILL',
      details: `${isRecall ? 'Recalled' : 'Discarded'} held bill "${target.note || target.customerName}"`,
    });
    return true;
  },

  // Customers
  getCustomers(): Customer[] {
    this.ensureInitialized();
    return readJson<Customer[]>(STORAGE_KEYS.CUSTOMERS, []);
  },

  saveCustomer(
    input: Omit<Customer, 'id' | 'shopId' | 'createdAt' | 'updatedAt'> & { id?: string },
    actor: ActorInfo
  ): Customer {
    const customers = this.getCustomers();
    const nowIso = new Date().toISOString();

    if (input.id) {
      const idx = customers.findIndex((c) => c.id === input.id);
      if (idx !== -1) {
        const updated: Customer = {
          ...customers[idx],
          ...input,
          id: customers[idx].id,
          updatedAt: nowIso,
        };
        const next = [...customers];
        next[idx] = updated;
        writeJson(STORAGE_KEYS.CUSTOMERS, next);
        this.addAuditLog({
          ...actor,
          action: 'CUSTOMER_UPDATE',
          details: `Updated customer ${updated.name} (${updated.phone})`,
        });
        return updated;
      }
    }

    const created: Customer = {
      ...input,
      id: generateId('cust'),
      shopId: DEFAULT_SHOP_ID,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    writeJson(STORAGE_KEYS.CUSTOMERS, [created, ...customers]);
    this.addAuditLog({
      ...actor,
      action: 'CUSTOMER_CREATE',
      details: `Added customer ${created.name} (${created.phone})`,
    });
    return created;
  },

  // Users
  getUsers(): User[] {
    this.ensureInitialized();
    return readJson<User[]>(STORAGE_KEYS.USERS, []);
  },

  saveUser(
    input: Omit<User, 'id' | 'shopId' | 'createdAt' | 'updatedAt'> & { id?: string },
    actor: ActorInfo
  ): User {
    const users = this.getUsers();
    const nowIso = new Date().toISOString();

    if (input.id) {
      const idx = users.findIndex((u) => u.id === input.id);
      if (idx !== -1) {
        const updated: User = {
          ...users[idx],
          ...input,
          id: users[idx].id,
          updatedAt: nowIso,
        };
        const next = [...users];
        next[idx] = updated;
        writeJson(STORAGE_KEYS.USERS, next);
        this.addAuditLog({
          ...actor,
          action: 'USER_UPDATE',
          details: `Updated user ${updated.username} (${updated.role}) — Active: ${updated.active}`,
        });
        return updated;
      }
    }

    const created: User = {
      ...input,
      id: generateId('usr'),
      shopId: DEFAULT_SHOP_ID,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    writeJson(STORAGE_KEYS.USERS, [...users, created]);
    this.addAuditLog({
      ...actor,
      action: 'USER_CREATE',
      details: `Created user ${created.username} (${created.role})`,
    });
    return created;
  },

  deleteUser(userId: string, actor: ActorInfo): boolean {
    const users = this.getUsers();
    const target = users.find((u) => u.id === userId);
    if (!target) return false;
    writeJson(
      STORAGE_KEYS.USERS,
      users.filter((u) => u.id !== userId)
    );
    this.addAuditLog({
      ...actor,
      action: 'USER_DELETE',
      details: `Removed user ${target.username} (${target.role})`,
    });
    return true;
  },

  // Audit Logs
  getAuditLogs(): AuditLog[] {
    this.ensureInitialized();
    return readJson<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, []);
  },

  addAuditLog(params: {
    userId: string;
    userName: string;
    userRole: UserRole;
    action: AuditActionType;
    details: string;
    authorizedBy?: string;
  }): AuditLog {
    const logs = readJson<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, []);
    const entry: AuditLog = {
      id: generateId('log'),
      shopId: DEFAULT_SHOP_ID,
      timestamp: new Date().toISOString(),
      userId: params.userId,
      userName: params.userName,
      userRole: params.userRole,
      action: params.action,
      details: params.details,
      authorizedBy: params.authorizedBy,
    };
    writeJson(STORAGE_KEYS.AUDIT_LOGS, [entry, ...logs].slice(0, 1000));
    return entry;
  },

  // Settings
  getSettings(): StoreSettings {
    this.ensureInitialized();
    const fallback = createSeedData(new Date()).settings;
    return readJson<StoreSettings>(STORAGE_KEYS.SETTINGS, fallback);
  },

  saveSettings(nextSettings: StoreSettings, actor: ActorInfo): StoreSettings {
    const updated: StoreSettings = {
      ...nextSettings,
      updatedAt: new Date().toISOString(),
    };
    writeJson(STORAGE_KEYS.SETTINGS, updated);
    this.addAuditLog({
      ...actor,
      action: 'SETTINGS_UPDATE',
      details: `Updated store settings (${updated.shopName}, Tax: ${updated.taxPercent}%, Loyalty: 1 pt / ${updated.currencySymbol} ${updated.loyaltyPointsRate})`,
    });
    return updated;
  },

  // Backup / Restore / Reset
  exportBackup(actor: ActorInfo): DatabaseBackup {
    this.ensureInitialized();
    const settings = this.getSettings();
    const backup: DatabaseBackup = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      shopId: settings.shopId,
      data: {
        products: this.getProducts(),
        sales: this.getSales(),
        heldBills: this.getHeldBills(),
        customers: this.getCustomers(),
        users: this.getUsers(),
        auditLogs: this.getAuditLogs(),
        settings,
      },
    };
    this.addAuditLog({
      ...actor,
      action: 'DATA_BACKUP',
      details: `Exported full JSON database backup (${backup.data.products.length} products, ${backup.data.sales.length} sales)`,
    });
    return backup;
  },

  restoreBackup(raw: unknown, actor: ActorInfo): { ok: boolean; error?: string } {
    if (!raw || typeof raw !== 'object') {
      return { ok: false, error: 'Invalid backup file format.' };
    }
    const candidate = raw as Partial<DatabaseBackup>;
    const d = candidate.data;
    if (
      !d ||
      !Array.isArray(d.products) ||
      !Array.isArray(d.sales) ||
      !Array.isArray(d.customers) ||
      !Array.isArray(d.users) ||
      !d.settings
    ) {
      return {
        ok: false,
        error: 'Backup JSON is missing required collections (products, sales, customers, users, settings).',
      };
    }

    writeJson(STORAGE_KEYS.PRODUCTS, d.products);
    writeJson(STORAGE_KEYS.SALES, d.sales);
    writeJson(STORAGE_KEYS.HELD_BILLS, Array.isArray(d.heldBills) ? d.heldBills : []);
    writeJson(STORAGE_KEYS.CUSTOMERS, d.customers);
    writeJson(STORAGE_KEYS.USERS, d.users);
    writeJson(STORAGE_KEYS.AUDIT_LOGS, Array.isArray(d.auditLogs) ? d.auditLogs : []);
    writeJson(STORAGE_KEYS.SETTINGS, d.settings);
    if (isBrowser()) {
      window.localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      window.localStorage.setItem(STORAGE_KEYS.PHOTO_MIGRATED, 'true');
    }

    this.addAuditLog({
      ...actor,
      action: 'DATA_RESTORE',
      details: `Restored JSON backup exported at ${candidate.exportedAt || 'unknown time'}`,
    });
    return { ok: true };
  },

  resetDemoData(actor: ActorInfo): void {
    const seed = createSeedData(new Date());
    writeJson(STORAGE_KEYS.PRODUCTS, seed.products);
    writeJson(STORAGE_KEYS.SALES, seed.sales);
    writeJson(STORAGE_KEYS.HELD_BILLS, seed.heldBills);
    writeJson(STORAGE_KEYS.CUSTOMERS, seed.customers);
    writeJson(STORAGE_KEYS.USERS, seed.users);
    writeJson(STORAGE_KEYS.AUDIT_LOGS, seed.auditLogs);
    writeJson(STORAGE_KEYS.SETTINGS, seed.settings);
    if (isBrowser()) {
      window.localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      window.localStorage.setItem(STORAGE_KEYS.PHOTO_MIGRATED, 'true');
    }
    this.addAuditLog({
      ...actor,
      action: 'DATA_RESET',
      details: 'Reset database to clean LuxeMart demo sample data',
    });
  },
};
