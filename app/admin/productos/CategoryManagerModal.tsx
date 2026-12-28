'use client';

import React, { useState } from 'react';
import { X, Plus, Pencil, Trash2, Check, AlertCircle } from 'lucide-react';
import type { Category } from './types';
import { slugifyText } from './types';

interface Props {
  open: boolean;
  categories: Category[];
  onClose: () => void;
  onChanged: () => void;
}

export function CategoryManagerModal({ open, categories, onClose, onChanged }: Props) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editSlug, setEditSlug] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const createCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/admin/categorias', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), slug: slug.trim() || slugifyText(name) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo crear la categoría.');
      setName('');
      setSlug('');
      onChanged();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const saveEdit = async (id: string) => {
    setError('');
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/categorias/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editName.trim(), slug: editSlug.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo actualizar.');
      setEditingId(null);
      onChanged();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const deleteCategory = async (id: string) => {
    setError('');
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/categorias/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo eliminar.');
      onChanged();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Administrar categorías"
    >
      <div className="bg-[#172B46] border border-[#233F65] rounded-2xl w-full max-w-xl max-h-[88vh] flex flex-col shadow-2xl">
        <div className="px-5 py-4 border-b border-[#233F65] flex items-center justify-between">
          <h2 className="font-serif-editorial text-lg font-bold text-white">Categorías de la tienda</h2>
          <button type="button" onClick={onClose} className="p-1.5 text-[#9CA3AF] hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-red-950/60 border border-red-800 text-xs text-red-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={createCategory} className="flex flex-wrap gap-2">
            <input
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setSlug(slugifyText(e.target.value));
              }}
              placeholder="Nueva categoría..."
              className="flex-1 min-w-[160px] px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-white focus:border-[#C5A46D] outline-none"
            />
            <input
              required
              value={slug}
              onChange={(e) => setSlug(slugifyText(e.target.value))}
              placeholder="slug-url"
              className="w-36 px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-white font-mono focus:border-[#C5A46D] outline-none"
            />
            <button
              type="submit"
              disabled={busy}
              className="px-3.5 py-2 rounded-lg bg-[#C5A46D] text-[#0F1D30] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" /> Crear
            </button>
          </form>

          <div className="space-y-2">
            {categories.map((c) => (
              <div
                key={c.id}
                className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65] flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                {editingId === c.id ? (
                  <div className="flex-1 flex flex-wrap gap-2">
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="flex-1 min-w-[120px] px-2.5 py-1.5 rounded bg-[#172B46] border border-[#233F65] text-white outline-none"
                    />
                    <input
                      value={editSlug}
                      onChange={(e) => setEditSlug(slugifyText(e.target.value))}
                      className="w-32 px-2.5 py-1.5 rounded bg-[#172B46] border border-[#233F65] text-white font-mono outline-none"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => saveEdit(c.id)}
                      className="px-2.5 py-1.5 rounded bg-emerald-600 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" /> Guardar
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-2.5 py-1.5 rounded border border-[#233F65] text-[#C4CBD4] cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <>
                    <div>
                      <strong className="text-white">{c.name}</strong>
                      <span className="text-[#9CA3AF] font-mono ml-2">/{c.slug}</span>
                      {c._count && (
                        <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-[#172B46] text-[#C5A46D]">
                          {c._count.products} prod.
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(c.id);
                          setEditName(c.name);
                          setEditSlug(c.slug);
                        }}
                        title="Renombrar"
                        className="p-1.5 rounded bg-[#172B46] border border-[#233F65] text-[#C4CBD4] hover:text-[#C5A46D] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => deleteCategory(c.id)}
                        title="Eliminar"
                        className="p-1.5 rounded bg-red-950/50 border border-red-800/50 text-red-300 hover:bg-red-900 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
