'use client';

import React, { useMemo, useState } from 'react';
import { Video, ExternalLink, Copy, Check, RefreshCw, MonitorUp } from 'lucide-react';

export type JitsiServer = 'meet.ffmuc.net' | 'meet.jit.si' | 'jitsi.riot.im';

const SERVER_LABELS: Record<JitsiServer, string> = {
  'meet.ffmuc.net': 'Jitsi Rápido (sin login)',
  'meet.jit.si': 'Jitsi Oficial (meet.jit.si)',
  'jitsi.riot.im': 'Jitsi Comunitario (Element)',
};

interface JitsiMeetPanelProps {
  roomCode: string;
  displayName: string;
  server: JitsiServer;
  isTeacher: boolean;
  onServerChange?: (next: JitsiServer) => void;
  heightClass?: string;
}

export function JitsiMeetPanel({
  roomCode,
  displayName,
  server,
  isTeacher,
  onServerChange,
  heightClass = 'h-[480px] lg:h-[580px]',
}: JitsiMeetPanelProps) {
  const [joined, setJoined] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const [shareTip, setShareTip] = useState(false);

  const safeRoom = useMemo(() => {
    const clean = roomCode.replace(/[^a-zA-Z0-9]/g, '');
    return `AcademiaAlekhins${clean || 'AulaPrincipal'}`;
  }, [roomCode]);

  const jitsiUrl = useMemo(() => {
    const encodedName = encodeURIComponent(displayName || 'Participante');
    return `https://${server}/${safeRoom}#userInfo.displayName="${encodedName}"&config.prejoinPageEnabled=false&config.startWithAudioMuted=false&config.startWithVideoMuted=false&config.disableDeepLinking=true&interfaceConfig.SHOW_JITSI_WATERMARK=false`;
  }, [server, safeRoom, displayName]);

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(`https://${server}/${safeRoom}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <div className="rounded-2xl bg-[#172B46] border border-[#233F65] overflow-hidden flex flex-col shadow-xl">
      {/* Barra superior de control de videollamada */}
      <div className="px-4 py-3 bg-[#0F1D30] border-b border-[#233F65] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Video className="w-4 h-4 text-[#C5A46D] shrink-0" />
          <span className="text-xs font-bold text-white truncate">Videollamada Jitsi</span>
          <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-emerald-950/70 border border-emerald-700/50 text-[10px] font-mono text-emerald-300">
            {safeRoom}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {isTeacher && onServerChange && (
            <select
              value={server}
              onChange={(e) => onServerChange(e.target.value as JitsiServer)}
              className="px-2 py-1 rounded-lg bg-[#172B46] border border-[#233F65] text-[10px] font-semibold text-[#FAF8F2] outline-none"
              title="Cambiar servidor de Jitsi"
            >
              {(Object.keys(SERVER_LABELS) as JitsiServer[]).map((srv) => (
                <option key={srv} value={srv}>
                  {SERVER_LABELS[srv]}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={copyUrl}
            title="Copiar enlace de videollamada"
            className="p-1.5 rounded-lg bg-[#172B46] border border-[#233F65] hover:border-[#C5A46D] text-[#C4CBD4] hover:text-white cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          {joined && (
            <button
              type="button"
              onClick={() => {
                setShareTip(true);
                setTimeout(() => setShareTip(false), 5000);
              }}
              title="Compartir pantalla (PDF, ChessBase, navegador)"
              className="px-2 py-1 rounded-lg bg-[#C5A46D]/20 border border-[#C5A46D]/60 hover:bg-[#C5A46D] hover:text-[#0F1D30] text-[10px] font-bold text-[#C5A46D] inline-flex items-center gap-1 cursor-pointer transition"
            >
              <MonitorUp className="w-3.5 h-3.5" /> Compartir pantalla
            </button>
          )}
          {joined && (
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              title="Reconectar videollamada"
              className="p-1.5 rounded-lg bg-[#172B46] border border-[#233F65] hover:border-[#C5A46D] text-[#C4CBD4] hover:text-white cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
          <a
            href={`https://${server}/${safeRoom}`}
            target="_blank"
            rel="noopener noreferrer"
            title="Abrir en ventana nueva"
            className="p-1.5 rounded-lg bg-[#172B46] border border-[#233F65] hover:border-[#C5A46D] text-[#C5A46D]"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Aviso rápido de compartir pantalla */}
      {shareTip && (
        <div className="px-4 py-2 bg-[#C5A46D]/15 border-b border-[#C5A46D]/50 text-[11px] text-[#FAF8F2]">
          Para compartir tu pantalla (PDF, ChessBase o ventana), pulsa el ícono{' '}
          <strong className="text-[#C5A46D]">Monitor / Compartir pantalla</strong> en la barra inferior de Jitsi.
        </div>
      )}

      {/* Área de video */}
      {joined ? (
        <iframe
          key={`${server}-${safeRoom}-${reloadKey}`}
          src={jitsiUrl}
          title="Videollamada Aula Virtual Academia Alekhins"
          allow="camera; microphone; fullscreen; display-capture; autoplay; clipboard-write"
          allowFullScreen
          className={`w-full ${heightClass} bg-black border-0`}
        />
      ) : (
        <div
          className={`w-full ${heightClass} bg-gradient-to-br from-[#0F1D30] via-[#13253D] to-[#0B1626] flex flex-col items-center justify-center p-6 text-center space-y-4`}
        >
          <div className="w-16 h-16 rounded-2xl bg-[#172B46] border-2 border-[#C5A46D]/60 flex items-center justify-center text-[#C5A46D] shadow-lg">
            <Video className="w-8 h-8" />
          </div>
          <div className="space-y-1.5 max-w-sm">
            <h3 className="font-serif-editorial text-xl font-bold text-white">Conectar a la Videollamada</h3>
            <p className="text-xs text-[#C4CBD4] leading-relaxed">
              Únete con tu cámara y micrófono vía <strong>Jitsi ({server})</strong>. Al entrar podrás ver y escuchar al maestro y a tus compañeros mientras comparten el tablero simultáneamente.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setJoined(true)}
            className="btn-dorado text-xs uppercase font-extrabold py-3 px-7 inline-flex items-center gap-2 cursor-pointer"
          >
            <Video className="w-4 h-4" /> Unirme a la videollamada
          </button>
          <p className="text-[10px] text-[#9CA3AF]">
            ¿Problemas con permisos? También puedes{' '}
            <a
              href={`https://${server}/${safeRoom}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#C5A46D] underline"
            >
              abrir Jitsi en pestaña nueva
            </a>
            .
          </p>
        </div>
      )}
    </div>
  );
}
