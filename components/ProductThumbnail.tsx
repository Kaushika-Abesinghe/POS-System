'use client';

import React, { useState } from 'react';
import { getDefaultProductSvgDataUri } from '@/lib/productImages';
import { ProductCategory } from '@/lib/types';

interface ProductThumbnailProps {
  name: string;
  sku: string;
  category: ProductCategory;
  imageUrl?: string;
  className?: string;
}

export function ProductThumbnail({
  name,
  sku,
  category,
  imageUrl,
  className = 'h-12 w-12 rounded-xl',
}: ProductThumbnailProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const fallbackSrc = getDefaultProductSvgDataUri(sku, category);
  const effectiveSrc =
    imageUrl && imageUrl.trim() && imageUrl !== failedSrc
      ? imageUrl
      : fallbackSrc;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={effectiveSrc}
      alt={name}
      loading="lazy"
      onError={() => {
        if (imageUrl && effectiveSrc === imageUrl) {
          setFailedSrc(imageUrl);
        }
      }}
      className={`shrink-0 object-cover border border-slate-200/70 bg-slate-50 dark:border-slate-700/70 dark:bg-slate-800 ${className}`}
    />
  );
}
