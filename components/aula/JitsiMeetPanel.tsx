'use client';

import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Video, ExternalLink, Copy, Check, RefreshCw, MonitorUp, Link2 } from 'lucide-react';

export type JitsiServer = 'jitsi.riot.im' | 'vdo.ninja' | 'jitsi.member.fsf.org' | 'meet.jit.si';

const SERVER_LABELS: Record<JitsiServer, string> = {
  'jitsi.riot.im': 'Jitsi Element (recomendado, embebido)',
  'vdo.ninja': 'VDO.Ninja WebRTC (sin login, ultra rápido)',
  'jitsi.member.fsf.org': 'Jitsi FSF (abierto, embebido)',
  'meet.jit.si': 'Jitsi Oficial (meet.jit.si)',
};

interface JitsiMeetPanelProps {
  roomCode: string;
  displayName: string;
  server: JitsiServer;
  isTeacher: boolean;
  customMeetingUrl?: string | null;
  onServerChange?: (next: JitsiServer) => void;
  onCustomUrlChange?: (url: string | null) => void;
  heightClass?: string;
}

export function JitsiMeetPanel({
  roomCode,
  displayName,
  server,
  isTeacher,
  customMeetingUrl = null,
  onServerChange,
  onCustomUrlChange,
  heightClass = 'h-[480px] lg:h-[580px]',
}: JitsiMeetPanelProps) {
  const [joined, setJoined] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const [shareTip, setShareTip] = useState(false);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customDraft, setCustomDraft] = useState(customMeetingUrl || '');
  const jitsiMountRef = useRef<HTMLDivElement | null>(null);
  const apiRef = useRef<any>(null);

  const safeRoom = useMemo(() => {
    const clean = roomCode.replace(/[^a-zA-Z0-9]/g, '');
    return `AcademiaAlekhins${clean || 'AulaPrincipal'}`;
  }, [roomCode]);

  const directUrl = useMemo(() => {
    if (customMeetingUrl) return customMeetingUrl;
    if (server === 'vdo.ninja') {
      return `https://vdo.ninja/?room=${encodeURIComponent(safeRoom)}&label=${encodeURIComponent(displayName || 'Participante')}&cleanoutput&autostart`;
    }
    return `https://${server}/${safeRoom}`;
  }, [server, safeRoom, displayName, customMeetingUrl]);

  // Para servidores Jitsi compatibles, cargar `external_api.js` oficial (con permisos de cámara, mic y compartir pantalla)
  useEffect(() => {
    if (!joined || server === 'vdo.ninja' || customMeetingUrl) return;
    const mountEl = jitsiMountRef.current;
    if (!mountEl) return;

    let cancelled = false;
    mountEl.innerHTML = '';

    const initJitsi = () => {
      if (cancelled || !jitsiMountRef.current) return;
      const JitsiAPI = (window as any).JitsiMeetExternalAPI;
      if (!JitsiAPI) return;
      try {
        apiRef.current?.dispose?.();
      } catch {}
      try {
        apiRef.current = new JitsiAPI(server, {
          roomName: safeRoom,
          parentNode: jitsiMountRef.current,
          width: '100%',
          height: '100%',
          userInfo: {
            displayName: displayName || 'Participante',
          },
          configOverwrite: {
            prejoinPageEnabled: false,
            startWithAudioMuted: false,
            startWithVideoMuted: false,
            disableDeepLinking: true,
          },
          interfaceConfigOverwrite: {
            SHOW_JITSI_WATERMARK: false,
            SHOW_WATERMARK_FOR_GUESTS: false,
            TOOLBAR_BUTTONS: [
              'microphone',
              'camera',
              'desktop',
              'fullscreen',
              'hangup',
              'chat',
              'raisehand',
              'tileview',
              'settings',
            ],
          },
        });
      } catch (err) {
        console.warn('[JitsiMeetExternalAPI]', err);
      }
    };

    const scriptId = `jitsi-api-${server.replace(/[^a-z0-9]/g, '')}`;
    const existingScript = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (existingScript && (window as any).JitsiMeetExternalAPI) {
      initJitsi();
    } else {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = `https://${server}/external_api.js`;
      script.async = true;
      script.onload = initJitsi;
      document.body.appendChild(script);
    }

    return () => {
      cancelled = true;
      try {
        apiRef.current?.dispose?.();
        apiRef.current = null;
      } catch {}
    };
  }, [joined, server, safeRoom, displayName, reloadKey, customMeetingUrl]);

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(directUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const handleScreenShare = () => {
    // Si estamos usando Jitsi External API, ejecutar directamente el comando de compartir pantalla!
    if (apiRef.current?.executeCommand) {
      try {
        apiRef.current.executeCommand('toggleShareScreen');
        return;
      } catch {}
    }
    setShareTip(true);
    setTimeout(() => setShareTip(false), 5000);
  };

  return (
    <div className="rounded-2xl bg-[#172B46] border border-[#233F65] overflow-hidden flex flex-col shadow-xl">
      {/* Barra superior */}
      <div className="px-4 py-3 bg-[#0F1D30] border-b border-[#233F65] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Video className="w-4 h-4 text-[#C5A46D] shrink-0" />
          <span className="text-xs font-bold text-white truncate">
            {customMeetingUrl ? 'Sala Externa (Zoom/Meet)' : server === 'vdo.ninja' ? 'Videollamada WebRTC' : 'Videollamada Jitsi'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {isTeacher && onServerChange && (
            <select
              value={server}
              onChange={(e) => {
                onServerChange(e.target.value as JitsiServer);
                if (customMeetingUrl && onCustomUrlChange) onCustomUrlChange(null);
              }}
              className="px-2 py-1 rounded-lg bg-[#172B46] border border-[#233F65] text-[10px] font-semibold text-[#FAF8F2] outline-none max-w-[180px]"
              title="Cambiar servidor de videollamada"
            >
              {(Object.keys(SERVER_LABELS) as JitsiServer[]).map((srv) => (
                <option key={srv} value={srv}>
                  {SERVER_LABELS[srv]}
                </option>
              ))}
            </select>
          )}
          {isTeacher && onCustomUrlChange && (
            <button
              type="button"
              onClick={() => setShowCustomInput((s) => !s)}
              title="Usar enlace de Zoom / Google Meet"
              className="p-1.5 rounded-lg bg-[#172B46] border border-[#233F65] hover:border-[#C5A46D] text-[#C4CBD4] hover:text-white cursor-pointer"
            >
              <Link2 className="w-3.5 h-3.5" />
            </button>
          )}
          {joined && !customMeetingUrl && (
            <button
              type="button"
              onClick={handleScreenShare}
              title="Compartir pantalla (PDF, ChessBase, navegador)"
              className="px-2 py-1 rounded-lg bg-[#C5A46D]/20 border border-[#C5A46D]/60 hover:bg-[#C5A46D] hover:text-[#0F1D30] text-[10px] font-bold text-[#C5A46D] inline-flex items-center gap-1 cursor-pointer transition"
            >
              <MonitorUp className="w-3.5 h-3.5" /> Compartir
            </button>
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
              onClick={() => setReloadKey((k) => k + 1)}
              title="Reconectar videollamada"
              className="p-1.5 rounded-lg bg-[#172B46] border border-[#233F65] hover:border-[#C5A46D] text-[#C4CBD4] hover:text-white cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
          <a
            href={directUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Abrir videollamada en pestaña nueva"
            className="p-1.5 rounded-lg bg-[#172B46] border border-[#233F65] hover:border-[#C5A46D] text-[#C5A46D]"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Input enlace externo Zoom / Google Meet */}
      {showCustomInput && isTeacher && onCustomUrlChange && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onCustomUrlChange(customDraft.trim() || null);
            setShowCustomInput(false);
          }}
          className="px-4 py-2.5 bg-[#0F1D30] border-b border-[#233F65] flex gap-2 text-xs"
        >
          <input
            type="url"
            value={customDraft}
            onChange={(e) => setCustomDraft(e.target.value)}
            placeholder="Opcional: enlace Zoom o Google Meet (vacío para usar Jitsi)"
            className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#172B46] border border-[#233F65] text-white outline-none"
          />
          <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#C5A46D] text-[#0F1D30] font-bold cursor-pointer">
            Guardar
          </button>
        </form>
      )}

      {shareTip && (
        <div className="px-4 py-2 bg-[#C5A46D]/15 border-b border-[#C5A46D]/50 text-[11px] text-[#FAF8F2]">
          Usa el botón <strong className="text-[#C5A46D]">Compartir pantalla</strong> dentro de la videollamada (ícono de monitor).
        </div>
      )}

      {/* Área de video */}
      {customMeetingUrl ? (
        <div className={`w-full ${heightClass} bg-[#0B1626] flex flex-col items-center justify-center p-6 text-center space-y-4`}>
          <div className="w-16 h-16 rounded-2xl bg-[#172B46] border-2 border-[#C5A46D] flex items-center justify-center text-[#C5A46D]">
            <Video className="w-8 h-8" />
          </div>
          <div className="space-y-1 max-w-sm">
            <h3 className="font-serif-editorial text-xl font-bold text-white">Videollamada Externa Configurada</h3>
            <p className="text-xs text-[#C4CBD4]">
              El maestro configuró un enlace externo (Zoom / Google Meet) para esta sesión.
            </p>
          </div>
          <a
            href={customMeetingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-dorado text-xs uppercase font-extrabold py-3 px-7 inline-flex items-center gap-2"
          >
            <ExternalLink className="w-4 h-4" /> Abrir videollamada
          </a>
        </div>
      ) : joined ? (
        server === 'vdo.ninja' ? (
          <iframe
            key={`vdo-${safeRoom}-${reloadKey}`}
            src={`https://vdo.ninja/?room=${encodeURIComponent(safeRoom)}&label=${encodeURIComponent(displayName || 'Participante')}&push=${encodeURIComponent(safeRoom + (displayName || 'u').replace(/[^a-zA-Z0-9]/g, '').slice(0, 8))}&cleanoutput`}
            title="Videollamada WebRTC Aula Virtual"
            allow="camera; microphone; fullscreen; display-capture; autoplay"
            allowFullScreen
            className={`w-full ${heightClass} bg-black border-0`}
          />
        ) : (
          <div
            ref={jitsiMountRef}
            className={`w-full ${heightClass} bg-black overflow-hidden`}
          />
        )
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
              Servidor activo: <strong className="text-[#C5A46D]">{SERVER_LABELS[server]}</strong>. Sin bloqueos de iframe y listo para cámara, micrófono y compartir pantalla.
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
            ¿Prefieres ventana aparte?{' '}
            <a
              href={directUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#C5A46D] underline"
            >
              Abrir en pestaña nueva ↗
            </a>
          </p>
        </div>
      )}
    </div>
  );
}
