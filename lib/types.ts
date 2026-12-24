export type ShopId = string;

export type UserRole = 'admin' | 'manager' | 'cashier';

export interface User {
  id: string;
  shopId: ShopId;
  username: string;
  password: string;
  name: string;
  role: UserRole;
  pin?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type SessionUser = Omit<User, 'password'>;

export type ProductCategory =
  | 'Groceries'
  | 'Dairy'
  | 'Beverages'
  | 'Snacks'
  | 'Household'
  | 'Fresh Produce';

export type ProductUnit = 'pcs' | 'kg' | 'g' | 'L' | 'pack';

export interface Product {
  id: string;
  shopId: ShopId;
  name: string;
  sku: string;
  category: ProductCategory;
  unit: ProductUnit;
  costPrice: number;
  sellingPrice: number;
  stock: number;
  lowStockThreshold: number;
  batchNo: string;
  expiryDate: string; // YYYY-MM-DD or ''
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type DiscountType = 'fixed' | 'percent';

export interface CartItem {
  productId: string;
  sku: string;
  name: string;
  unit: ProductUnit;
  costPrice: number;
  unitPrice: number;
  quantity: number;
  maxStock: number;
  discountPercent: number; // 0 - 100
}

export type PaymentMethod = 'cash' | 'card' | 'split';

export interface PaymentBreakdown {
  method: PaymentMethod;
  cashAmount: number; // Tendered cash for cash/split
  cardAmount: number;
  changeGiven: number;
}

export interface SaleItem {
  productId: string;
  sku: string;
  name: string;
  unit: ProductUnit;
  quantity: number;
  costPrice: number;
  unitPrice: number;
  discountPercent: number;
  discountAmount: number;
  lineTotal: number;
}

export type SaleStatus = 'completed' | 'refunded';

export interface Sale {
  id: string;
  shopId: ShopId;
  invoiceNumber: string;
  items: SaleItem[];
  subtotal: number;
  itemDiscountTotal: number;
  billDiscountType: DiscountType;
  billDiscountValue: number;
  billDiscountAmount: number;
  totalDiscount: number;
  taxPercent: number;
  taxAmount: number;
  grandTotal: number;
  totalCost: number;
  estimatedProfit: number;
  payment: PaymentBreakdown;
  customerId: string | null;
  customerName: string;
  loyaltyPointsEarned: number;
  cashierId: string;
  cashierName: string;
  status: SaleStatus;
  refundReason?: string;
  refundedAt?: string;
  refundedBy?: string;
  createdAt: string;
}

export interface HeldBill {
  id: string;
  shopId: ShopId;
  note: string;
  customerId: string | null;
  customerName: string;
  items: CartItem[];
  billDiscountType: DiscountType;
  billDiscountValue: number;
  cashierId: string;
  cashierName: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  shopId: ShopId;
  name: string;
  phone: string;
  email: string;
  loyaltyPoints: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type AuditActionType =
  | 'LOGIN'
  | 'LOGOUT'
  | 'SALE_COMPLETED'
  | 'HOLD_BILL'
  | 'RECALL_BILL'
  | 'DELETE_HELD_BILL'
  | 'CLEAR_CART'
  | 'REMOVE_CART_ITEM'
  | 'DISCOUNT_OVERRIDE'
  | 'PIN_OVERRIDE'
  | 'REFUND_SALE'
  | 'PRODUCT_CREATE'
  | 'PRODUCT_UPDATE'
  | 'PRODUCT_DELETE'
  | 'STOCK_ADJUST'
  | 'CUSTOMER_CREATE'
  | 'CUSTOMER_UPDATE'
  | 'USER_CREATE'
  | 'USER_UPDATE'
  | 'USER_DELETE'
  | 'SETTINGS_UPDATE'
  | 'DATA_BACKUP'
  | 'DATA_RESTORE'
  | 'DATA_RESET';

export interface AuditLog {
  id: string;
  shopId: ShopId;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: AuditActionType;
  details: string;
  authorizedBy?: string;
}

export interface StoreSettings {
  shopId: ShopId;
  shopName: string;
  address: string;
  phone: string;
  currencySymbol: string;
  taxPercent: number;
  loyaltyPointsRate: number; // Rs. per 1 point (e.g., 100 => 1 pt per Rs. 100)
  receiptFooter: string;
  managerOverridePin: string;
  updatedAt: string;
}

export type ThemeMode = 'light' | 'dark';

export interface DatabaseBackup {
  version: string;
  exportedAt: string;
  shopId: ShopId;
  data: {
    products: Product[];
    sales: Sale[];
    heldBills: HeldBill[];
    customers: Customer[];
    users: User[];
    auditLogs: AuditLog[];
    settings: StoreSettings;
  };
}

export interface CartTotals {
  grossSubtotal: number;
  itemDiscountTotal: number;
  afterItemDiscount: number;
  billDiscountAmount: number;
  totalDiscount: number;
  effectiveBillDiscountPercent: number;
  taxableAmount: number;
  taxAmount: number;
  grandTotal: number;
  totalCost: number;
  estimatedProfit: number;
}
