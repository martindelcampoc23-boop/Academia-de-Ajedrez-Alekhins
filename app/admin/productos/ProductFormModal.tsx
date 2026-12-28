'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Trash2,
  Upload,
  ArrowUp,
  ArrowDown,
  Star,
  Layers,
  Image as ImageIcon,
  Tag,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import type { Category, Product, ProductImage, ProductVariant } from './types';
import { slugifyText } from './types';

interface Props {
  open: boolean;
  product: Product | null; // null = crear nuevo
  categories: Category[];
  onClose: () => void;
  onSaved: (message: string) => void;
}

interface VariantDraft {
  id?: string;
  name: string;
  sku: string;
  price: string;
  stock: string;
  minStockAlert: string;
  color: string;
  material: string;
  weightKg: string;
}

const emptyVariant = (baseSku = '', basePrice = ''): VariantDraft => ({
  name: 'Estándar',
  sku: baseSku ? `${baseSku}-STD` : '',
  price: basePrice,
  stock: '0',
  minStockAlert: '5',
  color: '',
  material: '',
  weightKg: '',
});

export function ProductFormModal({ open, product, categories, onClose, onSaved }: Props) {
  const isEdit = Boolean(product);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [sku, setSku] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [masterComment, setMasterComment] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [isAcademyRecommended, setIsAcademyRecommended] = useState(false);
  const [variants, setVariants] = useState<VariantDraft[]>([emptyVariant()]);
  const [images, setImages] = useState<ProductImage[]>([]);
  const [newImgUrl, setNewImgUrl] = useState('');

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setNewImgUrl('');
    if (product) {
      setName(product.name);
      setSlug(product.slug);
      setSlugEdited(true);
      setSku(product.sku);
      setCategoryId(product.categoryId);
      setPrice(String(product.price));
      setCompareAtPrice(product.compareAtPrice != null ? String(product.compareAtPrice) : '');
      setShortDescription(product.shortDescription || '');
      setDescription(product.description || '');
      setMasterComment(product.masterComment || '');
      setIsPublished(product.isPublished);
      setIsAcademyRecommended(product.isAcademyRecommended);
      setVariants(
        product.variants.length > 0
          ? product.variants.map((v) => ({
              id: v.id,
              name: v.name,
              sku: v.sku,
              price: String(v.price),
              stock: String(v.stock),
              minStockAlert: String(v.minStockAlert ?? 5),
              color: v.color || '',
              material: v.material || '',
              weightKg: v.weightKg != null ? String(v.weightKg) : '',
            }))
          : [emptyVariant(product.sku, String(product.price))]
      );
      setImages(product.images.map((im) => ({ url: im.url, alt: im.alt || '' })));
    } else {
      setName('');
      setSlug('');
      setSlugEdited(false);
      setSku('');
      setCategoryId(categories[0]?.id || '');
      setPrice('');
      setCompareAtPrice('');
      setShortDescription('');
      setDescription('');
      setMasterComment('');
      setIsPublished(true);
      setIsAcademyRecommended(false);
      setVariants([emptyVariant()]);
      setImages([]);
    }
  }, [open, product, categories]);

  if (!open) return null;

  const pNum = parseFloat(price);
  const cNum = parseFloat(compareAtPrice);
  const discountPct =
    !isNaN(pNum) && !isNaN(cNum) && cNum > pNum && cNum > 0
      ? Math.round(((cNum - pNum) / cNum) * 100)
      : null;

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slugEdited) setSlug(slugifyText(val));
  };

  const updateVariant = (idx: number, patch: Partial<VariantDraft>) => {
    setVariants((prev) => prev.map((v, i) => (i === idx ? { ...v, ...patch } : v)));
  };

  const addVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        name: `Variante ${prev.length + 1}`,
        sku: sku ? `${sku}-V${prev.length + 1}` : '',
        price: price || '0',
        stock: '0',
        minStockAlert: '5',
        color: '',
        material: '',
        weightKg: '',
      },
    ]);
  };

  const removeVariant = (idx: number) => {
    if (variants.length <= 1) return;
    setVariants((prev) => prev.filter((_, i) => i !== idx));
  };

  const addImageByUrl = () => {
    const clean = newImgUrl.trim();
    if (!clean) return;
    setImages((prev) => [...prev, { url: clean, alt: name || 'Imagen de producto' }]);
    setNewImgUrl('');
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'productos');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo subir la imagen.');
      setImages((prev) => [...prev, { url: data.url, alt: name || file.name }]);
    } catch (err: any) {
      setError(err.message || 'Error al subir la imagen.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const makeMainImage = (idx: number) => {
    if (idx === 0) return;
    setImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.unshift(item);
      return copy;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !slug.trim() || !sku.trim() || !categoryId || !description.trim()) {
      setError('Completa los campos obligatorios marcados con *.');
      return;
    }
    if (isNaN(pNum) || pNum <= 0) {
      setError('El precio debe ser mayor a 0.');
      return;
    }
    if (!isNaN(cNum) && cNum > 0 && cNum <= pNum) {
      setError('El precio anterior (tachado) debe ser mayor al precio actual.');
      return;
    }

    const parsedVariants: ProductVariant[] = [];
    for (const v of variants) {
      const vp = parseFloat(v.price || price);
      const vs = parseInt(v.stock || '0', 10);
      const vm = parseInt(v.minStockAlert || '5', 10);
      const vw = v.weightKg.trim() ? parseFloat(v.weightKg) : null;
      if (!v.name.trim() || !v.sku.trim()) {
        setError('Todas las variantes deben tener nombre y SKU.');
        return;
      }
      if (isNaN(vp) || vp < 0 || isNaN(vs) || vs < 0) {
        setError(`Revisa precio y stock en la variante "${v.name}".`);
        return;
      }
      parsedVariants.push({
        ...(v.id ? { id: v.id } : {}),
        name: v.name.trim(),
        sku: v.sku.trim(),
        price: vp,
        stock: vs,
        minStockAlert: isNaN(vm) || vm < 0 ? 5 : vm,
        color: v.color.trim() || null,
        material: v.material.trim() || null,
        weightKg: vw !== null && !isNaN(vw) && vw >= 0 ? vw : null,
      });
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim(),
        sku: sku.trim(),
        description: description.trim(),
        shortDescription: shortDescription.trim() || null,
        price: pNum,
        compareAtPrice: !isNaN(cNum) && cNum > 0 ? cNum : null,
        categoryId,
        isPublished,
        isAcademyRecommended,
        masterComment: masterComment.trim() || null,
        variants: parsedVariants,
        images: images.map((im) => ({ url: im.url.trim(), alt: im.alt || name.trim() })),
      };

      const url = isEdit ? `/api/admin/productos/${product!.id}` : '/api/admin/productos';
      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo guardar el producto.');
      onSaved(isEdit ? `Producto "${data.product.name}" actualizado.` : `Producto "${data.product.name}" creado.`);
    } catch (err: any) {
      setError(err.message || 'Error de conexión.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="bg-[#172B46] border border-[#233F65] sm:rounded-2xl w-full max-w-4xl max-h-screen sm:max-h-[92vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#233F65] flex items-center justify-between shrink-0">
          <div>
            <span className="text-[10px] uppercase tracking-widest font-bold text-[#C5A46D] block">
              {isEdit ? 'Editar producto existente' : 'Alta en catálogo'}
            </span>
            <h2 id="product-modal-title" className="font-serif-editorial text-xl font-bold text-white">
              {isEdit ? product!.name : 'Nuevo producto'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="p-2 rounded-lg text-[#9CA3AF] hover:text-white hover:bg-[#1C3454] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 p-5 space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-red-950/60 border border-red-800 text-xs text-red-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Información general */}
          <section className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#C5A46D] flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" /> Información general
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#C4CBD4] mb-1">Nombre *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Ej. Set de Torneo Profesional Staunton #6"
                  className="w-full px-3 py-2.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] focus:border-[#C5A46D] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#C4CBD4] mb-1">Slug (URL) *</label>
                <input
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setSlug(slugifyText(e.target.value));
                  }}
                  placeholder="set-torneo-staunton-6"
                  className="w-full px-3 py-2.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] font-mono focus:border-[#C5A46D] outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#C4CBD4] mb-1">SKU principal *</label>
                <input
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value.toUpperCase())}
                  placeholder="SET-TOR-001"
                  className="w-full px-3 py-2.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] font-mono focus:border-[#C5A46D] outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#C4CBD4] mb-1">Categoría *</label>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] focus:border-[#C5A46D] outline-none"
                >
                  <option value="">— Selecciona una categoría —</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#C4CBD4] mb-1">Precio base (MXN) *</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="1500.00"
                  className="w-full px-3 py-2.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] focus:border-[#C5A46D] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#C4CBD4] mb-1">
                  Precio anterior / tachado (opcional)
                  {discountPct !== null && (
                    <span className="ml-2 text-emerald-400 font-bold">(-{discountPct}% descuento)</span>
                  )}
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={compareAtPrice}
                  onChange={(e) => setCompareAtPrice(e.target.value)}
                  placeholder="1890.00"
                  className="w-full px-3 py-2.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] focus:border-[#C5A46D] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#C4CBD4] mb-1">Descripción corta</label>
              <input
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Resumen breve para tarjetas de catálogo"
                className="w-full px-3 py-2.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] focus:border-[#C5A46D] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#C4CBD4] mb-1">Descripción completa *</label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Materiales, medidas reglamentarias, qué incluye..."
                className="w-full px-3 py-2.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] focus:border-[#C5A46D] outline-none resize-y"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#C4CBD4] mb-1">Comentario del Maestro (opcional)</label>
              <input
                value={masterComment}
                onChange={(e) => setMasterComment(e.target.value)}
                placeholder="Nota o aval del MI Roberto Martín del Campo"
                className="w-full px-3 py-2.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] focus:border-[#C5A46D] outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-6 text-xs pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="w-4 h-4 accent-[#C5A46D]"
                />
                <span className="text-[#FAF8F2] font-semibold">Publicado en la tienda</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAcademyRecommended}
                  onChange={(e) => setIsAcademyRecommended(e.target.checked)}
                  className="w-4 h-4 accent-[#C5A46D]"
                />
                <span className="text-[#FAF8F2] font-semibold">Avalado / recomendado por la Academia</span>
              </label>
            </div>
          </section>

          {/* Variantes */}
          <section className="space-y-3 border-t border-[#233F65] pt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#C5A46D] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" /> Variantes e inventario ({variants.length})
              </h3>
              <button
                type="button"
                onClick={addVariant}
                className="px-3 py-1.5 rounded-lg bg-[#0F1D30] border border-[#C5A46D]/60 text-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#0F1D30] text-xs font-bold inline-flex items-center gap-1 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Agregar variante
              </button>
            </div>

            <div className="space-y-2.5">
              {variants.map((v, idx) => (
                <div
                  key={v.id || `new-${idx}`}
                  className="p-3.5 rounded-xl bg-[#0F1D30] border border-[#233F65] space-y-2.5"
                >
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 text-xs">
                    <div className="col-span-2">
                      <label className="block text-[10px] text-[#9CA3AF] mb-0.5">Nombre variante *</label>
                      <input
                        required
                        value={v.name}
                        onChange={(e) => updateVariant(idx, { name: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#172B46] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-[10px] text-[#9CA3AF] mb-0.5">SKU *</label>
                      <input
                        required
                        value={v.sku}
                        onChange={(e) => updateVariant(idx, { sku: e.target.value.toUpperCase() })}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#172B46] border border-[#233F65] text-white font-mono focus:border-[#C5A46D] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#9CA3AF] mb-0.5">Precio MXN *</label>
                      <input
                        required
                        type="number"
                        step="0.01"
                        min="0"
                        value={v.price}
                        onChange={(e) => updateVariant(idx, { price: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#172B46] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#9CA3AF] mb-0.5">Stock *</label>
                      <input
                        required
                        type="number"
                        min="0"
                        value={v.stock}
                        onChange={(e) => updateVariant(idx, { stock: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#172B46] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#9CA3AF] mb-0.5">Alerta mín.</label>
                      <input
                        type="number"
                        min="0"
                        value={v.minStockAlert}
                        onChange={(e) => updateVariant(idx, { minStockAlert: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#172B46] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs items-end">
                    <div>
                      <label className="block text-[10px] text-[#9CA3AF] mb-0.5">Color</label>
                      <input
                        value={v.color}
                        onChange={(e) => updateVariant(idx, { color: e.target.value })}
                        placeholder="Verde / Madera"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#172B46] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#9CA3AF] mb-0.5">Material</label>
                      <input
                        value={v.material}
                        onChange={(e) => updateVariant(idx, { material: e.target.value })}
                        placeholder="Vinil / Madera"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#172B46] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#9CA3AF] mb-0.5">Peso (kg)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={v.weightKg}
                        onChange={(e) => updateVariant(idx, { weightKg: e.target.value })}
                        placeholder="1.2"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#172B46] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
                      />
                    </div>
                    <div className="flex justify-end">
                      {variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeVariant(idx)}
                          className="px-2.5 py-1.5 rounded-lg bg-red-950/50 border border-red-800/50 text-red-300 hover:bg-red-900/60 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" /> Quitar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Imágenes */}
          <section className="space-y-3 border-t border-[#233F65] pt-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#C5A46D] flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5" /> Imágenes ({images.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              <input
                value={newImgUrl}
                onChange={(e) => setNewImgUrl(e.target.value)}
                placeholder="Pega URL o ruta (/imagen.jpg o https://...)"
                className="flex-1 min-w-[220px] px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-white focus:border-[#C5A46D] outline-none"
              />
              <button
                type="button"
                onClick={addImageByUrl}
                className="px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] text-xs font-bold text-white cursor-pointer"
              >
                Agregar URL
              </button>
              <label className="px-3 py-2 rounded-lg bg-[#C5A46D] text-[#0F1D30] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#D4B785] transition">
                {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                <span>{uploading ? 'Subiendo...' : 'Subir archivo'}</span>
                <input type="file" accept="image/*" onChange={handleUploadFile} disabled={uploading} className="hidden" />
              </label>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {images.map((im, idx) => (
                  <div
                    key={`${im.url}-${idx}`}
                    className="p-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] flex items-center gap-3"
                  >
                    <img
                      src={im.url}
                      alt={im.alt || name}
                      className="w-12 h-12 rounded-lg object-cover bg-[#172B46] border border-[#233F65] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-bold text-[#C5A46D] block">
                        {idx === 0 ? '★ Imagen principal' : `Imagen #${idx + 1}`}
                      </span>
                      <span className="text-[11px] text-[#C4CBD4] truncate block">{im.url}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {idx > 0 && (
                        <button
                          type="button"
                          onClick={() => makeMainImage(idx)}
                          title="Hacer principal"
                          className="p-1.5 rounded bg-[#172B46] text-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#0F1D30] cursor-pointer"
                        >
                          <Star className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => moveImage(idx, -1)}
                        disabled={idx === 0}
                        title="Subir"
                        className="p-1.5 rounded bg-[#172B46] text-[#C4CBD4] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveImage(idx, 1)}
                        disabled={idx === images.length - 1}
                        title="Bajar"
                        className="p-1.5 rounded bg-[#172B46] text-[#C4CBD4] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                        title="Quitar"
                        className="p-1.5 rounded bg-red-950/60 text-red-300 hover:bg-red-900 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Footer sticky */}
          <div className="pt-4 border-t border-[#233F65] flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-[#233F65] text-xs font-bold text-[#C4CBD4] hover:text-white cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-6 py-2.5 rounded-lg bg-[#C5A46D] hover:bg-[#D4B785] text-[#0F1D30] text-xs font-extrabold uppercase tracking-wider disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear producto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
