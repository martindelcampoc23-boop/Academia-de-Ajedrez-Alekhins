'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';

interface StoreFilterBarProps {
  initialSort?: string;
  initialQuery?: string;
  totalCount: number;
}

export function StoreFilterBar({
  initialSort = 'popular',
  initialQuery = '',
  totalCount,
}: StoreFilterBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState(initialSort);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setSort(initialSort);
  }, [initialSort]);

  const navigateWithParams = (nextQ: string, nextSort: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (nextQ.trim()) {
      params.set('q', nextQ.trim());
    } else {
      params.delete('q');
    }
    if (nextSort && nextSort !== 'popular') {
      params.set('orden', nextSort);
    } else {
      params.delete('orden');
    }
    const qs = params.toString();
    router.push(qs ? `/tienda?${qs}` : '/tienda');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateWithParams(query, sort);
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSort(val);
    navigateWithParams(query, val);
  };

  const handleClearSearch = () => {
    setQuery('');
    navigateWithParams('', sort);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
      {/* Buscador en Tienda */}
      <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
        <Search className="w-4 h-4 text-[#C5A46D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar tableros, relojes DGT, libros, Staunton..."
          className="w-full pl-9 pr-20 py-2 rounded-lg bg-[#172B46] border border-[#233F65] text-xs text-white placeholder-[#9CA3AF] focus:border-[#C5A46D] outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={handleClearSearch}
            aria-label="Limpiar búsqueda"
            className="absolute right-16 top-1/2 -translate-y-1/2 p-1 text-[#9CA3AF] hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="submit"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded bg-[#C5A46D] hover:bg-[#D4B785] text-[#0F1D30] text-[10px] font-extrabold uppercase cursor-pointer transition"
        >
          Buscar
        </button>
      </form>

      {/* Contador + Selector de Orden funcional */}
      <div className="flex items-center justify-between sm:justify-end gap-4 text-xs text-[#9CA3AF]">
        <span>
          <strong className="text-white">{totalCount}</strong> {totalCount === 1 ? 'producto' : 'productos'}
        </span>

        <div className="flex items-center gap-2">
          <label htmlFor="store-sort" className="shrink-0">
            Ordenar:
          </label>
          <select
            id="store-sort"
            value={sort}
            onChange={handleSortChange}
            className="bg-[#172B46] border border-[#233F65] focus:border-[#C5A46D] px-3 py-1.5 rounded-lg text-xs text-[#FAF8F2] outline-none cursor-pointer"
          >
            <option value="popular">Recomendados</option>
            <option value="precio-asc">Precio: Menor a Mayor</option>
            <option value="precio-desc">Precio: Mayor a Menor</option>
          </select>
        </div>
      </div>
    </div>
  );
}

