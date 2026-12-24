import { ProductCategory } from './types';

interface ArtworkSpec {
  bg1: string;
  bg2: string;
  accent: string;
  iconSvg: string;
}

const SKU_ARTWORK: Record<string, ArtworkSpec> = {
  'LM-1001': {
    // Keeri Samba Rice
    bg1: '#FEF3C7',
    bg2: '#FDE68A',
    accent: '#B45309',
    iconSvg:
      '<rect x="34" y="24" width="52" height="72" rx="10" fill="#FFFBEB" stroke="#B45309" stroke-width="4"/><path d="M40 34h40" stroke="#D97706" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="62" r="14" fill="#FDE68A" stroke="#B45309" stroke-width="3"/><path d="M54 64c4-8 8-8 12 0" fill="none" stroke="#92400E" stroke-width="3" stroke-linecap="round"/>',
  },
  'LM-1002': {
    // Wheat Flour
    bg1: '#FFEDD5',
    bg2: '#FED7AA',
    accent: '#C2410C',
    iconSvg:
      '<path d="M38 30h44l6 62H32l6-62Z" fill="#FFF7ED" stroke="#C2410C" stroke-width="4" stroke-linejoin="round"/><path d="M44 46h32M48 58h24" stroke="#EA580C" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="74" r="7" fill="#FDBA74"/>',
  },
  'LM-1003': {
    // Kurakkan Noodles
    bg1: '#FEE2E2',
    bg2: '#FECACA',
    accent: '#B91C1C',
    iconSvg:
      '<rect x="26" y="34" width="68" height="52" rx="10" fill="#FEF2F2" stroke="#B91C1C" stroke-width="4"/><path d="M36 52c8-8 16 8 24 0s16 8 24 0M36 66c8-8 16 8 24 0s16 8 24 0" fill="none" stroke="#DC2626" stroke-width="3.5" stroke-linecap="round"/>',
  },
  'LM-1004': {
    // Coconut Oil
    bg1: '#FEF9C3',
    bg2: '#FEF08A',
    accent: '#A16207',
    iconSvg:
      '<rect x="50" y="20" width="20" height="12" rx="3" fill="#CA8A04"/><path d="M44 36h32l6 16v42a8 8 0 0 1-8 8H46a8 8 0 0 1-8-8V52l6-16Z" fill="#FEF08A" stroke="#A16207" stroke-width="4"/><circle cx="60" cy="68" r="10" fill="#FFFFFF" stroke="#CA8A04" stroke-width="3"/>',
  },
  'LM-1005': {
    // Lankasoy
    bg1: '#FCE7F3',
    bg2: '#FBCFE8',
    accent: '#BE185D',
    iconSvg:
      '<rect x="30" y="28" width="60" height="64" rx="8" fill="#FDF2F8" stroke="#BE185D" stroke-width="4"/><circle cx="52" cy="58" r="8" fill="#F472B6"/><circle cx="68" cy="54" r="7" fill="#EC4899"/><circle cx="60" cy="70" r="8" fill="#DB2777"/>',
  },
  'LM-2001': {
    // Anchor Milk Powder
    bg1: '#DBEAFE',
    bg2: '#BFDBFE',
    accent: '#1D4ED8',
    iconSvg:
      '<rect x="32" y="28" width="56" height="66" rx="10" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="4"/><rect x="30" y="22" width="60" height="10" rx="4" fill="#F59E0B" stroke="#1D4ED8" stroke-width="3"/><circle cx="60" cy="62" r="14" fill="#FDE047" stroke="#1D4ED8" stroke-width="3"/>',
  },
  'LM-2002': {
    // Fresh Milk 1L
    bg1: '#E0F2FE',
    bg2: '#BAE6FD',
    accent: '#0369A1',
    iconSvg:
      '<path d="M40 38l20-16 20 16v56a6 6 0 0 1-6 6H46a6 6 0 0 1-6-6V38Z" fill="#FFFFFF" stroke="#0369A1" stroke-width="4" stroke-linejoin="round"/><path d="M40 46h40" stroke="#0284C7" stroke-width="4"/><circle cx="60" cy="70" r="10" fill="#38BDF8"/>',
  },
  'LM-2003': {
    // Set Yoghurt
    bg1: '#FCE7F3',
    bg2: '#E0E7FF',
    accent: '#4338CA',
    iconSvg:
      '<path d="M32 42h56l-8 48H40l-8-48Z" fill="#FFFFFF" stroke="#4338CA" stroke-width="4" stroke-linejoin="round"/><rect x="28" y="34" width="64" height="10" rx="5" fill="#818CF8" stroke="#4338CA" stroke-width="3"/><circle cx="60" cy="66" r="8" fill="#F472B6"/>',
  },
  'LM-2004': {
    // Cheddar Cheese
    bg1: '#FEF3C7',
    bg2: '#FDE047',
    accent: '#B45309',
    iconSvg:
      '<path d="M24 72L86 38l10 38H24Z" fill="#FACC15" stroke="#B45309" stroke-width="4" stroke-linejoin="round"/><circle cx="52" cy="66" r="5" fill="#FEF9C3"/><circle cx="72" cy="60" r="6" fill="#FEF9C3"/><circle cx="76" cy="71" r="3.5" fill="#FEF9C3"/>',
  },
  'LM-3001': {
    // Dilmah Tea
    bg1: '#D1FAE5',
    bg2: '#A7F3D0',
    accent: '#047857',
    iconSvg:
      '<rect x="28" y="30" width="64" height="62" rx="8" fill="#ECFDF5" stroke="#047857" stroke-width="4"/><path d="M60 44c12 8 14 22 0 32-14-10-12-24 0-32Z" fill="#10B981" stroke="#047857" stroke-width="3"/>',
  },
  'LM-3002': {
    // Milo RTD
    bg1: '#DCFCE7',
    bg2: '#86EFAC',
    accent: '#15803D',
    iconSvg:
      '<rect x="38" y="32" width="44" height="62" rx="6" fill="#16A34A" stroke="#14532D" stroke-width="4"/><path d="M68 18v14" stroke="#14532D" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="64" r="12" fill="#FEF08A"/>',
  },
  'LM-3003': {
    // Coca-Cola 1.5L
    bg1: '#FEE2E2',
    bg2: '#FCA5A5',
    accent: '#B91C1C',
    iconSvg:
      '<rect x="52" y="16" width="16" height="10" rx="3" fill="#DC2626"/><path d="M48 26h24l4 20c4 14 4 28 0 46a8 8 0 0 1-8 8H52a8 8 0 0 1-8-8c-4-18-4-32 0-46l4-20Z" fill="#7F1D1D" stroke="#B91C1C" stroke-width="3"/><rect x="44" y="54" width="32" height="18" rx="2" fill="#DC2626"/>',
  },
  'LM-3004': {
    // Cream Soda
    bg1: '#D1FAE5',
    bg2: '#6EE7B7',
    accent: '#059669',
    iconSvg:
      '<rect x="52" y="16" width="16" height="10" rx="3" fill="#059669"/><path d="M48 26h24l4 20c4 14 4 28 0 46a8 8 0 0 1-8 8H52a8 8 0 0 1-8-8c-4-18-4-32 0-46l4-20Z" fill="#A7F3D0" stroke="#047857" stroke-width="3.5"/><rect x="44" y="54" width="32" height="18" rx="2" fill="#10B981"/>',
  },
  'LM-4001': {
    // Cream Cracker
    bg1: '#FEF3C7',
    bg2: '#FCD34D',
    accent: '#B45309',
    iconSvg:
      '<rect x="26" y="34" width="68" height="52" rx="10" fill="#DC2626" stroke="#991B1B" stroke-width="4"/><rect x="38" y="44" width="44" height="32" rx="4" fill="#FEF3C7"/><circle cx="52" cy="56" r="2.5" fill="#B45309"/><circle cx="68" cy="56" r="2.5" fill="#B45309"/><circle cx="60" cy="66" r="2.5" fill="#B45309"/>',
  },
  'LM-4002': {
    // Gold Marie
    bg1: '#FEF9C3',
    bg2: '#FDE047',
    accent: '#A16207',
    iconSvg:
      '<circle cx="52" cy="62" r="22" fill="#FDE68A" stroke="#B45309" stroke-width="4"/><circle cx="70" cy="56" r="20" fill="#FEF08A" stroke="#B45309" stroke-width="4"/><circle cx="70" cy="56" r="10" fill="none" stroke="#D97706" stroke-dasharray="3 3" stroke-width="2.5"/>',
  },
  'LM-4003': {
    // Chocolate Bar
    bg1: '#EDE9FE',
    bg2: '#DDD6FE',
    accent: '#6D28D9',
    iconSvg:
      '<rect x="32" y="24" width="56" height="72" rx="8" fill="#581C87" stroke="#4C1D95" stroke-width="4"/><rect x="38" y="30" width="44" height="34" rx="4" fill="#78350F"/><path d="M38 47h44M60 30v34" stroke="#451A03" stroke-width="3"/>',
  },
  'LM-4004': {
    // Roasted Cashews
    bg1: '#FFEDD5',
    bg2: '#FDBA74',
    accent: '#9A3412',
    iconSvg:
      '<path d="M44 48c0-14 22-22 30-10 6 10-8 14-12 22-4 8 6 18-6 24-12 6-12-18-12-36Z" fill="#FDE68A" stroke="#9A3412" stroke-width="4"/>',
  },
  'LM-5001': {
    // Sunlight Soap
    bg1: '#FEF9C3',
    bg2: '#FDE047',
    accent: '#CA8A04',
    iconSvg:
      '<rect x="26" y="40" width="68" height="42" rx="14" fill="#FACC15" stroke="#A16207" stroke-width="4"/><circle cx="84" cy="34" r="6" fill="#FFFFFF" stroke="#38BDF8" stroke-width="2.5"/><circle cx="94" cy="46" r="4" fill="#FFFFFF" stroke="#38BDF8" stroke-width="2"/>',
  },
  'LM-5002': {
    // Dettol Antiseptic
    bg1: '#ECFDF5',
    bg2: '#A7F3D0',
    accent: '#065F46',
    iconSvg:
      '<rect x="50" y="18" width="20" height="12" rx="3" fill="#047857"/><rect x="38" y="30" width="44" height="66" rx="10" fill="#B45309" stroke="#78350F" stroke-width="4"/><path d="M60 50v24M48 62h24" stroke="#ECFDF5" stroke-width="5" stroke-linecap="round"/>',
  },
  'LM-5003': {
    // Harpic Cleaner
    bg1: '#DBEAFE',
    bg2: '#93C5FD',
    accent: '#1E40AF',
    iconSvg:
      '<path d="M54 18h14l4 12-12 4-6-16Z" fill="#DC2626"/><path d="M40 36h40l6 56a6 6 0 0 1-6 6H40a6 6 0 0 1-6-6l6-56Z" fill="#1D4ED8" stroke="#1E3A8A" stroke-width="4"/><rect x="46" y="54" width="28" height="24" rx="4" fill="#FFFFFF"/>',
  },
  'LM-6001': {
    // Carrots
    bg1: '#FFEDD5',
    bg2: '#FED7AA',
    accent: '#EA580C',
    iconSvg:
      '<path d="M58 34c-6-12-16-14-18-6 10-2 14 2 18 6Zm4 0c6-12 16-14 18-6-10-2-14 2-18 6Z" fill="#16A34A"/><path d="M44 40c0-6 32-6 32 0L60 98 44 40Z" fill="#F97316" stroke="#C2410C" stroke-width="4" stroke-linejoin="round"/>',
  },
  'LM-6002': {
    // Red Onions
    bg1: '#FAE8FF',
    bg2: '#F5D0FE',
    accent: '#86198F',
    iconSvg:
      '<path d="M60 22c4 10 24 20 24 44a24 24 0 1 1-48 0c0-24 20-34 24-44Z" fill="#C026D3" stroke="#86198F" stroke-width="4"/><path d="M60 24c0 18-8 38-8 60M60 24c0 18 8 38 8 60" fill="none" stroke="#F0ABFC" stroke-width="2.5"/>',
  },
  'LM-6003': {
    // Bananas
    bg1: '#FEF9C3',
    bg2: '#FEF08A',
    accent: '#A16207',
    iconSvg:
      '<path d="M32 76c24 8 50-10 56-44 4 22-8 54-36 58-12 2-20-6-20-14Z" fill="#FACC15" stroke="#A16207" stroke-width="4" stroke-linejoin="round"/><path d="M26 62c20 6 42-10 48-38" fill="none" stroke="#EAB308" stroke-width="8" stroke-linecap="round"/>',
  },
};

const CATEGORY_ARTWORK: Record<ProductCategory, ArtworkSpec> = {
  Groceries: {
    bg1: '#FEF3C7',
    bg2: '#FDE68A',
    accent: '#B45309',
    iconSvg:
      '<rect x="34" y="28" width="52" height="64" rx="10" fill="#FFFBEB" stroke="#B45309" stroke-width="4"/><path d="M44 48h32M44 64h22" stroke="#D97706" stroke-width="4" stroke-linecap="round"/>',
  },
  Dairy: {
    bg1: '#E0F2FE',
    bg2: '#BAE6FD',
    accent: '#0369A1',
    iconSvg:
      '<path d="M40 38l20-16 20 16v56H40V38Z" fill="#FFFFFF" stroke="#0369A1" stroke-width="4" stroke-linejoin="round"/><circle cx="60" cy="68" r="9" fill="#38BDF8"/>',
  },
  Beverages: {
    bg1: '#DCFCE7',
    bg2: '#A7F3D0',
    accent: '#047857',
    iconSvg:
      '<rect x="52" y="18" width="16" height="10" rx="3" fill="#059669"/><path d="M46 28h28l6 24v40a6 6 0 0 1-6 6H46a6 6 0 0 1-6-6V52l6-24Z" fill="#ECFDF5" stroke="#047857" stroke-width="4"/>',
  },
  Snacks: {
    bg1: '#FEF9C3',
    bg2: '#FDE047',
    accent: '#A16207',
    iconSvg:
      '<rect x="28" y="34" width="64" height="52" rx="12" fill="#FFFBEB" stroke="#A16207" stroke-width="4"/><circle cx="60" cy="60" r="12" fill="#FBBF24"/>',
  },
  Household: {
    bg1: '#DBEAFE',
    bg2: '#BFDBFE',
    accent: '#1D4ED8',
    iconSvg:
      '<rect x="38" y="32" width="44" height="62" rx="10" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="4"/><path d="M52 20h16v12H52z" fill="#60A5FA" stroke="#1D4ED8" stroke-width="3"/>',
  },
  'Fresh Produce': {
    bg1: '#DCFCE7',
    bg2: '#BBF7D0',
    accent: '#15803D',
    iconSvg:
      '<circle cx="60" cy="64" r="24" fill="#4ADE80" stroke="#15803D" stroke-width="4"/><path d="M60 40c4-12 16-14 20-8-8 8-14 10-20 8Z" fill="#16A34A"/>',
  },
};

export const DEFAULT_PRODUCT_PHOTO_BY_SKU: Record<string, string> = {
  'LM-1001': '/images/products/lm-1001.jpg',
  'LM-1002': '/images/products/lm-1002.jpg',
  'LM-1003': '/images/products/lm-1003.jpg',
  'LM-1004': '/images/products/lm-1004.jpg',
  'LM-1005': '/images/products/lm-1005.jpg',
  'LM-2001': '/images/products/lm-2001.jpg',
  'LM-2002': '/images/products/lm-2002.jpg',
  'LM-2003': '/images/products/lm-2003.jpg',
  'LM-2004': '/images/products/lm-2004.jpg',
  'LM-3001': '/images/products/lm-3001.jpg',
  'LM-3002': '/images/products/lm-3002.jpg',
  'LM-3003': '/images/products/lm-3003.jpg',
  'LM-3004': '/images/products/lm-3004.jpg',
  'LM-4001': '/images/products/lm-4001.jpg',
  'LM-4002': '/images/products/lm-4002.jpg',
  'LM-4003': '/images/products/lm-4003.jpg',
  'LM-4004': '/images/products/lm-4004.jpg',
  'LM-5001': '/images/products/lm-5001.jpg',
  'LM-5002': '/images/products/lm-5002.jpg',
  'LM-5003': '/images/products/lm-5003.jpg',
  'LM-6001': '/images/products/lm-6001.jpg',
  'LM-6002': '/images/products/lm-6002.jpg',
  'LM-6003': '/images/products/lm-6003.jpg',
};

/** Return the local example product photo path for a seeded SKU, if one exists. */
export function getDefaultProductPhotoUrl(sku: string): string | undefined {
  return DEFAULT_PRODUCT_PHOTO_BY_SKU[sku.trim().toUpperCase()];
}

export function getDefaultProductSvgDataUri(
  sku: string,
  category: ProductCategory
): string {
  const spec = SKU_ARTWORK[sku.toUpperCase()] || CATEGORY_ARTWORK[category] || CATEGORY_ARTWORK.Groceries;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${spec.bg1}"/><stop offset="100%" stop-color="${spec.bg2}"/></linearGradient></defs><rect width="120" height="120" rx="22" fill="url(#g)"/>${spec.iconSvg}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export async function compressImageFile(
  file: File,
  maxSize = 240
): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to load image'));
    };
    img.src = objectUrl;
  });
}
