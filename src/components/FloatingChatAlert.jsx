import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MessageSquare,
  X,
  Send,
  Bell,
  BellRing,
  Minimize2,
  Maximize2,
  Hash,
  Users,
  Circle,
  Search,
  GripHorizontal,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const INITIAL_CHANNELS = [
  {
    id: 'coordinacion-art',
    name: 'coordinacion-art',
    desc: 'Canal privado de coordinación entre Rodrigo, Soledad y Mauricio',
    members: ['rodrigo', 'soledad', 'mauricio'],
  },
  {
    id: 'guardia-ingresos',
    name: 'guardia-ingresos',
    desc: 'Ingresos urgentes, siniestros y trazabilidad (Rodrigo, Soledad, Mauricio)',
    members: ['rodrigo', 'soledad', 'mauricio'],
  },
  {
    id: 'cirugias-oyt',
    name: 'cirugias-oyt',
    desc: 'Programación quirúrgica y autorizaciones (Rodrigo, Soledad, Mauricio)',
    members: ['rodrigo', 'soledad', 'mauricio'],
  },
];

const FALLBACK_SYSTEM_USERS = [
  { id: 'rodrigo', email: 'rodrigo@artpro.local', nombre: 'Rodrigo', rol: 'superadmin', rolLabel: 'Superusuario', online: true },
  { id: 'soledad', email: 'soledad@artpro.local', nombre: 'Soledad', rol: 'admin', rolLabel: 'Coordinación ART', online: true },
  { id: 'mauricio', email: 'mauricio@artpro.local', nombre: 'Mauricio', rol: 'admin', rolLabel: 'Coordinación ART', online: true },
  { id: 'gatti', email: 'gatti@artpro.local', nombre: 'DR. ANDRÉS GERMÁN GATTI', rol: 'medico', rolLabel: 'Portal Médico', online: true },
  { id: 'secre.gatti', email: 'secre.gatti@artpro.local', nombre: 'Secretaria Dr. Gatti', rol: 'medico_secre', rolLabel: 'Secretaría Consultorio', online: true },
  { id: 'hernandez', email: 'hernandez@artpro.local', nombre: 'DR. JAVIER A. HERNÁNDEZ', rol: 'medico', rolLabel: 'Portal Médico', online: false },
  { id: 'chavarri', email: 'chavarri@artpro.local', nombre: 'DR. EDUARDO CHAVARRI', rol: 'medico', rolLabel: 'Portal Médico', online: false },
  { id: 'fiorentino', email: 'fiorentino@artpro.local', nombre: 'DR. TAIEL FIORENTINO', rol: 'medico', rolLabel: 'Portal Médico', online: false },
  { id: 'mora', email: 'mora@artpro.local', nombre: 'DR. MORA', rol: 'medico', rolLabel: 'Cardiología', online: false },
];

const STORAGE_MESSAGES_KEY = 'artpro_slack_chat_v422_msgs';
const STORAGE_CHANNELS_KEY = 'artpro_slack_chat_v422_channels';

function normalizeUserSlug(userOrEmailOrName) {
  const s = String(userOrEmailOrName || '').trim().toLowerCase();
  if (s.includes('rodrigo')) return 'rodrigo';
  if (s.includes('soledad')) return 'soledad';
  if (s.includes('mauricio')) return 'mauricio';
  if (s.includes('@')) return s.split('@')[0];
  return s.replace(/[^a-z0-9._-]+/g, '-');
}

function getDmThreadKey(slugA, slugB) {
  const sorted = [normalizeUserSlug(slugA), normalizeUserSlug(slugB)].sort();
  return `dm:${sorted[0]}__${sorted[1]}`;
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
  const currentSlug = normalizeUserSlug(session?.email || session?.nombre || 'rodrigo');
  const currentUserName = session?.nombre || 'Rodrigo';
  const currentUserRole = session?.rolLabel || (isSuperadmin ? 'Superusuario' : 'Coordinación ART');

  const [systemUsers, setSystemUsers] = useState(FALLBACK_SYSTEM_USERS);
  const [channels, setChannels] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CHANNELS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_CHANNELS;
  });

  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MESSAGES_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  const [mode, setMode] = useState('dm'); // 'channel' | 'dm'
  const [activeChannel, setActiveChannel] = useState('coordinacion-art');
  const [activeDmSlug, setActiveDmSlug] = useState(() => (currentSlug === 'mauricio' ? 'rodrigo' : 'mauricio'));
  const [filterText, setFilterText] = useState('');
  const [replyText, setReplyText] = useState('');
  const [windowOpen, setWindowOpen] = useState(false);
  const [incomingAlert, setIncomingAlert] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const seenIdsRef = useRef(new Set());
  const initializedRef = useRef(false);
  const soundEnabledRef = useRef(true);
  const dismissTimerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const containerRef = useRef(null);
  const dragStateRef = useRef({ active: false, moved: false, startX: 0, startY: 0, origLeft: 0, origTop: 0 });
  const [dragPos, setDragPos] = useState(() => {
    try {
      const saved = localStorage.getItem('artpro_floating_chat_pos');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed?.left === 'number' && typeof parsed?.top === 'number') {
          return parsed;
        }
      }
    } catch {}
    return null;
  });

  const handleDragStart = (e) => {
    // No arrastrar si se hizo clic en un botón interno del header
    if (e.target.closest('button') && !e.currentTarget.dataset.dragPill) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origLeft: rect.left,
      origTop: rect.top,
    };
    const onMove = (ev) => {
      if (!dragStateRef.current.active) return;
      const dx = ev.clientX - dragStateRef.current.startX;
      const dy = ev.clientY - dragStateRef.current.startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        dragStateRef.current.moved = true;
      }
      const el = containerRef.current;
      const maxLeft = Math.max(8, window.innerWidth - (el?.offsetWidth || 160) - 8);
      const maxTop = Math.max(8, window.innerHeight - (el?.offsetHeight || 60) - 8);
      const nextLeft = Math.min(Math.max(8, dragStateRef.current.origLeft + dx), maxLeft);
      const nextTop = Math.min(Math.max(8, dragStateRef.current.origTop + dy), maxTop);
      setDragPos({ left: nextLeft, top: nextTop });
    };
    const onUp = () => {
      if (dragStateRef.current.active) {
        dragStateRef.current.active = false;
        setDragPos((curr) => {
          if (curr) {
            try { localStorage.setItem('artpro_floating_chat_pos', JSON.stringify(curr)); } catch {}
          }
          return curr;
        });
      }
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(messages));
    } catch {}
  }, [messages]);

  // Cargar usuarios y canales desde Supabase
  useEffect(() => {
    if (!session || !isSupabaseConfigured || !supabase) return;
    let mounted = true;

    const syncMeta = async () => {
      try {
        const [resPerfiles, resCfg] = await Promise.all([
          supabase.from('perfiles').select('id, email, nombre, rol, activo').eq('activo', true),
          supabase.from('configuracion').select('valor').eq('clave', 'art_chat_channels').maybeSingle(),
        ]);

        if (mounted && Array.isArray(resPerfiles.data) && resPerfiles.data.length > 0) {
          const map = new Map();
          FALLBACK_SYSTEM_USERS.forEach((u) => map.set(u.id, u));
          resPerfiles.data.forEach((p) => {
            const slug = normalizeUserSlug(p.email || p.nombre);
            map.set(slug, {
              id: slug,
              email: p.email,
              nombre: p.nombre,
              rol: p.rol,
              rolLabel:
                p.rol === 'superadmin'
                  ? 'Superusuario'
                  : p.rol === 'admin'
                  ? 'Coordinación ART'
                  : p.rol === 'medico_secre'
                  ? 'Secretaría Consultorio'
                  : p.rol === 'stats'
                  ? 'Estadísticas ART'
                  : 'Portal Médico',
              online: true,
            });
          });
          setSystemUsers(Array.from(map.values()));
        }

        if (mounted && resCfg.data?.valor) {
          try {
            const remoteChannels = JSON.parse(resCfg.data.valor);
            if (Array.isArray(remoteChannels) && remoteChannels.length > 0) {
              setChannels(remoteChannels);
            }
          } catch {}
        }
      } catch {}
    };

    syncMeta();
    return () => {
      mounted = false;
    };
  }, [session]);

  const isRelevantToMe = useCallback(
    (row) => {
      const threadKey = String(row.thread_key || '');
      if (isSuperadmin) return true;
      if (threadKey.startsWith('dm:')) {
        const pair = threadKey.replace('dm:', '').split('__');
        return pair.includes(currentSlug);
      }
      if (threadKey.startsWith('channel:')) {
        const chId = threadKey.replace('channel:', '');
        const ch = channels.find((c) => c.id === chId);
        if (ch && Array.isArray(ch.members)) return ch.members.includes(currentSlug);
        return ['coordinacion-art', 'guardia-ingresos', 'cirugias-oyt'].includes(chId) &&
          ['rodrigo', 'soledad', 'mauricio'].includes(currentSlug);
      }
      return false;
    },
    [isSuperadmin, currentSlug, channels]
  );

  // Cargar historial de mensajes y suscribirse en tiempo real a nuevos INSERTs
  useEffect(() => {
    if (!session || !isSupabaseConfigured || !supabase) return;
    let mounted = true;

    const mapRow = (row) => ({
      id: String(row.id || `${row.thread_key}_${row.created_at}`),
      threadKey: row.thread_key || 'channel:coordinacion-art',
      senderSlug: normalizeUserSlug(row.sender_name || ''),
      sender: row.sender_name || 'Usuario',
      role: row.sender_role || 'ART PRO',
      text: row.message_text || '',
      createdAt: row.created_at || new Date().toISOString(),
    });

    supabase
      .from('art_chat_messages')
      .select('id, thread_key, sender_name, sender_role, message_text, created_at')
      .order('created_at', { ascending: true })
      .limit(300)
      .then(({ data }) => {
        if (!mounted || !Array.isArray(data)) return;
        const mapped = data.map(mapRow);
        mapped.forEach((m) => seenIdsRef.current.add(m.id));
        setMessages((prev) => {
          const byId = new Map();
          prev.forEach((x) => byId.set(String(x.id), x));
          mapped.forEach((x) => byId.set(String(x.id), x));
          return Array.from(byId.values()).sort(
            (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        });
        initializedRef.current = true;
      })
      .catch(() => {
        initializedRef.current = true;
      });

    const channel = supabase
      .channel('art-pro-floating-chat-v426')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'art_chat_messages' },
        (payload) => {
          const row = payload?.new;
          if (!mounted || !row) return;
          const mapped = mapRow(row);

          setMessages((prev) => {
            if (prev.some((m) => String(m.id) === mapped.id)) return prev;
            return [...prev, mapped];
          });

          if (!initializedRef.current) return;
          if (seenIdsRef.current.has(mapped.id)) return;
          seenIdsRef.current.add(mapped.id);

          // Solo disparar notificación emergente si el mensaje lo envió otro usuario y me corresponde
          if (mapped.senderSlug !== currentSlug && isRelevantToMe(row)) {
            const isDm = mapped.threadKey.startsWith('dm:');
            const originLabel = isDm
              ? `Chat privado de ${mapped.sender}`
              : `#${mapped.threadKey.replace('channel:', '')} · ${mapped.sender}`;

            setIncomingAlert({
              ...mapped,
              originLabel,
            });

            // Seleccionar automáticamente en la ventana emergente el chat desde donde llegó el mensaje
            if (isDm) {
              const pair = mapped.threadKey.replace('dm:', '').split('__');
              const otherSlug = pair.find((s) => s !== currentSlug) || pair[0];
              if (otherSlug) {
                setMode('dm');
                setActiveDmSlug(otherSlug);
              }
            } else {
              const chId = mapped.threadKey.replace('channel:', '');
              if (chId) {
                setMode('channel');
                setActiveChannel(chId);
              }
            }

            if (soundEnabledRef.current) {
              playNotificationChime();
            }

            if (typeof window !== 'undefined' && 'Notification' in window) {
              if (Notification.permission === 'granted' && document.hidden) {
                try {
                  new Notification(`ART PRO · ${originLabel}`, { body: mapped.text });
                } catch {}
              }
            }

            if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
            dismissTimerRef.current = setTimeout(() => {
              setIncomingAlert((curr) => (curr?.id === mapped.id ? null : curr));
            }, 12000);
          }
        }
      )
      .subscribe();

    return () => {
      mounted = false;
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
      supabase.removeChannel(channel);
    };
  }, [session, currentSlug, isRelevantToMe]);

  const visibleChannels = useMemo(() => {
    if (isSuperadmin) return channels;
    return channels.filter((ch) => Array.isArray(ch.members) && ch.members.includes(currentSlug));
  }, [channels, isSuperadmin, currentSlug]);

  const visibleDmUsers = useMemo(() => {
    const others = systemUsers.filter((u) => u.id !== currentSlug);
    if (isSuperadmin) return others;
    if (currentSlug === 'soledad' || currentSlug === 'mauricio') {
      return others.filter((u) => ['rodrigo', 'soledad', 'mauricio'].includes(u.id));
    }
    return others.filter((u) => u.id === 'rodrigo');
  }, [systemUsers, isSuperadmin, currentSlug]);

  const currentThreadKey =
    mode === 'channel'
      ? `channel:${activeChannel}`
      : getDmThreadKey(currentSlug, activeDmSlug);

  const threadMessages = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return messages.filter((m) => {
      if (m.threadKey !== currentThreadKey) return false;
      if (!q) return true;
      return (
        String(m.text || '').toLowerCase().includes(q) ||
        String(m.sender || '').toLowerCase().includes(q)
      );
    });
  }, [messages, currentThreadKey, filterText]);

  useEffect(() => {
    if (windowOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [threadMessages.length, currentThreadKey, windowOpen]);

  const handleRequestBrowserPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        await Notification.requestPermission();
      }
    }
    setSoundEnabled((s) => !s);
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    const clean = replyText.trim();
    if (!clean) return;

    const tempId = `local_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    seenIdsRef.current.add(tempId);

    const newMsg = {
      id: tempId,
      threadKey: currentThreadKey,
      senderSlug: currentSlug,
      sender: currentUserName,
      role: currentUserRole,
      text: clean,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMsg]);
    setReplyText('');

    if (isSupabaseConfigured && supabase) {
      try {
        const { data } = await supabase
          .from('art_chat_messages')
          .insert({
            thread_key: currentThreadKey,
            sender_name: currentUserName,
            sender_role: currentUserRole,
            message_text: clean,
          })
          .select('id')
          .single();
        if (data?.id) {
          seenIdsRef.current.add(String(data.id));
          setMessages((prev) =>
            prev.map((m) => (m.id === tempId ? { ...m, id: String(data.id) } : m))
          );
        }
      } catch {}
    }
  };

  if (!session) return null;

  const activeChannelObj = visibleChannels.find((c) => c.id === activeChannel) || visibleChannels[0];
  const activeDmUser = visibleDmUsers.find((u) => u.id === activeDmSlug) || visibleDmUsers[0];
  const activeChatTitle =
    mode === 'channel'
      ? `#${activeChannelObj?.name || 'coordinacion-art'}`
      : `Chat privado con ${activeDmUser?.nombre || ''}`;

  return (
    <div
      ref={containerRef}
      style={dragPos ? { left: `${dragPos.left}px`, top: `${dragPos.top}px`, right: 'auto', bottom: 'auto' } : undefined}
      className={`no-print fixed z-[80] flex flex-col items-end gap-3 pointer-events-none ${dragPos ? '' : 'bottom-5 right-5'} ${windowOpen ? 'max-w-3xl w-[92vw] sm:w-[680px]' : 'w-auto'}`}
    >
      {/* Banner de notificación al llegar un mensaje nuevo */}
      {incomingAlert && !windowOpen && (
        <div
          role="alert"
          className={`toast-in pointer-events-auto max-w-sm w-full rounded-3xl p-4 border shadow-2xl backdrop-blur-2xl ${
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

          <div className="mt-3 flex items-center justify-end">
            <button
              type="button"
              onClick={() => {
                setIncomingAlert(null);
                setWindowOpen(true);
              }}
              className="btn-modern btn-primary-glow text-white px-3.5 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5" /> Abrir Chat en ventana emergente
            </button>
          </div>
        </div>
      )}

      {/* Ventana emergente completa del Chat (Selector de canal / usuario + Hilo completo real + Respuesta) */}
      {windowOpen && (
        <div
          className={`pointer-events-auto w-full rounded-[28px] border shadow-2xl backdrop-blur-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 max-h-[540px] ${
            darkMode
              ? 'bg-[#0F1523]/95 border-white/15 text-white shadow-black/85'
              : 'bg-white/95 border-black/10 text-[#0E1424] shadow-slate-900/25'
          }`}
        >
          {/* Columna izquierda: Selector de Canales y Usuarios */}
          <aside
            className={`md:col-span-5 border-b md:border-b-0 md:border-r p-3.5 flex flex-col gap-3 overflow-y-auto max-h-56 md:max-h-[540px] ${
              darkMode ? 'border-white/10 bg-[#12192A]/80' : 'border-black/[0.06] bg-[#F7F9FC]/90'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold tracking-tight">Seleccionar Chat</span>
              <div className="relative flex-1 max-w-[170px]">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                  placeholder="Filtrar..."
                  className={`w-full pl-8 pr-2.5 py-1 rounded-xl text-[11px] border outline-none ${
                    darkMode
                      ? 'bg-[#1A2234] border-white/10 text-white placeholder:text-zinc-500'
                      : 'bg-white border-black/10 text-[#0E1424] placeholder:text-zinc-400'
                  }`}
                />
              </div>
            </div>

            {/* Canales */}
            <div className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-1.5">
                Canales ({visibleChannels.length})
              </div>
              {visibleChannels.map((ch) => {
                const selected = mode === 'channel' && activeChannel === ch.id;
                const count = messages.filter((m) => m.threadKey === `channel:${ch.id}`).length;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      setMode('channel');
                      setActiveChannel(ch.id);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold transition ${
                      selected
                        ? 'btn-primary-glow text-white'
                        : darkMode
                        ? 'text-zinc-300 hover:bg-white/[0.07]'
                        : 'text-[#1D2433] hover:bg-black/[0.04]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <Hash className="w-3.5 h-3.5 shrink-0 opacity-80" />
                      <span className="truncate">{ch.name}</span>
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                        selected ? 'bg-white/20 text-white' : 'bg-black/[0.05] dark:bg-white/10 opacity-75'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Usuarios para chat privado */}
            <div className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-1.5 flex items-center justify-between">
                <span>Chats Privados ({visibleDmUsers.length})</span>
                <Users className="w-3 h-3" />
              </div>
              <div className="space-y-1">
                {visibleDmUsers.map((u) => {
                  const selected = mode === 'dm' && activeDmSlug === u.id;
                  const dmKey = getDmThreadKey(currentSlug, u.id);
                  const count = messages.filter((m) => m.threadKey === dmKey).length;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        setMode('dm');
                        setActiveDmSlug(u.id);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs transition ${
                        selected
                          ? 'btn-primary-glow text-white font-semibold'
                          : darkMode
                          ? 'text-zinc-300 hover:bg-white/[0.07]'
                          : 'text-[#1D2433] hover:bg-black/[0.04]'
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#007AFF] to-[#5856D6] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                          {u.nombre.replace(/^DR[A]?\.\s*/i, '').slice(0, 2).toUpperCase()}
                        </span>
                        <span className="truncate text-left">
                          <span className="block truncate font-semibold text-[11.5px]">{u.nombre}</span>
                          <span className={`block truncate text-[9.5px] ${selected ? 'text-white/80' : 'text-zinc-400'}`}>
                            {u.rolLabel}
                          </span>
                        </span>
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0">
                        {count > 0 && (
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                              selected ? 'bg-white/20 text-white' : 'bg-[#007AFF]/15 text-[#007AFF]'
                            }`}
                          >
                            {count}
                          </span>
                        )}
                        <Circle
                          className={`w-2 h-2 ${
                            u.online ? 'fill-[#34C759] text-[#34C759]' : 'fill-zinc-400 text-zinc-400'
                          }`}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Columna derecha: Conversación completa del chat seleccionado */}
          <section className="md:col-span-7 flex flex-col justify-between max-h-[340px] md:max-h-[540px]">
            <div onPointerDown={handleDragStart} title="Arrastrá desde acá para mover el chat" className="cursor-move select-none px-4 py-3 bg-gradient-to-r from-[#991B1B] via-[#B91C1C] to-[#3D5AFE] text-white flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-extrabold truncate flex items-center gap-1.5"><GripHorizontal className="w-3.5 h-3.5 opacity-80 shrink-0" />{activeChatTitle}</div>
                <div className="text-[10px] text-white/80 truncate">
                  {threadMessages.length} {threadMessages.length === 1 ? 'mensaje' : 'mensajes'} en este hilo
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
                    title="Abrir en pantalla completa"
                    className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setWindowOpen(false)}
                  title="Minimizar ventana emergente"
                  className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex-1 p-3.5 space-y-2.5 overflow-y-auto text-xs">
              {threadMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-8 text-zinc-400">
                  <MessageSquare className="w-7 h-7 mb-1.5 opacity-40" />
                  <p className="text-xs font-semibold">No hay mensajes todavía en {activeChatTitle}</p>
                  <p className="text-[11px] mt-0.5">Escribí un mensaje abajo para iniciar la conversación.</p>
                </div>
              ) : (
                threadMessages.map((msg) => {
                  const isMine = msg.senderSlug === currentSlug || msg.sender === currentUserName;
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                          isMine
                            ? 'btn-primary-glow text-white rounded-br-md'
                            : darkMode
                            ? 'bg-white/[0.08] border border-white/10 text-zinc-100 rounded-bl-md'
                            : 'bg-[#F1F4FA] text-[#0E1424] rounded-bl-md'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3 text-[10px] mb-0.5">
                          <span className="font-bold">
                            {msg.sender}
                            {!isMine && (
                              <span className="font-normal opacity-70 ml-1">· {msg.role}</span>
                            )}
                          </span>
                          <span className={isMine ? 'text-white/75' : 'text-zinc-400'}>
                            {new Date(msg.createdAt).toLocaleTimeString('es-AR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={handleSendReply}
              className="p-3 border-t border-black/[0.06] dark:border-white/10 flex items-center gap-2"
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Contestar en ${activeChatTitle}...`}
                className={`flex-1 px-3.5 py-2 rounded-xl text-xs border outline-none ${
                  darkMode
                    ? 'bg-[#1A2234] border-white/10 text-white placeholder:text-zinc-500'
                    : 'bg-[#F1F4FA] border-black/10 text-[#0E1424] placeholder:text-zinc-400'
                }`}
              />
              <button
                type="submit"
                className="btn-modern btn-primary-glow text-white px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
              >
                <Send className="w-3.5 h-3.5" /> Enviar
              </button>
            </form>
          </section>
        </div>
      )}

      {/* Botones flotantes inferiores */}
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
          <Bell className={`w-4 h-4 ${soundEnabled ? 'text-[#34C759]' : 'text-zinc-400 opacity-50'}`} />
        </button>

        <button
          type="button"
          data-drag-pill="1"
          onPointerDown={handleDragStart}
          onClick={() => {
            if (dragStateRef.current.moved) {
              dragStateRef.current.moved = false;
              return;
            }
            setWindowOpen((o) => !o);
          }}
          title="Tocá para abrir/cerrar · Arrastrá para mover"
          className="cursor-grab active:cursor-grabbing select-none btn-modern btn-primary-glow text-white px-4 py-2.5 rounded-full text-xs font-bold shadow-xl flex items-center gap-2"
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
