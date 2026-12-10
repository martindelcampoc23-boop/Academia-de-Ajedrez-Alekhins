'use client';

import React from 'react';
import { useLocaleCurrency } from '@/components/providers/LocaleCurrencyProvider';

interface PriceDisplayProps {
  priceMxn: number;
  compareAtPriceMxn?: number | null;
  showSavings?: boolean;
  priceClassName?: string;
}

export function PriceDisplay({
  priceMxn,
  compareAtPriceMxn,
  showSavings = false,
  priceClassName = 'text-base font-extrabold text-[#C5A46D]',
}: PriceDisplayProps) {
  const { formatPrice } = useLocaleCurrency();

  const hasDiscount = Boolean(compareAtPriceMxn && compareAtPriceMxn > priceMxn);
  const savingsMxn = hasDiscount && compareAtPriceMxn ? compareAtPriceMxn - priceMxn : 0;

  return (
    <div>
      <div className="flex items-baseline gap-1.5 flex-wrap">
        <span className={priceClassName}>{formatPrice(priceMxn)}</span>
        {hasDiscount && compareAtPriceMxn && (
          <span className="text-xs text-[#9CA3AF] line-through">{formatPrice(compareAtPriceMxn)}</span>
        )}
      </div>
      {showSavings && hasDiscount && savingsMxn > 0 && (
        <span className="text-[10px] text-emerald-400 font-semibold block">
          Ahorras {formatPrice(savingsMxn)}
        </span>
      )}
    </div>
  );
}

