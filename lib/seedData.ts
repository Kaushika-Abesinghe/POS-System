import { getDefaultProductPhotoUrl } from './productImages';
import {
  AuditLog,
  Customer,
  HeldBill,
  Product,
  Sale,
  SaleItem,
  ShopId,
  StoreSettings,
  User,
} from './types';
import { roundCurrency, toLocalDateKey } from './utils';

export const DEFAULT_SHOP_ID: ShopId = 'shop_luxemart_01';

function addDaysYmd(base: Date, days: number): string {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
  return toLocalDateKey(d);
}

function isoAtOffset(base: Date, daysOffset: number, hour: number, minute: number): string {
  const d = new Date(
    base.getFullYear(),
    base.getMonth(),
    base.getDate() + daysOffset,
    hour,
    minute,
    0,
    0
  );
  return d.toISOString();
}

export function createSeedData(now: Date): {
  users: User[];
  products: Product[];
  customers: Customer[];
  sales: Sale[];
  heldBills: HeldBill[];
  auditLogs: AuditLog[];
  settings: StoreSettings;
} {
  const nowIso = now.toISOString();

  const settings: StoreSettings = {
    shopId: DEFAULT_SHOP_ID,
    shopName: 'LuxeMart Supermarket',
    address: 'No. 142, Galle Road, Colombo 03, Sri Lanka',
    phone: '+94 11 258 9400',
    currencySymbol: 'Rs.',
    taxPercent: 0,
    loyaltyPointsRate: 100,
    receiptFooter:
      'Thank you for shopping at LuxeMart! Returns accepted within 3 days with original receipt.',
    managerOverridePin: '1234',
    updatedAt: nowIso,
  };

  const users: User[] = [
    {
      id: 'usr_admin_01',
      shopId: DEFAULT_SHOP_ID,
      username: 'admin',
      password: 'admin123',
      name: 'Kavindu Perera',
      role: 'admin',
      pin: '1234',
      active: true,
      createdAt: isoAtOffset(now, -30, 8, 0),
      updatedAt: nowIso,
    },
    {
      id: 'usr_manager_01',
      shopId: DEFAULT_SHOP_ID,
      username: 'manager',
      password: 'manager123',
      name: 'Nadeesha Silva',
      role: 'manager',
      pin: '1234',
      active: true,
      createdAt: isoAtOffset(now, -30, 8, 5),
      updatedAt: nowIso,
    },
    {
      id: 'usr_cashier_01',
      shopId: DEFAULT_SHOP_ID,
      username: 'cashier',
      password: 'cashier123',
      name: 'Kasun Fernando',
      role: 'cashier',
      active: true,
      createdAt: isoAtOffset(now, -25, 9, 0),
      updatedAt: nowIso,
    },
  ];

  const baseProducts: Product[] = [
    // Groceries
    {
      id: 'prd_01',
      shopId: DEFAULT_SHOP_ID,
      name: 'Araliya Keeri Samba Rice 5kg',
      sku: 'LM-1001',
      category: 'Groceries',
      unit: 'pack',
      costPrice: 1450,
      sellingPrice: 1690,
      stock: 28,
      lowStockThreshold: 10,
      batchNo: 'B-KS2601',
      expiryDate: addDaysYmd(now, 240),
      createdAt: isoAtOffset(now, -20, 9, 0),
      updatedAt: nowIso,
    },
    {
      id: 'prd_02',
      shopId: DEFAULT_SHOP_ID,
      name: 'Prima Wheat Flour 1kg',
      sku: 'LM-1002',
      category: 'Groceries',
      unit: 'pack',
      costPrice: 195,
      sellingPrice: 245,
      stock: 46,
      lowStockThreshold: 15,
      batchNo: 'B-PF2608',
      expiryDate: addDaysYmd(now, 160),
      createdAt: isoAtOffset(now, -20, 9, 5),
      updatedAt: nowIso,
    },
    {
      id: 'prd_03',
      shopId: DEFAULT_SHOP_ID,
      name: 'Harischandra Kurakkan Noodles 400g',
      sku: 'LM-1003',
      category: 'Groceries',
      unit: 'pack',
      costPrice: 260,
      sellingPrice: 325,
      stock: 7,
      lowStockThreshold: 12,
      batchNo: 'B-HN2512',
      expiryDate: addDaysYmd(now, 120),
      createdAt: isoAtOffset(now, -18, 10, 0),
      updatedAt: nowIso,
    },
    {
      id: 'prd_04',
      shopId: DEFAULT_SHOP_ID,
      name: 'Fortune Virgin Coconut Oil 1L',
      sku: 'LM-1004',
      category: 'Groceries',
      unit: 'L',
      costPrice: 780,
      sellingPrice: 950,
      stock: 19,
      lowStockThreshold: 8,
      batchNo: 'B-CO2602',
      expiryDate: addDaysYmd(now, 300),
      createdAt: isoAtOffset(now, -18, 10, 15),
      updatedAt: nowIso,
    },
    {
      id: 'prd_05',
      shopId: DEFAULT_SHOP_ID,
      name: 'Lankasoy Chicken Flavour 90g',
      sku: 'LM-1005',
      category: 'Groceries',
      unit: 'pack',
      costPrice: 110,
      sellingPrice: 145,
      stock: 64,
      lowStockThreshold: 20,
      batchNo: 'B-LS2605',
      expiryDate: addDaysYmd(now, 210),
      createdAt: isoAtOffset(now, -15, 11, 0),
      updatedAt: nowIso,
    },

    // Dairy
    {
      id: 'prd_06',
      shopId: DEFAULT_SHOP_ID,
      name: 'Anchor Full Cream Milk Powder 400g',
      sku: 'LM-2001',
      category: 'Dairy',
      unit: 'pack',
      costPrice: 920,
      sellingPrice: 1080,
      stock: 34,
      lowStockThreshold: 10,
      batchNo: 'B-AN2603',
      expiryDate: addDaysYmd(now, 180),
      createdAt: isoAtOffset(now, -15, 11, 20),
      updatedAt: nowIso,
    },
    {
      id: 'prd_07',
      shopId: DEFAULT_SHOP_ID,
      name: 'Ambewela UHT Fresh Milk 1L',
      sku: 'LM-2002',
      category: 'Dairy',
      unit: 'L',
      costPrice: 440,
      sellingPrice: 520,
      stock: 16,
      lowStockThreshold: 10,
      batchNo: 'B-AM2611',
      expiryDate: addDaysYmd(now, 14),
      createdAt: isoAtOffset(now, -12, 8, 30),
      updatedAt: nowIso,
    },
    {
      id: 'prd_08',
      shopId: DEFAULT_SHOP_ID,
      name: 'Highland Set Yoghurt 80g',
      sku: 'LM-2003',
      category: 'Dairy',
      unit: 'pcs',
      costPrice: 62,
      sellingPrice: 85,
      stock: 8,
      lowStockThreshold: 15,
      batchNo: 'B-HY2612',
      expiryDate: addDaysYmd(now, 6),
      createdAt: isoAtOffset(now, -5, 7, 45),
      updatedAt: nowIso,
    },
    {
      id: 'prd_09',
      shopId: DEFAULT_SHOP_ID,
      name: 'Kotmale Cheddar Cheese Slices 200g',
      sku: 'LM-2004',
      category: 'Dairy',
      unit: 'pack',
      costPrice: 790,
      sellingPrice: 960,
      stock: 0,
      lowStockThreshold: 6,
      batchNo: 'B-KC2609',
      expiryDate: addDaysYmd(now, 45),
      createdAt: isoAtOffset(now, -14, 9, 30),
      updatedAt: nowIso,
    },

    // Beverages
    {
      id: 'prd_10',
      shopId: DEFAULT_SHOP_ID,
      name: 'Dilmah Premium Ceylon Tea 200g',
      sku: 'LM-3001',
      category: 'Beverages',
      unit: 'pack',
      costPrice: 540,
      sellingPrice: 680,
      stock: 25,
      lowStockThreshold: 8,
      batchNo: 'B-DT2604',
      expiryDate: addDaysYmd(now, 320),
      createdAt: isoAtOffset(now, -14, 10, 0),
      updatedAt: nowIso,
    },
    {
      id: 'prd_11',
      shopId: DEFAULT_SHOP_ID,
      name: 'Milo RTD Chocolate Malt 180ml',
      sku: 'LM-3002',
      category: 'Beverages',
      unit: 'pcs',
      costPrice: 105,
      sellingPrice: 130,
      stock: 72,
      lowStockThreshold: 24,
      batchNo: 'B-ML2610',
      expiryDate: addDaysYmd(now, 95),
      createdAt: isoAtOffset(now, -11, 14, 0),
      updatedAt: nowIso,
    },
    {
      id: 'prd_12',
      shopId: DEFAULT_SHOP_ID,
      name: 'Coca-Cola PET 1.5L',
      sku: 'LM-3003',
      category: 'Beverages',
      unit: 'pcs',
      costPrice: 320,
      sellingPrice: 400,
      stock: 38,
      lowStockThreshold: 12,
      batchNo: 'B-CC2611',
      expiryDate: addDaysYmd(now, 140),
      createdAt: isoAtOffset(now, -10, 11, 0),
      updatedAt: nowIso,
    },
    {
      id: 'prd_13',
      shopId: DEFAULT_SHOP_ID,
      name: 'Elephant House Cream Soda 1.5L',
      sku: 'LM-3004',
      category: 'Beverages',
      unit: 'pcs',
      costPrice: 295,
      sellingPrice: 370,
      stock: 5,
      lowStockThreshold: 10,
      batchNo: 'B-EH2611',
      expiryDate: addDaysYmd(now, 130),
      createdAt: isoAtOffset(now, -10, 11, 20),
      updatedAt: nowIso,
    },

    // Snacks
    {
      id: 'prd_14',
      shopId: DEFAULT_SHOP_ID,
      name: 'Munchee Super Cream Cracker 500g',
      sku: 'LM-4001',
      category: 'Snacks',
      unit: 'pack',
      costPrice: 410,
      sellingPrice: 490,
      stock: 42,
      lowStockThreshold: 12,
      batchNo: 'B-MC2610',
      expiryDate: addDaysYmd(now, 150),
      createdAt: isoAtOffset(now, -10, 12, 0),
      updatedAt: nowIso,
    },
    {
      id: 'prd_15',
      shopId: DEFAULT_SHOP_ID,
      name: 'Maliban Gold Marie 330g',
      sku: 'LM-4002',
      category: 'Snacks',
      unit: 'pack',
      costPrice: 240,
      sellingPrice: 295,
      stock: 30,
      lowStockThreshold: 10,
      batchNo: 'B-MG2609',
      expiryDate: addDaysYmd(now, 145),
      createdAt: isoAtOffset(now, -9, 13, 0),
      updatedAt: nowIso,
    },
    {
      id: 'prd_16',
      shopId: DEFAULT_SHOP_ID,
      name: 'Ritzbury Dairy Milk Chocolate 90g',
      sku: 'LM-4003',
      category: 'Snacks',
      unit: 'pcs',
      costPrice: 330,
      sellingPrice: 420,
      stock: 21,
      lowStockThreshold: 8,
      batchNo: 'B-RZ2608',
      expiryDate: addDaysYmd(now, 21),
      createdAt: isoAtOffset(now, -9, 14, 0),
      updatedAt: nowIso,
    },
    {
      id: 'prd_17',
      shopId: DEFAULT_SHOP_ID,
      name: 'Premium Roasted Cashews (Loose)',
      sku: 'LM-4004',
      category: 'Snacks',
      unit: 'g',
      costPrice: 4.5,
      sellingPrice: 6.5,
      stock: 1400,
      lowStockThreshold: 300,
      batchNo: 'B-CS2612',
      expiryDate: addDaysYmd(now, 60),
      createdAt: isoAtOffset(now, -7, 10, 0),
      updatedAt: nowIso,
    },

    // Household
    {
      id: 'prd_18',
      shopId: DEFAULT_SHOP_ID,
      name: 'Sunlight Care Laundry Soap 115g',
      sku: 'LM-5001',
      category: 'Household',
      unit: 'pcs',
      costPrice: 125,
      sellingPrice: 160,
      stock: 56,
      lowStockThreshold: 15,
      batchNo: 'B-SL2604',
      expiryDate: addDaysYmd(now, 400),
      createdAt: isoAtOffset(now, -16, 15, 0),
      updatedAt: nowIso,
    },
    {
      id: 'prd_19',
      shopId: DEFAULT_SHOP_ID,
      name: 'Dettol Antiseptic Liquid 500ml',
      sku: 'LM-5002',
      category: 'Household',
      unit: 'pcs',
      costPrice: 880,
      sellingPrice: 1120,
      stock: 17,
      lowStockThreshold: 6,
      batchNo: 'B-DT2607',
      expiryDate: addDaysYmd(now, 365),
      createdAt: isoAtOffset(now, -16, 15, 30),
      updatedAt: nowIso,
    },
    {
      id: 'prd_20',
      shopId: DEFAULT_SHOP_ID,
      name: 'Harpic Power Plus Cleaner 500ml',
      sku: 'LM-5003',
      category: 'Household',
      unit: 'pcs',
      costPrice: 470,
      sellingPrice: 590,
      stock: 22,
      lowStockThreshold: 8,
      batchNo: 'B-HP2605',
      expiryDate: addDaysYmd(now, 380),
      createdAt: isoAtOffset(now, -15, 16, 0),
      updatedAt: nowIso,
    },

    // Fresh Produce
    {
      id: 'prd_21',
      shopId: DEFAULT_SHOP_ID,
      name: 'Nuwara Eliya Fresh Carrots',
      sku: 'LM-6001',
      category: 'Fresh Produce',
      unit: 'kg',
      costPrice: 280,
      sellingPrice: 380,
      stock: 18.5,
      lowStockThreshold: 5,
      batchNo: 'B-CR2612',
      expiryDate: addDaysYmd(now, 5),
      createdAt: isoAtOffset(now, -2, 6, 30),
      updatedAt: nowIso,
    },
    {
      id: 'prd_22',
      shopId: DEFAULT_SHOP_ID,
      name: 'Farm Fresh Red Onions',
      sku: 'LM-6002',
      category: 'Fresh Produce',
      unit: 'kg',
      costPrice: 340,
      sellingPrice: 460,
      stock: 24,
      lowStockThreshold: 8,
      batchNo: 'B-RO2612',
      expiryDate: addDaysYmd(now, 22),
      createdAt: isoAtOffset(now, -3, 6, 45),
      updatedAt: nowIso,
    },
    {
      id: 'prd_23',
      shopId: DEFAULT_SHOP_ID,
      name: 'Cavendish Golden Bananas',
      sku: 'LM-6003',
      category: 'Fresh Produce',
      unit: 'kg',
      costPrice: 210,
      sellingPrice: 290,
      stock: 4.5,
      lowStockThreshold: 6,
      batchNo: 'B-BN2612',
      expiryDate: addDaysYmd(now, 4),
      createdAt: isoAtOffset(now, -2, 7, 0),
      updatedAt: nowIso,
    },
  ];

  const products: Product[] = baseProducts.map((product) => ({
    ...product,
    imageUrl: getDefaultProductPhotoUrl(product.sku),
  }));

  const customers: Customer[] = [
    {
      id: 'cust_01',
      shopId: DEFAULT_SHOP_ID,
      name: 'Dilshan Jayawardena',
      phone: '077 452 8891',
      email: 'dilshan.j@example.lk',
      loyaltyPoints: 145,
      notes: 'Regular weekend shopper, prefers organic produce',
      createdAt: isoAtOffset(now, -28, 10, 0),
      updatedAt: nowIso,
    },
    {
      id: 'cust_02',
      shopId: DEFAULT_SHOP_ID,
      name: 'Amaya Wickramasinghe',
      phone: '071 983 2210',
      email: 'amaya.w@example.lk',
      loyaltyPoints: 320,
      notes: 'VIP Gold Member',
      createdAt: isoAtOffset(now, -24, 15, 0),
      updatedAt: nowIso,
    },
    {
      id: 'cust_03',
      shopId: DEFAULT_SHOP_ID,
      name: 'Roshan Gunasekara',
      phone: '076 310 5542',
      email: 'roshan.g@example.lk',
      loyaltyPoints: 78,
      notes: 'Evening express orders',
      createdAt: isoAtOffset(now, -14, 18, 0),
      updatedAt: nowIso,
    },
  ];

  const pMap = new Map(products.map((p) => [p.id, p]));

  function buildSeedSale(params: {
    id: string;
    invoiceNumber: string;
    daysOffset: number;
    hour: number;
    minute: number;
    lines: Array<{ productId: string; qty: number; discPct?: number }>;
    billDiscountValue?: number;
    method: 'cash' | 'card' | 'split';
    cashTendered?: number;
    cardPaid?: number;
    customerId: string | null;
    cashierId: string;
    cashierName: string;
  }): Sale {
    const items: SaleItem[] = params.lines.map((line) => {
      const p = pMap.get(line.productId)!;
      const lineGross = roundCurrency(p.sellingPrice * line.qty);
      const discPct = line.discPct || 0;
      const discAmt = roundCurrency((lineGross * discPct) / 100);
      return {
        productId: p.id,
        sku: p.sku,
        name: p.name,
        unit: p.unit,
        quantity: line.qty,
        costPrice: p.costPrice,
        unitPrice: p.sellingPrice,
        discountPercent: discPct,
        discountAmount: discAmt,
        lineTotal: roundCurrency(lineGross - discAmt),
      };
    });

    const subtotal = roundCurrency(
      items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0)
    );
    const itemDiscountTotal = roundCurrency(
      items.reduce((acc, i) => acc + i.discountAmount, 0)
    );
    const billDisc = params.billDiscountValue || 0;
    const totalDiscount = roundCurrency(itemDiscountTotal + billDisc);
    const grandTotal = roundCurrency(Math.max(0, subtotal - totalDiscount));
    const totalCost = roundCurrency(
      items.reduce((acc, i) => acc + i.costPrice * i.quantity, 0)
    );
    const estimatedProfit = roundCurrency(grandTotal - totalCost);

    const cust = params.customerId
      ? customers.find((c) => c.id === params.customerId)
      : null;

    let cashAmount = 0;
    let cardAmount = 0;
    let changeGiven = 0;

    if (params.method === 'cash') {
      cashAmount = params.cashTendered ?? grandTotal;
      changeGiven = roundCurrency(Math.max(0, cashAmount - grandTotal));
    } else if (params.method === 'card') {
      cardAmount = grandTotal;
    } else {
      cardAmount = params.cardPaid ?? roundCurrency(grandTotal / 2);
      cashAmount = params.cashTendered ?? roundCurrency(grandTotal - cardAmount);
      changeGiven = roundCurrency(Math.max(0, cashAmount + cardAmount - grandTotal));
    }

    const loyaltyPointsEarned = cust ? Math.floor(grandTotal / 100) : 0;

    return {
      id: params.id,
      shopId: DEFAULT_SHOP_ID,
      invoiceNumber: params.invoiceNumber,
      items,
      subtotal,
      itemDiscountTotal,
      billDiscountType: 'fixed',
      billDiscountValue: billDisc,
      billDiscountAmount: billDisc,
      totalDiscount,
      taxPercent: 0,
      taxAmount: 0,
      grandTotal,
      totalCost,
      estimatedProfit,
      payment: {
        method: params.method,
        cashAmount,
        cardAmount,
        changeGiven,
      },
      customerId: cust ? cust.id : null,
      customerName: cust ? cust.name : 'Walk-in Customer',
      loyaltyPointsEarned,
      cashierId: params.cashierId,
      cashierName: params.cashierName,
      status: 'completed',
      createdAt: isoAtOffset(now, params.daysOffset, params.hour, params.minute),
    };
  }

  const year = now.getFullYear();
  const sales: Sale[] = [
    buildSeedSale({
      id: 'sale_seed_01',
      invoiceNumber: `INV-${year}-0001`,
      daysOffset: -5,
      hour: 10,
      minute: 18,
      lines: [
        { productId: 'prd_01', qty: 2 },
        { productId: 'prd_06', qty: 1 },
        { productId: 'prd_10', qty: 1 },
        { productId: 'prd_21', qty: 1.5 },
      ],
      method: 'card',
      customerId: 'cust_02',
      cashierId: 'usr_cashier_01',
      cashierName: 'Kasun Fernando',
    }),
    buildSeedSale({
      id: 'sale_seed_02',
      invoiceNumber: `INV-${year}-0002`,
      daysOffset: -4,
      hour: 16,
      minute: 42,
      lines: [
        { productId: 'prd_12', qty: 2 },
        { productId: 'prd_14', qty: 2 },
        { productId: 'prd_18', qty: 3 },
        { productId: 'prd_19', qty: 1 },
      ],
      billDiscountValue: 100,
      method: 'cash',
      cashTendered: 5000,
      customerId: 'cust_01',
      cashierId: 'usr_cashier_01',
      cashierName: 'Kasun Fernando',
    }),
    buildSeedSale({
      id: 'sale_seed_03',
      invoiceNumber: `INV-${year}-0003`,
      daysOffset: -2,
      hour: 11,
      minute: 15,
      lines: [
        { productId: 'prd_04', qty: 2 },
        { productId: 'prd_02', qty: 3 },
        { productId: 'prd_11', qty: 6 },
        { productId: 'prd_22', qty: 2 },
      ],
      method: 'split',
      cashTendered: 2500,
      cardPaid: 2000,
      customerId: 'cust_03',
      cashierId: 'usr_manager_01',
      cashierName: 'Nadeesha Silva',
    }),
    buildSeedSale({
      id: 'sale_seed_04',
      invoiceNumber: `INV-${year}-0004`,
      daysOffset: -1,
      hour: 17,
      minute: 30,
      lines: [
        { productId: 'prd_01', qty: 1 },
        { productId: 'prd_07', qty: 2 },
        { productId: 'prd_16', qty: 3, discPct: 5 },
        { productId: 'prd_20', qty: 2 },
      ],
      method: 'card',
      customerId: 'cust_02',
      cashierId: 'usr_cashier_01',
      cashierName: 'Kasun Fernando',
    }),
    buildSeedSale({
      id: 'sale_seed_05',
      invoiceNumber: `INV-${year}-0005`,
      daysOffset: 0,
      hour: Math.max(8, now.getHours() - 3),
      minute: 22,
      lines: [
        { productId: 'prd_06', qty: 2 },
        { productId: 'prd_14', qty: 1 },
        { productId: 'prd_15', qty: 2 },
        { productId: 'prd_21', qty: 1.2 },
      ],
      method: 'cash',
      cashTendered: 4000,
      customerId: 'cust_01',
      cashierId: 'usr_cashier_01',
      cashierName: 'Kasun Fernando',
    }),
    buildSeedSale({
      id: 'sale_seed_06',
      invoiceNumber: `INV-${year}-0006`,
      daysOffset: 0,
      hour: Math.max(9, now.getHours() - 1),
      minute: 10,
      lines: [
        { productId: 'prd_10', qty: 2 },
        { productId: 'prd_12', qty: 3 },
        { productId: 'prd_17', qty: 250 },
        { productId: 'prd_23', qty: 1.5 },
      ],
      method: 'split',
      cashTendered: 2000,
      cardPaid: 2620,
      customerId: null,
      cashierId: 'usr_manager_01',
      cashierName: 'Nadeesha Silva',
    }),
  ];

  const heldBills: HeldBill[] = [];

  const auditLogs: AuditLog[] = [
    {
      id: 'log_seed_01',
      shopId: DEFAULT_SHOP_ID,
      timestamp: isoAtOffset(now, -2, 8, 30),
      userId: 'usr_admin_01',
      userName: 'Kavindu Perera',
      userRole: 'admin',
      action: 'SETTINGS_UPDATE',
      details: 'Initialized LuxeMart POS store profile and tax configuration',
    },
    {
      id: 'log_seed_02',
      shopId: DEFAULT_SHOP_ID,
      timestamp: isoAtOffset(now, -1, 14, 15),
      userId: 'usr_manager_01',
      userName: 'Nadeesha Silva',
      userRole: 'manager',
      action: 'STOCK_ADJUST',
      details: 'Restocked Ambewela UHT Fresh Milk 1L (+12 L) — Morning delivery batch B-AM2611',
    },
    {
      id: 'log_seed_03',
      shopId: DEFAULT_SHOP_ID,
      timestamp: isoAtOffset(now, 0, Math.max(8, now.getHours() - 3), 22),
      userId: 'usr_cashier_01',
      userName: 'Kasun Fernando',
      userRole: 'cashier',
      action: 'SALE_COMPLETED',
      details: `Completed sale INV-${year}-0005 for Dilshan Jayawardena`,
    },
  ];

  return {
    users,
    products,
    customers,
    sales,
    heldBills,
    auditLogs,
    settings,
  };
}
