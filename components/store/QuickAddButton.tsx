'use client';

import React, { useState } from 'react';
import { ShoppingBag, Check } from 'lucide-react';
import { useCart } from '@/components/providers/CartProvider';

interface QuickAddButtonProps {
  productId: string;
  variantId: string;
  sku: string;
  name: string;
  variantName: string;
  price: number;
  image: string;
  className?: string;
  compact?: boolean;
}

export function QuickAddButton({
  productId,
  variantId,
  sku,
  name,
  variantName,
  price,
  image,
  className = '',
  compact = false,
}: QuickAddButtonProps) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addItem({
      productId,
      variantId,
      sku,
      name,
      variantName,
      price,
      image,
      quantity: 1,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <button
      type="button"
      onClick={handleAdd}
      aria-label={`Agregar ${name} al carrito`}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-bold uppercase tracking-wider transition cursor-pointer ${
        added
          ? 'bg-emerald-600 text-white'
          : 'bg-[#C5A46D] hover:bg-[#D4B785] text-[#0F1D30] shadow-md'
      } ${compact ? 'px-2.5 py-2 text-[10px]' : 'px-3.5 py-2.5 text-xs'} ${className}`}
    >
      {added ? (
        <>
          <Check className="w-3.5 h-3.5 shrink-0" />
          <span>Agregado</span>
        </>
      ) : (
        <>
          <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
          <span>{compact ? 'Agregar' : 'Agregar al Carrito'}</span>
        </>
      )}
    </button>
  );
}
