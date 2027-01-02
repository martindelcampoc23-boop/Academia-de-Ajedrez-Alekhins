'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Upload,
  FileText,
  Database,
  Trash2,
  Play,
  Eye,
  Cloud,
  Search,
  ChevronLeft,
} from 'lucide-react';
import { parsePgnDatabase, type ParsedPgnGame } from '@/lib/pgnUtils';

interface LibraryItem {
  id: string;
  kind: 'pgn' | 'pdf';
  title: string;
  url: string | null;
  hasInlinePgn: boolean;
  gameCount: number;
  fileSize: number;
  uploadedBy: string;
  createdAt: string;
}

interface AulaLibraryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  isTeacher: boolean;
  onLoadPgnGame: (game: ParsedPgnGame, dbTitle: string) => void;
  onShowPdf: (pdf: { id: string; title: string; url: string }) => void;
}

export function AulaLibraryDrawer({
  isOpen,
  onClose,
  isTeacher,
  onLoadPgnGame,
  onShowPdf,
}: AulaLibraryDrawerProps) {
  const [tab, setTab] = useState<'pgn' | 'pdf'>('pgn');
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // Cargar PGN pegado
  const [pgnTitle, setPgnTitle] = useState('');
  const [pgnPaste, setPgnPaste] = useState('');

  // Cargar PDF por URL
  const [pdfTitle, setPdfTitle] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');

  // Explorador de partidas dentro de una base PGN abierta
  const [openedDbTitle, setOpenedDbTitle] = useState<string | null>(null);
  const [openedGames, setOpenedGames] = useState<ParsedPgnGame[]>([]);
  const [gameSearch, setGameSearch] = useState('');

  const loadLibrary = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/aula-virtual/library', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.items)) setItems(data.items);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      loadLibrary();
      setMsg(null);
    }
  }, [isOpen, loadLibrary]);

  if (!isOpen) return null;

  const uploadToSupabase = async (file: File): Promise<string | null> => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'partidas');
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (!res.ok) {
      setMsg(`❌ ${data.error || 'Error al subir archivo'}`);
      return null;
    }
    return data.url as string;
  };

  const handlePgnFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMsg('Procesando y guardando base PGN en la nube...');
    try {
      const text = await file.text();
      const games = parsePgnDatabase(text);
      if (games.length === 0) {
        setMsg('❌ No se encontraron partidas PGN válidas en el archivo.');
        return;
      }

      // Intentar guardar en Supabase Storage; si falla (ej. bucket no creado), respaldar texto inline
      let cloudUrl: string | undefined;
      try {
        const u = await uploadToSupabase(file);
        if (u) cloudUrl = u;
      } catch {}

      const title = file.name.replace(/\.pgn$/i, '');
      const saveRes = await fetch('/api/aula-virtual/library', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'pgn',
          title,
          url: cloudUrl,
          pgnText: !cloudUrl || text.length <= 120000 ? text.slice(0, 145000) : undefined,
          gameCount: games.length,
          fileSize: file.size,
        }),
      });

      if (saveRes.ok) {
        setMsg(`✅ Base "${title}" guardada en la nube (${games.length} partida(s)).`);
        setOpenedDbTitle(title);
        setOpenedGames(games);
        loadLibrary();
      } else {
        setMsg('❌ No se pudo guardar en la biblioteca.');
      }
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handlePastePgn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pgnPaste.trim()) return;
    setUploading(true);
    setMsg(null);
    try {
      const games = parsePgnDatabase(pgnPaste);
      if (games.length === 0) {
        setMsg('❌ PGN inválido. Verifica las jugadas o encabezados.');
        return;
      }
      const title = pgnTitle.trim() || `${games[0].white} vs ${games[0].black}`;
      const res = await fetch('/api/aula-virtual/library', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'pgn',
          title,
          pgnText: pgnPaste.slice(0, 145000),
          gameCount: games.length,
        }),
      });
      if (res.ok) {
        setMsg(`✅ "${title}" guardado en la nube (${games.length} partida(s)).`);
        setPgnTitle('');
        setPgnPaste('');
        setOpenedDbTitle(title);
        setOpenedGames(games);
        loadLibrary();
      }
    } finally {
      setUploading(false);
    }
  };

  const handleOpenSavedPgn = async (item: LibraryItem) => {
    setUploading(true);
    setMsg('Abriendo base de partidas...');
    try {
      let rawText = '';
      if (item.url) {
        try {
          const r = await fetch(item.url);
          if (r.ok) rawText = await r.text();
        } catch {}
      }
      if (!rawText && item.hasInlinePgn) {
        const r = await fetch(`/api/aula-virtual/library?id=${encodeURIComponent(item.id)}`);
        if (r.ok) {
          const d = await r.json();
          rawText = d.item?.pgnText || '';
        }
      }
      if (!rawText) {
        setMsg('❌ No se pudo leer el contenido del PGN.');
        return;
      }
      const games = parsePgnDatabase(rawText);
      if (games.length === 0) {
        setMsg('❌ No se encontraron partidas válidas.');
        return;
      }
      setOpenedDbTitle(item.title);
      setOpenedGames(games);
      setMsg(null);
    } finally {
      setUploading(false);
    }
  };

  const handlePdfFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMsg('Subiendo PDF a la nube...');
    try {
      const url = await uploadToSupabase(file);
      if (!url) return;
      const title = file.name.replace(/\.pdf$/i, '');
      const res = await fetch('/api/aula-virtual/library', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'pdf',
          title,
          url,
          fileSize: file.size,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setMsg(`✅ PDF "${title}" guardado en la nube.`);
        loadLibrary();
        if (data.item) {
          onShowPdf({ id: data.item.id, title: data.item.title, url });
          onClose();
        }
      }
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSavePdfUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfUrl.trim() || !pdfTitle.trim()) return;
    setUploading(true);
    try {
      const res = await fetch('/api/aula-virtual/library', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'pdf',
          title: pdfTitle.trim(),
          url: pdfUrl.trim(),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setPdfTitle('');
        setPdfUrl('');
        loadLibrary();
        if (data.item) {
          onShowPdf({ id: data.item.id, title: data.item.title, url: data.item.url });
          onClose();
        }
      } else {
        setMsg('❌ URL inválida.');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este archivo de la biblioteca en la nube?')) return;
    const res = await fetch(`/api/aula-virtual/library?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) setItems((prev) => prev.filter((x) => x.id !== id));
  };

  const pgnItems = items.filter((i) => i.kind === 'pgn');
  const pdfItems = items.filter((i) => i.kind === 'pdf');
  const filteredGames = openedGames.filter((g) => {
    const q = gameSearch.trim().toLowerCase();
    if (!q) return true;
    return `${g.white} ${g.black} ${g.event} ${g.eco} ${g.date}`.toLowerCase().includes(q);
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#172B46] border-2 border-[#C5A46D] rounded-3xl max-w-3xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0F1D30] border-b border-[#233F65] flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-widest font-bold text-[#C5A46D] flex items-center gap-1.5">
              <Cloud className="w-3.5 h-3.5" /> Guardado en la nube • Sincronizado para toda la clase
            </span>
            <h2 className="font-serif-editorial text-xl font-bold text-white">
              Biblioteca PGN, Bases de Partidas y PDFs
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-[#172B46] text-[#C4CBD4] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-3 flex gap-2 border-b border-[#233F65]">
          <button
            type="button"
            onClick={() => {
              setTab('pgn');
              setOpenedDbTitle(null);
            }}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 cursor-pointer ${
              tab === 'pgn' ? 'border-[#C5A46D] text-[#C5A46D]' : 'border-transparent text-[#9CA3AF]'
            }`}
          >
            <Database className="w-4 h-4" /> Bases PGN ({pgnItems.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('pdf')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 cursor-pointer ${
              tab === 'pdf' ? 'border-[#C5A46D] text-[#C5A46D]' : 'border-transparent text-[#9CA3AF]'
            }`}
          >
            <FileText className="w-4 h-4" /> Documentos PDF ({pdfItems.length})
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
          {msg && (
            <div className="p-3 rounded-xl bg-[#0F1D30] border border-[#C5A46D]/60 text-white font-semibold">
              {msg}
            </div>
          )}

          {tab === 'pgn' && openedDbTitle ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setOpenedDbTitle(null)}
                  className="text-[#C5A46D] font-bold inline-flex items-center gap-1 hover:underline cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> Volver a bases guardadas
                </button>
                <span className="font-bold text-white">{openedDbTitle} ({openedGames.length} partidas)</span>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={gameSearch}
                  onChange={(e) => setGameSearch(e.target.value)}
                  placeholder="Buscar jugador, evento o código ECO..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0F1D30] border border-[#233F65] text-white outline-none focus:border-[#C5A46D]"
                />
              </div>

              <div className="space-y-2 max-h-80 overflow-y-auto">
                {filteredGames.map((g) => (
                  <div
                    key={g.index}
                    className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate">
                        {g.white} vs {g.black} <span className="text-[#C5A46D]">({g.result})</span>
                      </p>
                      <p className="text-[11px] text-[#9CA3AF] truncate">
                        {g.event} {g.date ? `· ${g.date}` : ''} {g.eco ? `· ${g.eco}` : ''} · {g.moves.length} jugadas
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onLoadPgnGame(g, openedDbTitle);
                        onClose();
                      }}
                      className="btn-dorado px-3 py-1.5 text-[11px] font-extrabold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Play className="w-3 h-3 fill-current" /> Reproducir
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : tab === 'pgn' ? (
            <>
              {isTeacher && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[#0F1D30] border border-[#233F65] space-y-3">
                    <h3 className="font-bold text-[#C5A46D] flex items-center gap-1.5">
                      <Upload className="w-4 h-4" /> Subir archivo .PGN o Base de datos
                    </h3>
                    <p className="text-[11px] text-[#9CA3AF]">
                      Soporta 1 partida o bases completas multi-partida. Se guarda automáticamente en la nube.
                    </p>
                    <label className="btn-dorado w-full py-2.5 text-center font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" /> {uploading ? 'Subiendo...' : 'Seleccionar .PGN'}
                      <input type="file" accept=".pgn,text/plain" className="hidden" onChange={handlePgnFile} disabled={uploading} />
                    </label>
                  </div>

                  <form onSubmit={handlePastePgn} className="p-4 rounded-2xl bg-[#0F1D30] border border-[#233F65] space-y-2">
                    <h3 className="font-bold text-[#C5A46D]">O pegar texto PGN</h3>
                    <input
                      type="text"
                      value={pgnTitle}
                      onChange={(e) => setPgnTitle(e.target.value)}
                      placeholder="Nombre (ej. Partidas de Alekhine)"
                      className="w-full px-3 py-1.5 rounded-lg bg-[#172B46] border border-[#233F65] text-white outline-none"
                    />
                    <textarea
                      rows={3}
                      value={pgnPaste}
                      onChange={(e) => setPgnPaste(e.target.value)}
                      placeholder='[Event "Ejemplo"] 1. e4 e5 2. Nf3 Nc6...'
                      className="w-full px-3 py-1.5 rounded-lg bg-[#172B46] border border-[#233F65] text-white font-mono text-[11px] outline-none resize-none"
                    />
                    <button
                      type="submit"
                      disabled={uploading || !pgnPaste.trim()}
                      className="btn-navy-outline w-full py-2 font-bold cursor-pointer disabled:opacity-40"
                    >
                      Guardar y abrir PGN
                    </button>
                  </form>
                </div>
              )}

              <div className="space-y-2">
                <h3 className="font-bold text-white uppercase tracking-wider text-[11px]">
                  Bases PGN guardadas en la nube
                </h3>
                {loading ? (
                  <p className="text-[#9CA3AF]">Cargando biblioteca...</p>
                ) : pgnItems.length === 0 ? (
                  <p className="text-[#9CA3AF] py-4 text-center">Aún no hay bases PGN guardadas.</p>
                ) : (
                  pgnItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <strong className="text-white block truncate">{item.title}</strong>
                        <span className="text-[11px] text-[#9CA3AF]">
                          {item.gameCount || 1} partida(s) · {item.uploadedBy} ·{' '}
                          {new Date(item.createdAt).toLocaleDateString('es-MX')}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleOpenSavedPgn(item)}
                          className="btn-dorado px-3 py-1.5 text-[11px] font-extrabold cursor-pointer"
                        >
                          Abrir partidas
                        </button>
                        {isTeacher && (
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            className="p-1.5 rounded-lg bg-[#172B46] text-red-400 hover:text-red-300 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <>
              {isTeacher && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[#0F1D30] border border-[#233F65] space-y-3">
                    <h3 className="font-bold text-[#C5A46D] flex items-center gap-1.5">
                      <Upload className="w-4 h-4" /> Subir archivo PDF (máx. 10 MB)
                    </h3>
                    <p className="text-[11px] text-[#9CA3AF]">
                      Se guarda en la nube y se muestra en vivo a todos los alumnos dentro del Aula Virtual.
                    </p>
                    <label className="btn-dorado w-full py-2.5 text-center font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" /> {uploading ? 'Subiendo...' : 'Seleccionar .PDF'}
                      <input type="file" accept="application/pdf" className="hidden" onChange={handlePdfFile} disabled={uploading} />
                    </label>
                  </div>

                  <form onSubmit={handleSavePdfUrl} className="p-4 rounded-2xl bg-[#0F1D30] border border-[#233F65] space-y-2">
                    <h3 className="font-bold text-[#C5A46D]">O enlazar PDF externo</h3>
                    <input
                      type="text"
                      required
                      value={pdfTitle}
                      onChange={(e) => setPdfTitle(e.target.value)}
                      placeholder="Título del documento"
                      className="w-full px-3 py-1.5 rounded-lg bg-[#172B46] border border-[#233F65] text-white outline-none"
                    />
                    <input
                      type="url"
                      required
                      value={pdfUrl}
                      onChange={(e) => setPdfUrl(e.target.value)}
                      placeholder="https://.../material.pdf"
                      className="w-full px-3 py-1.5 rounded-lg bg-[#172B46] border border-[#233F65] text-white outline-none"
                    />
                    <button type="submit" disabled={uploading} className="btn-navy-outline w-full py-2 font-bold cursor-pointer">
                      Guardar y mostrar
                    </button>
                  </form>
                </div>
              )}

              <div className="space-y-2">
                <h3 className="font-bold text-white uppercase tracking-wider text-[11px]">
                  PDFs guardados en la nube
                </h3>
                {pdfItems.length === 0 ? (
                  <p className="text-[#9CA3AF] py-4 text-center">Aún no hay PDFs guardados.</p>
                ) : (
                  pdfItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <strong className="text-white block truncate">{item.title}</strong>
                        <span className="text-[11px] text-[#9CA3AF]">
                          {item.uploadedBy} · {new Date(item.createdAt).toLocaleDateString('es-MX')}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {item.url && (
                          <button
                            type="button"
                            onClick={() => {
                              onShowPdf({ id: item.id, title: item.title, url: item.url! });
                              onClose();
                            }}
                            className="btn-dorado px-3 py-1.5 text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" /> {isTeacher ? 'Mostrar a clase' : 'Ver PDF'}
                          </button>
                        )}
                        {isTeacher && (
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            className="p-1.5 rounded-lg bg-[#172B46] text-red-400 hover:text-red-300 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
