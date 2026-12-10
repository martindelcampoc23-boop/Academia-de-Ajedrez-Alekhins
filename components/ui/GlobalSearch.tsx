'use client';

import React, { useState, useEffect } from 'react';
import { Search, X, ShoppingBag, BookOpen, Video as VideoIcon, User, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useLocaleCurrency } from '@/components/providers/LocaleCurrencyProvider';

interface SearchResult {
  type: 'PRODUCT' | 'PLAN' | 'VIDEO' | 'ARTICLE';
  id: string;
  title: string;
  subtitle?: string;
  url: string;
  price?: number;
}

export function GlobalSearch({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { formatPrice } = useLocaleCurrency();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        if (res.ok) setResults((await res.json()).results || []);
      } catch {
      } finally {
        setIsLoading(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#0F1D30]/85 backdrop-blur-sm flex items-start justify-center pt-16 px-4">
      <div className="bg-[#172B46] border border-[#233F65] w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-4 border-b border-[#233F65] flex items-center gap-3 bg-[#0F1D30]">
          <Search className="w-5 h-5 text-[#C5A46D] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar productos, programas, artículos o videos..."
            autoFocus
            className="w-full bg-transparent text-white placeholder-[#9CA3AF] outline-none text-base"
          />
          <button
            onClick={onClose}
            aria-label="Cerrar búsqueda"
            className="p-1 text-[#C4CBD4] hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-2">
          {isLoading && <p className="text-center py-6 text-sm text-[#9CA3AF]">Buscando en Academia Alekhins...</p>}
          {!isLoading && query.trim() && results.length === 0 && (
            <p className="text-center py-6 text-sm text-[#9CA3AF]">No se encontraron resultados para &quot;{query}&quot;</p>
          )}
          {!isLoading && !query.trim() && (
            <div className="py-4 px-2 space-y-2">
              <p className="text-[11px] uppercase tracking-wider font-bold text-[#C5A46D]">Accesos rápidos</p>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Evaluar mi nivel', href: '/evaluacion' },
                  { label: 'Relojes DGT', href: '/tienda?categoria=relojes' },
                  { label: 'Sets Staunton', href: '/tienda?categoria=sets' },
                  { label: 'Libros de Ajedrez', href: '/tienda?categoria=libros' },
                  { label: 'Clases 1 a 1', href: '/clases-personalizadas' },
                ].map((qLink) => (
                  <Link
                    key={qLink.href}
                    href={qLink.href}
                    onClick={onClose}
                    className="px-3 py-1.5 rounded-full bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] text-xs text-[#FAF8F2] transition"
                  >
                    {qLink.label}
                  </Link>
                ))}
              </div>
            </div>
          )}
          {!isLoading &&
            results.map((item) => (
              <Link
                key={`${item.type}-${item.id}`}
                href={item.url}
                onClick={onClose}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-[#0F1D30] border border-transparent hover:border-[#233F65] transition group"
              >
                <div className="flex items-center gap-3">
                  {item.type === 'PRODUCT' && <ShoppingBag className="w-5 h-5 text-[#C5A46D] shrink-0" />}
                  {item.type === 'PLAN' && <BookOpen className="w-5 h-5 text-emerald-400 shrink-0" />}
                  {item.type === 'VIDEO' && <VideoIcon className="w-5 h-5 text-amber-400 shrink-0" />}
                  {item.type === 'ARTICLE' && <User className="w-5 h-5 text-sky-400 shrink-0" />}
                  <div>
                    <p className="text-sm font-semibold text-white group-hover:text-[#C5A46D] transition">{item.title}</p>
                    {item.subtitle && <p className="text-xs text-[#9CA3AF]">{item.subtitle}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {item.price !== undefined && (
                    <span className="text-sm font-bold text-[#C5A46D]">{formatPrice(item.price)}</span>
                  )}
                  <ChevronRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#C5A46D] transition" />
                </div>
              </Link>
            ))}
        </div>
      </div>
    </div>
  );
}
