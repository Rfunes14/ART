import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, X, Send, Bell, BellRing, Minimize2, Maximize2, Hash, User } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

function normalizeUserSlug(userOrEmailOrName) {
  const s = String(userOrEmailOrName || '').trim().toLowerCase();
  if (s.includes('rodrigo')) return 'rodrigo';
  if (s.includes('soledad')) return 'soledad';
  if (s.includes('mauricio')) return 'mauricio';
  if (s.includes('@')) return s.split('@')[0];
  return s.replace(/[^a-z0-9._-]+/g, '-');
}

function playNotificationChime() {
  try {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.34);
    setTimeout(() => {
      try { ctx.close(); } catch {}
    }, 500);
  } catch {}
}

export default function FloatingChatAlert({ session, darkMode = false, onOpenChatTab = null }) {
  const isSuperadmin = session?.rawRol === 'superadmin';
  const currentSlug = normalizeUserSlug(session?.email || session?.nombre || '');
  const currentUserName = session?.nombre || '';
  const currentUserRole = session?.rolLabel || 'ART PRO';

  const [incomingAlert, setIncomingAlert] = useState(null);
  const [windowOpen, setWindowOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [threadHistory, setThreadHistory] = useState([]);
  const seenIdsRef = useRef(new Set());
  const initializedRef = useRef(false);
  const soundEnabledRef = useRef(true);
  const dismissTimerRef = useRef(null);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    if (!session || !isSupabaseConfigured || !supabase) return;
    let mounted = true;

    const isRelevantToMe = (row) => {
      const senderSlug = normalizeUserSlug(row.sender_name || '');
      if (senderSlug && senderSlug === currentSlug) return false;
      const threadKey = String(row.thread_key || '');
      if (isSuperadmin) return true;
      if (threadKey.startsWith('dm:')) {
        const pair = threadKey.replace('dm:', '').split('__');
        return pair.includes(currentSlug);
      }
      if (threadKey.startsWith('channel:')) {
        if (currentSlug === 'soledad' || currentSlug === 'mauricio') {
          return ['channel:coordinacion-art', 'channel:guardia-ingresos', 'channel:cirugias-oyt'].includes(threadKey);
        }
        return false;
      }
      return false;
    };

    const triggerNewMessageAlert = (row) => {
      const idKey = String(row.id || `${row.thread_key}_${row.created_at}`);
      if (seenIdsRef.current.has(idKey)) return;
      seenIdsRef.current.add(idKey);

      const threadKey = String(row.thread_key || 'channel:coordinacion-art');
      const isDm = threadKey.startsWith('dm:');
      const originLabel = isDm
        ? `Mensaje directo de ${row.sender_name || 'Usuario'}`
        : `Canal #${threadKey.replace('channel:', '')} · ${row.sender_name || 'Usuario'}`;

      const payload = {
        id: idKey,
        threadKey,
        senderName: row.sender_name || 'Usuario',
        senderRole: row.sender_role || 'Equipo ART',
        originLabel,
        text: row.message_text || '',
        createdAt: row.created_at || new Date().toISOString(),
      };

      setIncomingAlert(payload);
      setThreadHistory((prev) => [...prev.filter((m) => m.id !== payload.id), payload].slice(-12));

      if (soundEnabledRef.current) {
        playNotificationChime();
      }

      // Notificación nativa del navegador si está habilitada y la pestaña está en segundo plano
      if (typeof window !== 'undefined' && 'Notification' in window) {
        if (Notification.permission === 'granted' && document.hidden) {
          try {
            new Notification(`ART PRO · ${originLabel}`, {
              body: payload.text,
            });
          } catch {}
        }
      }

      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = setTimeout(() => {
        setIncomingAlert((curr) => (curr?.id === payload.id ? null : curr));
      }, 12000);
    };

    // Marcar mensajes anteriores al inicio como ya vistos para no disparar alertas viejas
    supabase
      .from('art_chat_messages')
      .select('id, thread_key, sender_name, sender_role, message_text, created_at')
      .order('created_at', { ascending: false })
      .limit(30)
      .then(({ data }) => {
        if (!mounted) return;
        (data || []).forEach((r) => {
          if (r.id) seenIdsRef.current.add(String(r.id));
        });
        initializedRef.current = true;
      })
      .catch(() => {
        initializedRef.current = true;
      });

    const channel = supabase
      .channel('art-pro-floating-chat-alerts')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'art_chat_messages' },
        (payload) => {
          const row = payload?.new;
          if (!mounted || !row || !initializedRef.current) return;
          if (!isRelevantToMe(row)) return;
          triggerNewMessageAlert(row);
        }
      )
      .subscribe();

    return () => {
      mounted = false;
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
      supabase.removeChannel(channel);
    };
  }, [session, isSuperadmin, currentSlug]);

  const handleRequestBrowserPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        await Notification.requestPermission();
      }
    }
    setSoundEnabled((s) => !s);
  };

  const handleQuickReply = async (e) => {
    e.preventDefault();
    const clean = replyText.trim();
    const targetThread = incomingAlert?.threadKey || 'channel:coordinacion-art';
    if (!clean) return;

    const sentMsg = {
      id: `local_reply_${Date.now()}`,
      threadKey: targetThread,
      senderName: currentUserName || 'Yo',
      senderRole: currentUserRole,
      originLabel: 'Vos',
      text: clean,
      createdAt: new Date().toISOString(),
    };

    setThreadHistory((prev) => [...prev, sentMsg].slice(-12));
    setReplyText('');

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('art_chat_messages').insert({
          thread_key: targetThread,
          sender_name: currentUserName,
          sender_role: currentUserRole,
          message_text: clean,
        });
      } catch {}
    }
  };

  if (!session) return null;

  const activeThreadMessages = incomingAlert
    ? threadHistory.filter((m) => m.threadKey === incomingAlert.threadKey)
    : threadHistory;

  return (
    <div className="no-print fixed bottom-5 right-5 z-[80] flex flex-col items-end gap-3 max-w-sm w-full pointer-events-none">
      {/* Toast / Notificación flotante cuando llega un mensaje */}
      {incomingAlert && !windowOpen && (
        <div
          role="alert"
          className={`toast-in pointer-events-auto w-full rounded-3xl p-4 border shadow-2xl backdrop-blur-2xl transition-all ${
            darkMode
              ? 'bg-[#141A29]/95 border-rose-500/40 text-white shadow-black/70'
              : 'bg-white/95 border-[#3D5AFE]/30 text-[#0E1424] shadow-indigo-950/20'
          }`}
        >
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#DC2626] to-[#3D5AFE] text-white flex items-center justify-center shrink-0 shadow-md">
                <BellRing className="w-4 h-4 animate-bounce" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#3D5AFE] dark:text-rose-400 truncate">
                  {incomingAlert.originLabel}
                </div>
                <div className="text-[10px] text-zinc-500">
                  {incomingAlert.senderRole} ·{' '}
                  {new Date(incomingAlert.createdAt).toLocaleTimeString('es-AR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIncomingAlert(null)}
              aria-label="Cerrar notificación"
              className="p-1 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed line-clamp-3 font-medium">
            {incomingAlert.text}
          </p>

          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setWindowOpen(true)}
              className="btn-modern btn-primary-glow text-white px-3.5 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5" /> Abrir ventana flotante
            </button>
          </div>
        </div>
      )}

      {/* Ventana flotante de Chat y Respuesta Rápida */}
      {windowOpen && (
        <div
          className={`pointer-events-auto w-full rounded-[26px] border shadow-2xl backdrop-blur-2xl overflow-hidden flex flex-col ${
            darkMode
              ? 'bg-[#101624]/95 border-white/15 text-white shadow-black/80'
              : 'bg-white/95 border-black/10 text-[#0E1424] shadow-slate-900/25'
          }`}
        >
          <div className="px-4 py-3 bg-gradient-to-r from-[#991B1B] via-[#B91C1C] to-[#3D5AFE] text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {incomingAlert?.threadKey?.startsWith('dm:') ? (
                <User className="w-4 h-4 shrink-0" />
              ) : (
                <Hash className="w-4 h-4 shrink-0" />
              )}
              <div className="min-w-0">
                <div className="text-xs font-extrabold truncate">
                  {incomingAlert?.originLabel || 'Chat Flotante ART PRO'}
                </div>
                <div className="text-[10px] text-white/80 truncate">
                  Respuesta rápida en vivo
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {onOpenChatTab && (
                <button
                  type="button"
                  onClick={() => {
                    setWindowOpen(false);
                    onOpenChatTab();
                  }}
                  title="Ir al módulo completo de Chat"
                  className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setWindowOpen(false)}
                title="Minimizar ventana flotante"
                className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white"
              >
                <Minimize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="p-3.5 space-y-2.5 max-h-60 overflow-y-auto text-xs">
            {activeThreadMessages.length === 0 ? (
              <div className="text-center py-6 text-zinc-400 text-xs">
                Sin mensajes recientes en esta ventana flotante.
              </div>
            ) : (
              activeThreadMessages.map((m) => {
                const mine = m.originLabel === 'Vos' || m.senderName === currentUserName;
                return (
                  <div
                    key={m.id}
                    className={`rounded-2xl px-3 py-2 ${
                      mine
                        ? 'bg-[#3D5AFE] text-white ml-6'
                        : darkMode
                        ? 'bg-white/[0.07] text-zinc-100 mr-6'
                        : 'bg-[#F1F4FA] text-[#0E1424] mr-6'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] opacity-75 mb-0.5">
                      <span className="font-bold">{m.senderName}</span>
                      <span>
                        {new Date(m.createdAt).toLocaleTimeString('es-AR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <div className="whitespace-pre-wrap break-words">{m.text}</div>
                  </div>
                );
              })
            )}
          </div>

          <form
            onSubmit={handleQuickReply}
            className="p-3 border-t border-black/[0.06] dark:border-white/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Escribir respuesta..."
              className={`flex-1 px-3 py-2 rounded-xl text-xs border outline-none ${
                darkMode
                  ? 'bg-[#1A2234] border-white/10 text-white placeholder:text-zinc-500'
                  : 'bg-[#F1F4FA] border-black/10 text-[#0E1424] placeholder:text-zinc-400'
              }`}
            />
            <button
              type="submit"
              className="btn-modern btn-primary-glow text-white p-2 rounded-xl shrink-0"
              title="Enviar respuesta"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Botón flotante persistente para abrir / configurar alertas de chat */}
      <div className="pointer-events-auto flex items-center gap-2">
        <button
          type="button"
          onClick={handleRequestBrowserPermission}
          title={soundEnabled ? 'Sonido y alertas activos (tocar para silenciar/activar)' : 'Sonido silenciado (tocar para activar)'}
          className={`p-2.5 rounded-full border shadow-lg backdrop-blur-xl transition ${
            darkMode
              ? 'bg-[#121826]/90 border-white/15 text-zinc-200 hover:border-rose-500/50'
              : 'bg-white/90 border-black/10 text-slate-700 hover:border-[#3D5AFE]'
          }`}
        >
          {soundEnabled ? <Bell className="w-4 h-4 text-[#34C759]" /> : <Bell className="w-4 h-4 text-zinc-400 opacity-50" />}
        </button>

        <button
          type="button"
          onClick={() => setWindowOpen((o) => !o)}
          className="btn-modern btn-primary-glow text-white px-4 py-2.5 rounded-full text-xs font-bold shadow-xl flex items-center gap-2"
        >
          <MessageSquare className="w-4 h-4" />
          <span>{windowOpen ? 'Ocultar Chat' : 'Chat Flotante'}</span>
          {incomingAlert && !windowOpen && (
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400 animate-ping" />
          )}
        </button>
      </div>
    </div>
  );
}
