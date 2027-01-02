'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Plus,
  Trash2,
  Upload,
  ArrowLeft,
  ArrowRight,
  Star,
  Layers,
  Image as ImageIcon,
  Tag,
  AlertCircle,
  Loader2,
  Eye,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import type { Category, Product, ProductImage, ProductVariant } from './types';
import { slugifyText } from './types';

interface Props {
  open: boolean;
  product: Product | null;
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

type ModalTab = 'general' | 'variants' | 'images' | 'preview';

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

/** Comprime una imagen en el navegador a JPEG/WebP <= 1200px como respaldo infalible */
function compressImageToDataUrl(file: File, maxDim = 1200, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * ratio));
        const h = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('No se pudo procesar la imagen.'));
        ctx.drawImage(img, 0, 0, w, h);
        try {
          const webp = canvas.toDataURL('image/webp', quality);
          resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', quality));
        } catch {
          resolve(canvas.toDataURL('image/jpeg', quality));
        }
      };
      img.onerror = () => reject(new Error('El archivo no es una imagen válida.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
    reader.readAsDataURL(file);
  });
}

export function ProductFormModal({ open, product, categories, onClose, onSaved }: Props) {
  const isEdit = Boolean(product);

  const [tab, setTab] = useState<ModalTab>('general');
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

  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadNote, setUploadNote] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setTab('general');
    setError('');
    setUploadNote(null);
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

  const uploadMultipleFiles = useCallback(
    async (fileList: File[]) => {
      const validFiles = fileList.filter(
        (f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|avif|svg|bmp)$/i.test(f.name)
      );
      if (validFiles.length === 0) {
        setError('Selecciona únicamente archivos de imagen (JPG, PNG, WEBP, GIF, AVIF o SVG).');
        return;
      }

      setUploading(true);
      setError('');
      setUploadNote(`Subiendo ${validFiles.length} imagen(es)...`);

      let uploadedOk = 0;
      let fallbackCount = 0;
      const newEntries: ProductImage[] = [];

      for (const file of validFiles) {
        let finalUrl: string | null = null;
        try {
          const fd = new FormData();
          fd.append('file', file);
          fd.append('folder', 'productos');
          const res = await fetch('/api/upload', { method: 'POST', body: fd });
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.url) {
            finalUrl = data.url;
            uploadedOk++;
          }
        } catch {
          // Intentar fallback comprimido abajo
        }

        if (!finalUrl) {
          try {
            finalUrl = await compressImageToDataUrl(file);
            fallbackCount++;
          } catch (err: any) {
            setError(err?.message || `No se pudo procesar "${file.name}".`);
          }
        }

        if (finalUrl) {
          newEntries.push({
            url: finalUrl,
            alt: name.trim() || file.name.replace(/\.[^.]+$/, ''),
          });
        }
      }

      if (newEntries.length > 0) {
        setImages((prev) => [...prev, ...newEntries]);
        if (fallbackCount > 0 && uploadedOk === 0) {
          setUploadNote(`✅ ${fallbackCount} imagen(es) optimizadas y cargadas correctamente.`);
        } else if (fallbackCount > 0) {
          setUploadNote(`✅ ${uploadedOk} subida(s) a la nube y ${fallbackCount} optimizada(s) localmente.`);
        } else {
          setUploadNote(`✅ ${uploadedOk} imagen(es) subida(s) a la nube correctamente.`);
        }
      } else {
        setUploadNote(null);
      }

      setUploading(false);
    },
    [name]
  );

  // Pegar imagen directamente desde portapapeles (Ctrl+V) cuando la pestaña Imágenes está abierta
  useEffect(() => {
    if (!open || tab !== 'images') return;
    const onPaste = (e: ClipboardEvent) => {
      const items = Array.from(e.clipboardData?.items || []);
      const files = items
        .filter((it) => it.type.startsWith('image/'))
        .map((it) => it.getAsFile())
        .filter((f): f is File => Boolean(f));
      if (files.length > 0) {
        e.preventDefault();
        uploadMultipleFiles(files);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [open, tab, uploadMultipleFiles]);

  if (!open) return null;

  const pNum = parseFloat(price);
  const cNum = parseFloat(compareAtPrice);
  const discountPct =
    !isNaN(pNum) && !isNaN(cNum) && cNum > pNum && cNum > 0
      ? Math.round(((cNum - pNum) / cNum) * 100)
      : null;
  const totalStock = variants.reduce((acc, v) => acc + (parseInt(v.stock || '0', 10) || 0), 0);
  const selectedCategoryName = categories.find((c) => c.id === categoryId)?.name || 'Sin categoría';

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
    setUploadNote('✅ Imagen agregada por URL.');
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
      setTab('general');
      setError('Completa los campos obligatorios marcados con * en la pestaña General.');
      return;
    }
    if (isNaN(pNum) || pNum <= 0) {
      setTab('general');
      setError('El precio debe ser mayor a 0.');
      return;
    }
    if (!isNaN(cNum) && cNum > 0 && cNum <= pNum) {
      setTab('general');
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
        setTab('variants');
        setError('Todas las variantes deben tener nombre y SKU.');
        return;
      }
      if (isNaN(vp) || vp < 0 || isNaN(vs) || vs < 0) {
        setTab('variants');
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
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="bg-[#112138] border-2 border-[#C5A46D]/50 sm:rounded-3xl w-full max-w-5xl max-h-screen sm:max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#0F1D30] via-[#172B46] to-[#0F1D30] border-b border-[#233F65] flex items-center justify-between shrink-0">
          <div className="min-w-0">
            <span className="text-[10px] uppercase tracking-widest font-bold text-[#C5A46D] flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" /> {isEdit ? 'Editor Profesional de Producto' : 'Nuevo Producto en Tienda'}
            </span>
            <h2 id="product-modal-title" className="font-serif-editorial text-xl sm:text-2xl font-bold text-white truncate">
              {name.trim() || (isEdit ? product!.name : 'Alta de producto')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="p-2 rounded-xl bg-[#0F1D30] border border-[#233F65] text-[#9CA3AF] hover:text-white hover:border-[#C5A46D] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 bg-[#0F1D30] border-b border-[#233F65] flex gap-1 overflow-x-auto shrink-0">
          {(
            [
              { id: 'general', label: '1. Información', icon: Tag },
              { id: 'variants', label: `2. Variantes (${variants.length})`, icon: Layers },
              { id: 'images', label: `3. Galería (${images.length})`, icon: ImageIcon },
              { id: 'preview', label: '4. Vista Previa', icon: Eye },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-4 py-3 text-xs font-bold border-b-2 whitespace-nowrap inline-flex items-center gap-1.5 transition cursor-pointer ${
                  active
                    ? 'border-[#C5A46D] text-[#C5A46D]'
                    : 'border-transparent text-[#9CA3AF] hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="overflow-y-auto flex-1 p-6 space-y-5">
            {error && (
              <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-700 text-xs text-red-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* TAB 1: INFORMACIÓN GENERAL */}
            {tab === 'general' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#C4CBD4] mb-1.5">Nombre del producto *</label>
                    <input
                      required
                      value={name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="Ej. Set de Torneo Profesional Staunton #6"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] focus:border-[#C5A46D] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#C4CBD4] mb-1.5">Slug (URL amigable) *</label>
                    <input
                      required
                      value={slug}
                      onChange={(e) => {
                        setSlugEdited(true);
                        setSlug(slugifyText(e.target.value));
                      }}
                      placeholder="set-torneo-staunton-6"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] font-mono focus:border-[#C5A46D] outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#C4CBD4] mb-1.5">SKU principal *</label>
                    <input
                      required
                      value={sku}
                      onChange={(e) => setSku(e.target.value.toUpperCase())}
                      placeholder="SET-TOR-001"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] font-mono focus:border-[#C5A46D] outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#C4CBD4] mb-1.5">Categoría *</label>
                    <select
                      required
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] focus:border-[#C5A46D] outline-none"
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
                    <label className="block text-xs font-bold text-[#C4CBD4] mb-1.5">Precio de venta (MXN) *</label>
                    <input
                      required
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="1500.00"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] focus:border-[#C5A46D] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#C4CBD4] mb-1.5">
                      Precio anterior / tachado
                      {discountPct !== null && (
                        <span className="ml-2 px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-600/60 text-emerald-300 text-[10px]">
                          -{discountPct}% DESCUENTO
                        </span>
                      )}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={compareAtPrice}
                      onChange={(e) => setCompareAtPrice(e.target.value)}
                      placeholder="1890.00"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] focus:border-[#C5A46D] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#C4CBD4] mb-1.5">Descripción corta (para tarjetas)</label>
                  <input
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    placeholder="Resumen atractivo en 1 línea"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] focus:border-[#C5A46D] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#C4CBD4] mb-1.5">Descripción completa *</label>
                  <textarea
                    required
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Materiales, medidas reglamentarias FIDE, qué incluye el paquete..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] focus:border-[#C5A46D] outline-none resize-y"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#C4CBD4] mb-1.5">Comentario del Maestro (opcional)</label>
                  <input
                    value={masterComment}
                    onChange={(e) => setMasterComment(e.target.value)}
                    placeholder="Nota o aval del MI Roberto Martín del Campo"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-xs text-[#FAF8F2] focus:border-[#C5A46D] outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <label className="p-3.5 rounded-xl bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D]/60 flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPublished}
                      onChange={(e) => setIsPublished(e.target.checked)}
                      className="w-4 h-4 accent-[#C5A46D]"
                    />
                    <div className="text-xs">
                      <strong className="text-white block">Publicado en la tienda</strong>
                      <span className="text-[11px] text-[#9CA3AF]">Visible para clientes y compras</span>
                    </div>
                  </label>
                  <label className="p-3.5 rounded-xl bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D]/60 flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAcademyRecommended}
                      onChange={(e) => setIsAcademyRecommended(e.target.checked)}
                      className="w-4 h-4 accent-[#C5A46D]"
                    />
                    <div className="text-xs">
                      <strong className="text-[#C5A46D] block">Avalado por la Academia</strong>
                      <span className="text-[11px] text-[#9CA3AF]">Muestra insignia dorada destacada</span>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {/* TAB 2: VARIANTES */}
            {tab === 'variants' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-[#9CA3AF]">
                    Gestiona presentaciones, precios, SKU y existencias. Stock total:{' '}
                    <strong className="text-[#C5A46D]">{totalStock} unidades</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={addVariant}
                    className="px-3.5 py-2 rounded-xl bg-[#C5A46D] text-[#0F1D30] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Nueva variante
                  </button>
                </div>

                <div className="space-y-3">
                  {variants.map((v, idx) => (
                    <div
                      key={v.id || `new-${idx}`}
                      className="p-4 rounded-2xl bg-[#0F1D30] border border-[#233F65] space-y-3"
                    >
                      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 text-xs">
                        <div className="col-span-2">
                          <label className="block text-[10px] font-bold text-[#9CA3AF] mb-1">Nombre *</label>
                          <input
                            required
                            value={v.name}
                            onChange={(e) => updateVariant(idx, { name: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg bg-[#172B46] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
                          />
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                          <label className="block text-[10px] font-bold text-[#9CA3AF] mb-1">SKU *</label>
                          <input
                            required
                            value={v.sku}
                            onChange={(e) => updateVariant(idx, { sku: e.target.value.toUpperCase() })}
                            className="w-full px-3 py-2 rounded-lg bg-[#172B46] border border-[#233F65] text-white font-mono focus:border-[#C5A46D] outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-[#9CA3AF] mb-1">Precio MXN *</label>
                          <input
                            required
                            type="number"
                            step="0.01"
                            min="0"
                            value={v.price}
                            onChange={(e) => updateVariant(idx, { price: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg bg-[#172B46] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-[#9CA3AF] mb-1">Stock *</label>
                          <input
                            required
                            type="number"
                            min="0"
                            value={v.stock}
                            onChange={(e) => updateVariant(idx, { stock: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg bg-[#172B46] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-[#9CA3AF] mb-1">Alerta mín.</label>
                          <input
                            type="number"
                            min="0"
                            value={v.minStockAlert}
                            onChange={(e) => updateVariant(idx, { minStockAlert: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg bg-[#172B46] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs items-end">
                        <div>
                          <label className="block text-[10px] font-bold text-[#9CA3AF] mb-1">Color</label>
                          <input
                            value={v.color}
                            onChange={(e) => updateVariant(idx, { color: e.target.value })}
                            placeholder="Verde / Nogal"
                            className="w-full px-3 py-2 rounded-lg bg-[#172B46] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-[#9CA3AF] mb-1">Material</label>
                          <input
                            value={v.material}
                            onChange={(e) => updateVariant(idx, { material: e.target.value })}
                            placeholder="Vinil / Madera"
                            className="w-full px-3 py-2 rounded-lg bg-[#172B46] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-[#9CA3AF] mb-1">Peso (kg)</label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={v.weightKg}
                            onChange={(e) => updateVariant(idx, { weightKg: e.target.value })}
                            placeholder="1.2"
                            className="w-full px-3 py-2 rounded-lg bg-[#172B46] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
                          />
                        </div>
                        <div className="flex justify-end">
                          {variants.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeVariant(idx)}
                              className="px-3 py-2 rounded-lg bg-red-950/60 border border-red-800/50 text-red-300 hover:bg-red-900 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Quitar
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: GALERÍA DE IMÁGENES (DRAG & DROP + MULTI + PASTE + URL) */}
            {tab === 'images' && (
              <div className="space-y-4">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const files = Array.from(e.dataTransfer.files || []);
                    if (files.length > 0) uploadMultipleFiles(files);
                  }}
                  className={`rounded-2xl border-2 border-dashed p-8 text-center transition ${
                    isDragging
                      ? 'border-[#C5A46D] bg-[#C5A46D]/15 scale-[1.01]'
                      : 'border-[#233F65] bg-[#0F1D30] hover:border-[#C5A46D]/70'
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#172B46] border border-[#C5A46D]/50 flex items-center justify-center mx-auto mb-3 text-[#C5A46D]">
                    {uploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6" />}
                  </div>
                  <p className="text-sm font-bold text-white">
                    {uploading ? 'Subiendo imágenes...' : 'Arrastra aquí tus imágenes o haz clic para seleccionar'}
                  </p>
                  <p className="text-[11px] text-[#9CA3AF] mt-1 mb-4">
                    Soporta múltiples archivos a la vez (JPG, PNG, WEBP, GIF, AVIF, SVG) o pegar captura con <kbd className="px-1.5 py-0.5 rounded bg-[#172B46] text-[#C5A46D]">Ctrl+V</kbd>.
                  </p>
                  <label className="px-5 py-2.5 rounded-xl bg-[#C5A46D] hover:bg-[#D4B785] text-[#0F1D30] text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer transition">
                    <Upload className="w-4 h-4" />
                    <span>Seleccionar archivo(s)</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={uploading}
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        if (files.length > 0) uploadMultipleFiles(files);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                {uploadNote && (
                  <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-700/60 text-xs text-emerald-200 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{uploadNote}</span>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <input
                    value={newImgUrl}
                    onChange={(e) => setNewImgUrl(e.target.value)}
                    placeholder="O pega URL externa de imagen (https://...)"
                    className="flex-1 min-w-[220px] px-3.5 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-xs text-white focus:border-[#C5A46D] outline-none"
                  />
                  <button
                    type="button"
                    onClick={addImageByUrl}
                    className="px-4 py-2.5 rounded-xl bg-[#172B46] border border-[#C5A46D]/60 hover:bg-[#C5A46D] hover:text-[#0F1D30] text-xs font-bold text-[#C5A46D] cursor-pointer transition"
                  >
                    Agregar URL
                  </button>
                </div>

                {images.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {images.map((im, idx) => (
                      <div
                        key={`${idx}-${im.url.slice(0, 40)}`}
                        className={`rounded-2xl bg-[#0F1D30] border overflow-hidden flex flex-col ${
                          idx === 0 ? 'border-[#C5A46D] ring-1 ring-[#C5A46D]/40' : 'border-[#233F65]'
                        }`}
                      >
                        <div className="relative aspect-square bg-[#172B46] overflow-hidden">
                          <img
                            src={im.url}
                            alt={im.alt || name}
                            className="w-full h-full object-cover"
                          />
                          {idx === 0 && (
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#C5A46D] text-[#0F1D30] text-[10px] font-black inline-flex items-center gap-1 shadow">
                              <Star className="w-3 h-3 fill-current" /> Principal
                            </span>
                          )}
                        </div>
                        <div className="p-2.5 space-y-2">
                          <input
                            value={im.alt || ''}
                            onChange={(e) =>
                              setImages((prev) =>
                                prev.map((x, i) => (i === idx ? { ...x, alt: e.target.value } : x))
                              )
                            }
                            placeholder="Texto alternativo (SEO)"
                            className="w-full px-2 py-1 rounded bg-[#172B46] border border-[#233F65] text-[11px] text-white outline-none"
                          />
                          <div className="flex items-center justify-between gap-1">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => moveImage(idx, -1)}
                                disabled={idx === 0}
                                title="Mover izquierda"
                                className="p-1.5 rounded bg-[#172B46] text-[#C4CBD4] disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowLeft className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveImage(idx, 1)}
                                disabled={idx === images.length - 1}
                                title="Mover derecha"
                                className="p-1.5 rounded bg-[#172B46] text-[#C4CBD4] disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowRight className="w-3 h-3" />
                              </button>
                              {idx > 0 && (
                                <button
                                  type="button"
                                  onClick={() => makeMainImage(idx)}
                                  title="Marcar como principal"
                                  className="px-2 py-1 rounded bg-[#172B46] text-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#0F1D30] text-[10px] font-bold cursor-pointer"
                                >
                                  Principal
                                </button>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                              title="Eliminar imagen"
                              className="p-1.5 rounded bg-red-950/70 text-red-300 hover:bg-red-900 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: VISTA PREVIA EN TIENDA */}
            {tab === 'preview' && (
              <div className="flex flex-col items-center py-4 space-y-4">
                <p className="text-xs text-[#9CA3AF]">Así se verá la tarjeta del producto en la tienda:</p>
                <div className="w-full max-w-xs rounded-2xl bg-[#0F1D30] border border-[#C5A46D]/40 overflow-hidden shadow-2xl">
                  <div className="relative aspect-square bg-[#172B46] flex items-center justify-center overflow-hidden">
                    {images[0]?.url ? (
                      <img src={images[0].url} alt={name} className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-12 h-12 text-[#233F65]" />
                    )}
                    {discountPct !== null && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-black">
                        -{discountPct}%
                      </span>
                    )}
                    {isAcademyRecommended && (
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#C5A46D] text-[#0F1D30] text-[10px] font-black">
                        ★ Avalado
                      </span>
                    )}
                  </div>
                  <div className="p-4 space-y-2">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-[#C5A46D]">
                      {selectedCategoryName}
                    </span>
                    <h3 className="font-serif-editorial text-lg font-bold text-white leading-snug">
                      {name || 'Nombre del producto'}
                    </h3>
                    {shortDescription && (
                      <p className="text-xs text-[#C4CBD4] line-clamp-2">{shortDescription}</p>
                    )}
                    <div className="flex items-baseline gap-2 pt-1">
                      <strong className="text-xl font-extrabold text-[#C5A46D]">
                        ${isNaN(pNum) ? '0.00' : pNum.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN
                      </strong>
                      {!isNaN(cNum) && cNum > pNum && (
                        <span className="text-xs text-[#9CA3AF] line-through">
                          ${cNum.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-[11px] pt-2 border-t border-[#233F65]">
                      <span className={totalStock > 0 ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                        {totalStock > 0 ? `${totalStock} disponibles` : 'Agotado'}
                      </span>
                      <span className={isPublished ? 'text-[#C5A46D]' : 'text-[#9CA3AF]'}>
                        {isPublished ? 'Publicado' : 'Oculto'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer sticky */}
          <div className="px-6 py-4 bg-[#0F1D30] border-t border-[#233F65] flex flex-wrap items-center justify-between gap-3 shrink-0">
            <span className="text-[11px] text-[#9CA3AF]">
              {images.length === 0 ? 'Tip: agrega al menos una imagen en la pestaña Galería.' : `${images.length} imagen(es) · ${variants.length} variante(s)`}
            </span>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-[#233F65] text-xs font-bold text-[#C4CBD4] hover:text-white cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="px-6 py-2.5 rounded-xl bg-[#C5A46D] hover:bg-[#D4B785] text-[#0F1D30] text-xs font-extrabold uppercase tracking-wider disabled:opacity-50 cursor-pointer shadow-lg"
              >
                {saving ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear producto'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
