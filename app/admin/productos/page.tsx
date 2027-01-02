'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Copy,
  Download,
  RefreshCw,
  Search,
  FolderTree,
  CheckCircle2,
  AlertCircle,
  Star,
  Minus,
} from 'lucide-react';
import type { Category, Product } from './types';
import { ProductFormModal } from './ProductFormModal';
import { CategoryManagerModal } from './CategoryManagerModal';

type StatusFilter = 'ALL' | 'PUBLISHED' | 'HIDDEN';
type StockFilter = 'ALL' | 'LOW' | 'OUT';
type SortKey = 'recent' | 'name' | 'price_asc' | 'price_desc' | 'stock';

export default function AdminProductosPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Filtros
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [stockFilter, setStockFilter] = useState<StockFilter>('ALL');
  const [onlyRecommended, setOnlyRecommended] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('recent');

  // Selección masiva
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkCat, setBulkCat] = useState('');
  const [bulkBusy, setBulkBusy] = useState(false);

  // Modales
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ ids: string[]; label: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        fetch('/api/admin/productos'),
        fetch('/api/admin/categorias'),
      ]);
      const pData = await pRes.json();
      if (!pRes.ok) throw new Error(pData.error || 'Error al cargar productos.');
      setProducts(pData.products || []);

      if (cRes.ok) {
        const cData = await cRes.json();
        setCategories(cData.categories || []);
      }
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'No se pudieron cargar los productos.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const totalStockOf = (p: Product) => p.variants.reduce((a, v) => a + (v.stock || 0), 0);
  const isLowStock = (p: Product) =>
    p.variants.some((v) => v.stock > 0 && v.stock <= (v.minStockAlert ?? 5));
  const isOutOfStock = (p: Product) => totalStockOf(p) <= 0;

  const stats = useMemo(() => {
    const published = products.filter((p) => p.isPublished).length;
    const hidden = products.length - published;
    const units = products.reduce((a, p) => a + totalStockOf(p), 0);
    const low = products.filter((p) => isLowStock(p) || isOutOfStock(p)).length;
    return { total: products.length, published, hidden, units, low };
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (q) {
        const hit =
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.category?.name || '').toLowerCase().includes(q) ||
          p.variants.some((v) => v.sku.toLowerCase().includes(q));
        if (!hit) return false;
      }
      if (catFilter !== 'ALL' && p.categoryId !== catFilter) return false;
      if (statusFilter === 'PUBLISHED' && !p.isPublished) return false;
      if (statusFilter === 'HIDDEN' && p.isPublished) return false;
      if (stockFilter === 'LOW' && !isLowStock(p)) return false;
      if (stockFilter === 'OUT' && !isOutOfStock(p)) return false;
      if (onlyRecommended && !p.isAcademyRecommended) return false;
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name, 'es'));
    else if (sortBy === 'price_asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price_desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'stock') sorted.sort((a, b) => totalStockOf(a) - totalStockOf(b));
    return sorted;
  }, [products, search, catFilter, statusFilter, stockFilter, onlyRecommended, sortBy]);

  const allSelected = filtered.length > 0 && filtered.every((p) => selectedIds.includes(p.id));
  const toggleAll = () => {
    if (allSelected) setSelectedIds([]);
    else setSelectedIds(filtered.map((p) => p.id));
  };
  const toggleOne = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const togglePublish = async (p: Product) => {
    const res = await fetch(`/api/admin/productos/${p.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublished: !p.isPublished }),
    });
    const data = await res.json();
    if (res.ok) {
      setProducts((prev) => prev.map((x) => (x.id === p.id ? data.product : x)));
    } else {
      setBanner({ type: 'error', text: data.error || 'No se pudo cambiar el estado.' });
    }
  };

  const adjustStock = async (p: Product, delta: number) => {
    const mainVar = p.variants[0];
    if (!mainVar?.id) return;
    const res = await fetch('/api/admin/productos/stock', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ variantId: mainVar.id, delta }),
    });
    const data = await res.json();
    if (res.ok && data.variant) {
      setProducts((prev) =>
        prev.map((x) =>
          x.id === p.id
            ? { ...x, variants: x.variants.map((v) => (v.id === mainVar.id ? { ...v, stock: data.variant.stock } : v)) }
            : x
        )
      );
    } else {
      setBanner({ type: 'error', text: data.error || 'No se pudo ajustar el stock.' });
    }
  };

  const duplicateProduct = async (p: Product) => {
    const res = await fetch(`/api/admin/productos/${p.id}/duplicate`, { method: 'POST' });
    const data = await res.json();
    if (res.ok) {
      setBanner({ type: 'success', text: data.message || 'Producto duplicado.' });
      fetchAll();
    } else {
      setBanner({ type: 'error', text: data.error || 'No se pudo duplicar.' });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.ids.length === 1) {
        const res = await fetch(`/api/admin/productos/${deleteTarget.ids[0]}`, { method: 'DELETE' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Error al eliminar.');
      } else {
        const res = await fetch('/api/admin/productos/bulk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids: deleteTarget.ids, action: 'delete' }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Error al eliminar.');
      }
      setBanner({ type: 'success', text: `Se eliminó: ${deleteTarget.label}.` });
      setSelectedIds((prev) => prev.filter((id) => !deleteTarget.ids.includes(id)));
      setDeleteTarget(null);
      fetchAll();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setDeleting(false);
    }
  };

  const runBulk = async (action: 'publish' | 'unpublish' | 'category') => {
    if (selectedIds.length === 0) return;
    if (action === 'category' && !bulkCat) return;
    setBulkBusy(true);
    try {
      const res = await fetch('/api/admin/productos/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedIds, action, ...(action === 'category' ? { categoryId: bulkCat } : {}) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo aplicar la acción.');
      setBanner({ type: 'success', text: data.message });
      setSelectedIds([]);
      fetchAll();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setBulkBusy(false);
    }
  };

  const exportCSV = () => {
    const esc = (v: unknown) => {
      let s = v == null ? '' : String(v);
      if (/^[=+\-@]/.test(s)) s = `'${s}`;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const header = ['SKU', 'Nombre', 'Categoría', 'Precio MXN', 'Precio anterior', 'Stock total', 'Estado', 'Avalado MI'];
    const rows = filtered.map((p) =>
      [
        p.sku,
        p.name,
        p.category?.name || '',
        p.price.toFixed(2),
        p.compareAtPrice != null ? p.compareAtPrice.toFixed(2) : '',
        totalStockOf(p),
        p.isPublished ? 'Publicado' : 'Oculto',
        p.isAcademyRecommended ? 'Sí' : 'No',
      ]
        .map(esc)
        .join(',')
    );
    const csv = '\uFEFF' + [header.map(esc).join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `productos-alekhins-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-[#0F1D30] via-[#172B46] to-[#0F1D30] border border-[#C5A46D]/40 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div>
          <span className="text-[11px] uppercase tracking-widest font-bold text-[#C5A46D] block">
            Catálogo de tienda • Control ejecutivo
          </span>
          <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5 mt-0.5">
            <Package className="w-6 h-6 text-[#C5A46D]" /> Gestión de productos
          </h1>
          <p className="text-xs text-[#C4CBD4] mt-1">
            Edita precios, variantes, existencias y galería de imágenes con subida múltiple y vista previa en vivo.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setFormOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-[#C5A46D] hover:bg-[#D4B785] text-[#0F1D30] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-lg"
          >
            <Plus className="w-4 h-4" /> Nuevo producto
          </button>
          <button
            type="button"
            onClick={() => setCatModalOpen(true)}
            className="px-3.5 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FolderTree className="w-3.5 h-3.5 text-[#C5A46D]" /> Categorías
          </button>
          <button
            type="button"
            onClick={exportCSV}
            className="px-3.5 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] text-xs font-bold text-[#C5A46D] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
          <button
            type="button"
            onClick={fetchAll}
            aria-label="Actualizar"
            className="p-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] text-[#C5A46D] cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPIs de Inventario */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65]">
          <span className="text-[10px] uppercase font-bold text-[#9CA3AF] block">Total productos</span>
          <strong className="font-serif-editorial text-2xl sm:text-3xl text-white mt-0.5 block">{stats.total}</strong>
        </div>
        <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65]">
          <span className="text-[10px] uppercase font-bold text-emerald-400 block">Publicados</span>
          <strong className="font-serif-editorial text-2xl sm:text-3xl text-emerald-300 mt-0.5 block">{stats.published}</strong>
        </div>
        <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65]">
          <span className="text-[10px] uppercase font-bold text-[#9CA3AF] block">Ocultos</span>
          <strong className="font-serif-editorial text-2xl sm:text-3xl text-[#C4CBD4] mt-0.5 block">{stats.hidden}</strong>
        </div>
        <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65]">
          <span className="text-[10px] uppercase font-bold text-[#C5A46D] block">Unidades en stock</span>
          <strong className="font-serif-editorial text-2xl sm:text-3xl text-[#C5A46D] mt-0.5 block">{stats.units}</strong>
        </div>
        <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65] col-span-2 lg:col-span-1">
          <span className="text-[10px] uppercase font-bold text-amber-400 block">Stock bajo / agotado</span>
          <strong className="font-serif-editorial text-2xl sm:text-3xl text-amber-300 mt-0.5 block">{stats.low}</strong>
        </div>
      </div>

      {/* Alert banner */}
      {banner && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
            banner.type === 'success'
              ? 'bg-emerald-950/50 border-emerald-700/60 text-emerald-200'
              : 'bg-red-950/50 border-red-800/60 text-red-200'
          }`}
        >
          <span className="flex items-center gap-2">
            {banner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            )}
            {banner.text}
          </span>
          <button type="button" onClick={() => setBanner(null)} className="text-[11px] underline cursor-pointer">
            Cerrar
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre, SKU o categoría..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] focus:border-[#C5A46D] outline-none"
            />
          </div>

          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] focus:border-[#C5A46D] outline-none"
          >
            <option value="ALL">Todas las categorías</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] focus:border-[#C5A46D] outline-none"
          >
            <option value="ALL">Todos los estados</option>
            <option value="PUBLISHED">Publicados</option>
            <option value="HIDDEN">Ocultos</option>
          </select>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value as StockFilter)}
            className="px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] focus:border-[#C5A46D] outline-none"
          >
            <option value="ALL">Todo el stock</option>
            <option value="LOW">Stock bajo</option>
            <option value="OUT">Agotados</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1">
          <label className="inline-flex items-center gap-2 cursor-pointer text-[#C4CBD4]">
            <input
              type="checkbox"
              checked={onlyRecommended}
              onChange={(e) => setOnlyRecommended(e.target.checked)}
              className="w-4 h-4 accent-[#C5A46D]"
            />
            <span>Solo avalados por la Academia</span>
          </label>

          <div className="flex items-center gap-2">
            <span className="text-[#9CA3AF]">Ordenar:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="px-2.5 py-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-white focus:border-[#C5A46D] outline-none"
            >
              <option value="recent">Más recientes</option>
              <option value="name">Nombre (A–Z)</option>
              <option value="price_asc">Precio menor a mayor</option>
              <option value="price_desc">Precio mayor a menor</option>
              <option value="stock">Menor stock primero</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bulk bar */}
      {selectedIds.length > 0 && (
        <div className="p-3.5 rounded-2xl bg-[#1C3454] border border-[#C5A46D] flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-bold text-white">{selectedIds.length} producto(s) seleccionado(s)</span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={bulkBusy}
              onClick={() => runBulk('publish')}
              className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold cursor-pointer"
            >
              Publicar
            </button>
            <button
              type="button"
              disabled={bulkBusy}
              onClick={() => runBulk('unpublish')}
              className="px-3 py-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-[#C4CBD4] hover:text-white font-bold cursor-pointer"
            >
              Ocultar
            </button>
            <div className="flex items-center gap-1">
              <select
                value={bulkCat}
                onChange={(e) => setBulkCat(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white"
              >
                <option value="">Mover a categoría...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={bulkBusy || !bulkCat}
                onClick={() => runBulk('category')}
                className="px-2.5 py-1.5 rounded-lg bg-[#C5A46D] text-[#0F1D30] font-bold disabled:opacity-40 cursor-pointer"
              >
                Aplicar
              </button>
            </div>
            <button
              type="button"
              disabled={bulkBusy}
              onClick={() =>
                setDeleteTarget({
                  ids: selectedIds,
                  label: `${selectedIds.length} producto(s) seleccionados`,
                })
              }
              className="px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-600 text-white font-bold cursor-pointer"
            >
              Eliminar
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="rounded-2xl bg-[#172B46] border border-[#233F65] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#9CA3AF]">Cargando catálogo...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Package className="w-10 h-10 text-[#9CA3AF] mx-auto" />
            <p className="text-xs text-[#9CA3AF]">No hay productos con esos filtros.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left text-[10px] uppercase tracking-wider text-[#9CA3AF] border-b border-[#233F65] bg-[#0F1D30]/60">
                  <th className="py-3 px-3 w-8">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleAll}
                      aria-label="Seleccionar todos"
                      className="w-4 h-4 accent-[#C5A46D]"
                    />
                  </th>
                  <th className="py-3 px-3">Producto</th>
                  <th className="py-3 px-3">Categoría</th>
                  <th className="py-3 px-3">Precio</th>
                  <th className="py-3 px-3">Stock</th>
                  <th className="py-3 px-3">Estado</th>
                  <th className="py-3 px-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const thumb = p.images[0]?.url;
                  const totalStock = totalStockOf(p);
                  const out = isOutOfStock(p);
                  const low = isLowStock(p);
                  const mainVar = p.variants[0];
                  return (
                    <tr key={p.id} className="border-b border-[#233F65]/60 hover:bg-[#1C3454]/40">
                      <td className="py-3 px-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(p.id)}
                          onChange={() => toggleOne(p.id)}
                          aria-label={`Seleccionar ${p.name}`}
                          className="w-4 h-4 accent-[#C5A46D]"
                        />
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-3 min-w-[230px]">
                          <div className="relative w-12 h-12 rounded-xl bg-[#0F1D30] border border-[#233F65] overflow-hidden shrink-0 flex items-center justify-center">
                            {thumb ? (
                              <img src={thumb} alt={p.name} className="w-full h-full object-cover" />
                            ) : (
                              <Package className="w-5 h-5 text-[#9CA3AF]" />
                            )}
                            {p.images.length > 1 && (
                              <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-black/75 text-[9px] font-bold text-white">
                                +{p.images.length - 1}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <strong className="text-white truncate max-w-[260px]">{p.name}</strong>
                              {p.isAcademyRecommended && (
                                <Star className="w-3.5 h-3.5 text-[#C5A46D] fill-[#C5A46D] shrink-0" />
                              )}
                            </div>
                            <span className="text-[11px] font-mono text-[#9CA3AF]">
                              {p.sku}
                              {p.variants.length > 1 ? ` • ${p.variants.length} variantes` : ''}
                              {p.images.length === 0 ? ' • sin foto' : ''}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-[#C4CBD4]">{p.category?.name || '—'}</td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <strong className="text-[#C5A46D]">${p.price.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</strong>
                        {p.compareAtPrice && p.compareAtPrice > p.price && (
                          <span className="block text-[10px] text-[#9CA3AF] line-through">
                            ${p.compareAtPrice.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {mainVar?.id && (
                            <button
                              type="button"
                              onClick={() => adjustStock(p, -1)}
                              disabled={mainVar.stock <= 0}
                              aria-label="Restar 1 al stock"
                              className="p-1 rounded bg-[#0F1D30] border border-[#233F65] text-[#C4CBD4] hover:text-white disabled:opacity-30 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded font-bold border text-[11px] ${
                              out
                                ? 'bg-red-950/70 border-red-800 text-red-300'
                                : low
                                ? 'bg-amber-950/70 border-amber-800 text-amber-300'
                                : 'bg-emerald-950/40 border-emerald-800/50 text-emerald-300'
                            }`}
                          >
                            {totalStock} uds.
                          </span>
                          {mainVar?.id && (
                            <button
                              type="button"
                              onClick={() => adjustStock(p, 1)}
                              aria-label="Sumar 1 al stock"
                              className="p-1 rounded bg-[#0F1D30] border border-[#233F65] text-[#C4CBD4] hover:text-white cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => togglePublish(p)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${
                            p.isPublished
                              ? 'bg-emerald-950/60 border-emerald-700/60 text-emerald-300'
                              : 'bg-[#0F1D30] border-[#233F65] text-[#9CA3AF]'
                          }`}
                        >
                          {p.isPublished ? 'Publicado' : 'Oculto'}
                        </button>
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/producto/${p.slug}`}
                            target="_blank"
                            title="Ver en tienda"
                            className="p-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-[#C4CBD4] hover:text-[#C5A46D]"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(p);
                              setFormOpen(true);
                            }}
                            title="Editar"
                            className="p-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#0F1D30] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicateProduct(p)}
                            title="Duplicar"
                            className="p-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-[#C4CBD4] hover:text-white cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => togglePublish(p)}
                            title={p.isPublished ? 'Ocultar' : 'Publicar'}
                            className="p-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-[#C4CBD4] hover:text-white cursor-pointer"
                          >
                            {p.isPublished ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ ids: [p.id], label: p.name })}
                            title="Eliminar"
                            className="p-1.5 rounded-lg bg-red-950/60 border border-red-800/60 text-red-300 hover:bg-red-900 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Crear / Editar */}
      <ProductFormModal
        open={formOpen}
        product={editingProduct}
        categories={categories}
        onClose={() => setFormOpen(false)}
        onSaved={(msg) => {
          setFormOpen(false);
          setBanner({ type: 'success', text: msg });
          fetchAll();
        }}
      />

      {/* Modal Categorías */}
      <CategoryManagerModal
        open={catModalOpen}
        categories={categories}
        onClose={() => setCatModalOpen(false)}
        onChanged={fetchAll}
      />

      {/* Modal Confirmar Eliminación */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#172B46] border border-red-800/70 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="font-serif-editorial text-lg font-bold text-white">Confirmar eliminación</h3>
            <p className="text-xs text-[#C4CBD4] leading-relaxed">
              ¿Eliminar <strong className="text-white">{deleteTarget.label}</strong>? Se quitarán también sus variantes,
              imágenes y reseñas asociadas. Los pedidos pasados conservarán su historial de venta.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-[#233F65] text-xs font-bold text-[#C4CBD4] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-extrabold cursor-pointer disabled:opacity-50"
              >
                {deleting ? 'Eliminando...' : 'Sí, eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
