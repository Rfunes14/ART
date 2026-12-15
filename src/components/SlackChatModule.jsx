import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Hash, MessageSquare, Send, Search, Sparkles, Circle, Plus, Users, Lock, X } from 'lucide-react';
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

export default function SlackChatModule({ session, darkMode = false, showToast = null }) {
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

  const [mode, setMode] = useState('channel'); // 'channel' | 'dm'
  const [activeChannel, setActiveChannel] = useState('coordinacion-art');
  const [activeDmSlug, setActiveDmSlug] = useState(() => (currentSlug === 'soledad' ? 'rodrigo' : 'soledad'));
  const [searchQuery, setSearchQuery] = useState('');
  const [draft, setDraft] = useState('');

  // Modal crear canal (Superusuario)
  const [showNewChannelModal, setShowNewChannelModal] = useState(false);
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelDesc, setNewChannelDesc] = useState('');
  const [newChannelMembers, setNewChannelMembers] = useState(['rodrigo', 'soledad', 'mauricio']);

  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MESSAGES_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: 'm-init-1',
        threadKey: 'channel:coordinacion-art',
        senderSlug: 'rodrigo',
        sender: 'Rodrigo',
        role: 'Superusuario',
        text: 'Canal privado activo entre Rodrigo, Soledad y Mauricio para coordinación diaria de ART.',
        createdAt: new Date(Date.now() - 3600 * 1000).toISOString(),
      },
    ];
  });

  const bottomRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(messages));
    } catch {}
  }, [messages]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CHANNELS_KEY, JSON.stringify(channels));
    } catch {}
  }, [channels]);

  // Cargar todos los usuarios reales del sistema (tabla perfiles) + canales guardados en configuracion
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let mounted = true;

    const syncUsersAndChannels = async () => {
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

    syncUsersAndChannels();
    return () => {
      mounted = false;
    };
  }, []);

  // Cargar mensajes en tiempo real desde Supabase
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let mounted = true;

    const loadRemoteMessages = async () => {
      try {
        const { data, error } = await supabase
          .from('art_chat_messages')
          .select('*')
          .order('created_at', { ascending: true })
          .limit(300);
        if (!error && Array.isArray(data) && mounted && data.length > 0) {
          setMessages(
            data.map((row) => ({
              id: row.id,
              threadKey: row.thread_key || 'channel:coordinacion-art',
              senderSlug: normalizeUserSlug(row.sender_name || ''),
              sender: row.sender_name || 'Usuario',
              role: row.sender_role || 'ART PRO',
              text: row.message_text || '',
              createdAt: row.created_at || new Date().toISOString(),
            }))
          );
        }
      } catch {}
    };

    loadRemoteMessages();

    const sub = supabase
      .channel('art-pro-slack-chat-v422')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'art_chat_messages' },
        (payload) => {
          const row = payload.new;
          if (!row || !mounted) return;
          setMessages((prev) => {
            if (prev.some((m) => String(m.id) === String(row.id))) return prev;
            return [
              ...prev,
              {
                id: row.id,
                threadKey: row.thread_key || 'channel:coordinacion-art',
                senderSlug: normalizeUserSlug(row.sender_name || ''),
                sender: row.sender_name || 'Usuario',
                role: row.sender_role || 'ART PRO',
                text: row.message_text || '',
                createdAt: row.created_at || new Date().toISOString(),
              },
            ];
          });
        }
      )
      .subscribe();

    return () => {
      mounted = false;
      supabase.removeChannel(sub);
    };
  }, []);

  // Visibilidad estricto por rol:
  // - Superusuario (Rodrigo): ve TODOS los canales y TODOS los usuarios del sistema para chatear individualmente o en canal.
  // - Soledad y Mauricio: ven los canales donde participan (con Rodrigo/Soledad/Mauricio) y sus chats privados individuales con Rodrigo (o entre ellos), NUNCA los DMs privados de Rodrigo con terceros.
  // - Otros usuarios (médicos/secre): ven solo canales donde fueron incluidos y su DM directo con Rodrigo (Superusuario).
  const visibleChannels = useMemo(() => {
    if (isSuperadmin) return channels;
    return channels.filter((ch) => Array.isArray(ch.members) && ch.members.includes(currentSlug));
  }, [channels, isSuperadmin, currentSlug]);

  const visibleDmUsers = useMemo(() => {
    const others = systemUsers.filter((u) => u.id !== currentSlug);
    if (isSuperadmin) {
      return others;
    }
    if (currentSlug === 'soledad' || currentSlug === 'mauricio') {
      return others.filter((u) => ['rodrigo', 'soledad', 'mauricio'].includes(u.id));
    }
    return others.filter((u) => u.id === 'rodrigo');
  }, [systemUsers, isSuperadmin, currentSlug]);

  // Asegurar que activeChannel y activeDmSlug siempre apunten a un destino permitido
  useEffect(() => {
    if (mode === 'channel' && visibleChannels.length > 0 && !visibleChannels.some((c) => c.id === activeChannel)) {
      setActiveChannel(visibleChannels[0].id);
    }
  }, [mode, visibleChannels, activeChannel]);

  useEffect(() => {
    if (visibleDmUsers.length > 0 && !visibleDmUsers.some((u) => u.id === activeDmSlug)) {
      setActiveDmSlug(visibleDmUsers[0].id);
    }
  }, [visibleDmUsers, activeDmSlug]);

  const currentThreadKey =
    mode === 'channel'
      ? `channel:${activeChannel}`
      : getDmThreadKey(currentSlug, activeDmSlug);

  // Filtrar mensajes para que nadie vea conversaciones privadas ajenas
  const canAccessThread = (threadKey) => {
    if (isSuperadmin) return true;
    if (threadKey.startsWith('channel:')) {
      const chId = threadKey.replace('channel:', '');
      const ch = channels.find((c) => c.id === chId);
      return Boolean(ch && Array.isArray(ch.members) && ch.members.includes(currentSlug));
    }
    if (threadKey.startsWith('dm:')) {
      const pair = threadKey.replace('dm:', '').split('__');
      return pair.includes(currentSlug);
    }
    return false;
  };

  const threadMessages = useMemo(() => {
    if (!canAccessThread(currentThreadKey)) return [];
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((m) => {
      if (m.threadKey !== currentThreadKey) return false;
      if (!q) return true;
      return (
        String(m.text || '').toLowerCase().includes(q) ||
        String(m.sender || '').toLowerCase().includes(q)
      );
    });
  }, [messages, currentThreadKey, searchQuery, isSuperadmin, currentSlug, channels]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threadMessages.length, currentThreadKey]);

  const handleCreateChannel = async (e) => {
    e.preventDefault();
    if (!isSuperadmin) return;
    const slug = newChannelName
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (!slug) return;
    if (channels.some((c) => c.id === slug)) {
      if (typeof showToast === 'function') showToast('Ya existe un canal con ese nombre', 'error');
      return;
    }
    const members = Array.from(new Set(['rodrigo', ...newChannelMembers]));
    const created = {
      id: slug,
      name: slug,
      desc: newChannelDesc.trim() || `Canal privado (${members.join(', ')})`,
      members,
    };
    const nextChannels = [...channels, created];
    setChannels(nextChannels);
    setActiveChannel(slug);
    setMode('channel');
    setNewChannelName('');
    setNewChannelDesc('');
    setShowNewChannelModal(false);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase
          .from('configuracion')
          .upsert({ clave: 'art_chat_channels', valor: JSON.stringify(nextChannels) }, { onConflict: 'clave' });
      } catch {}
    }
    if (typeof showToast === 'function') showToast(`Canal #${slug} creado`);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean || !canAccessThread(currentThreadKey)) return;

    const newMsg = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      threadKey: currentThreadKey,
      senderSlug: currentSlug,
      sender: currentUserName,
      role: currentUserRole,
      text: clean,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMsg]);
    setDraft('');

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('art_chat_messages').insert({
          thread_key: currentThreadKey,
          sender_name: currentUserName,
          sender_role: currentUserRole,
          message_text: clean,
        });
      } catch {}
    }

    if (typeof showToast === 'function') {
      showToast('Mensaje enviado');
    }
  };

  const activeChannelObj = visibleChannels.find((c) => c.id === activeChannel) || visibleChannels[0];
  const activeDmUser = visibleDmUsers.find((u) => u.id === activeDmSlug) || visibleDmUsers[0];

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold liquid-pill mb-2">
            <Lock className="w-3.5 h-3.5 text-[#007AFF]" />
            <span>
              {isSuperadmin
                ? 'Vista Superusuario · Control total de canales y usuarios'
                : 'Mensajería Privada · Solo ves tus canales y mensajes directos'}
            </span>
          </div>
          <h1 className={`text-3xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
            Chat Interno del Equipo
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            {isSuperadmin
              ? 'Canales privados con Soledad y Mauricio, creación de canales y chat individual con todos los usuarios del sistema.'
              : 'Coordinación directa con Superusuario y equipo autorizado.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          {isSuperadmin && (
            <button
              type="button"
              onClick={() => setShowNewChannelModal(true)}
              className="btn-modern btn-primary-glow text-white px-3.5 py-2 rounded-2xl text-xs font-semibold flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" /> Crear Canal
            </button>
          )}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar mensajes..."
              className={`w-full pl-9 pr-3.5 py-2 text-xs rounded-2xl border outline-none ${
                darkMode
                  ? 'bg-white/[0.06] border-white/10 text-white placeholder:text-zinc-500'
                  : 'bg-white/80 border-black/[0.08] text-[#0E1424] placeholder:text-zinc-400'
              }`}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[560px]">
        {/* Panel izquierdo: Canales privados y Usuarios del sistema */}
        <aside
          className={`lg:col-span-4 xl:col-span-3 rounded-[26px] p-4 flex flex-col justify-between glass ${
            darkMode ? 'text-zinc-100' : 'text-[#0E1424]'
          }`}
        >
          <div className="space-y-5 overflow-y-auto max-h-[500px] pr-0.5">
            <div>
              <div className="px-2.5 mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Canales Privados ({visibleChannels.length})
                </span>
                {isSuperadmin && (
                  <button
                    type="button"
                    onClick={() => setShowNewChannelModal(true)}
                    title="Crear nuevo canal"
                    className="text-[#007AFF] hover:opacity-80 p-0.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="space-y-1">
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
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                        selected
                          ? 'btn-primary-glow text-white'
                          : darkMode
                          ? 'text-zinc-300 hover:bg-white/[0.07]'
                          : 'text-[#1D2433] hover:bg-black/[0.04]'
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Hash className="w-3.5 h-3.5 shrink-0 opacity-80" />
                        <span className="truncate">{ch.name}</span>
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full ${
                          selected ? 'bg-white/20 text-white' : 'bg-black/[0.05] dark:bg-white/10 opacity-75'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="px-2.5 mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  {isSuperadmin ? `Usuarios del Sistema (${visibleDmUsers.length})` : 'Mensajes Directos'}
                </span>
                <Users className="w-3.5 h-3.5 text-zinc-400" />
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
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-2xl text-xs transition-all ${
                        selected
                          ? 'btn-primary-glow text-white font-semibold'
                          : darkMode
                          ? 'text-zinc-300 hover:bg-white/[0.07]'
                          : 'text-[#1D2433] hover:bg-black/[0.04]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <span className="relative flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-[#007AFF] to-[#5856D6] text-white text-[10px] font-bold shrink-0">
                          {u.nombre.replace(/^DR[A]?\.\s*/i, '').slice(0, 2).toUpperCase()}
                        </span>
                        <span className="truncate text-left">
                          <span className="block truncate font-semibold">{u.nombre}</span>
                          <span className={`block truncate text-[10px] ${selected ? 'text-white/80' : 'text-zinc-400'}`}>
                            {u.rolLabel}
                          </span>
                        </span>
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0">
                        {count > 0 && (
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${selected ? 'bg-white/20 text-white' : 'bg-[#007AFF]/15 text-[#007AFF]'}`}>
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
          </div>

          <div className="mt-4 pt-3 border-t border-black/[0.06] dark:border-white/[0.08] px-2 text-[11px] text-zinc-400 flex items-center justify-between">
            <span>
              Sesión: <strong className={darkMode ? 'text-zinc-200' : 'text-zinc-700'}>{currentUserName}</strong>
            </span>
            <span className="text-[10px] font-semibold text-[#007AFF]">{currentUserRole}</span>
          </div>
        </aside>

        {/* Panel derecho: Conversación activa */}
        <section
          className={`lg:col-span-8 xl:col-span-9 rounded-[26px] flex flex-col justify-between overflow-hidden glass ${
            darkMode ? 'text-zinc-100' : 'text-[#0E1424]'
          }`}
        >
          <div className="px-6 py-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {mode === 'channel' ? (
                <div className="w-9 h-9 rounded-2xl bg-[#007AFF]/12 text-[#007AFF] flex items-center justify-center shrink-0">
                  <Hash className="w-4 h-4" />
                </div>
              ) : (
                <div className="w-9 h-9 rounded-2xl bg-[#5856D6]/15 text-[#5856D6] flex items-center justify-center shrink-0">
                  <MessageSquare className="w-4 h-4" />
                </div>
              )}
              <div className="min-w-0">
                <h2 className="text-base font-bold truncate">
                  {mode === 'channel'
                    ? `#${activeChannelObj?.name || 'coordinacion-art'}`
                    : `Chat privado con ${activeDmUser?.nombre || ''}`}
                </h2>
                <p className="text-xs text-zinc-500 truncate">
                  {mode === 'channel'
                    ? `${activeChannelObj?.desc || ''} · Miembros: ${(activeChannelObj?.members || []).join(', ')}`
                    : `${activeDmUser?.rolLabel || ''} (${activeDmUser?.email || ''}) · Solo visible entre ustedes`}
                </p>
              </div>
            </div>

            <span className="text-[11px] px-3 py-1 rounded-full liquid-pill text-zinc-500 shrink-0">
              {threadMessages.length} {threadMessages.length === 1 ? 'mensaje' : 'mensajes'}
            </span>
          </div>

          <div className="flex-1 p-6 space-y-4 overflow-y-auto max-h-[420px]">
            {threadMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 text-zinc-400">
                <MessageSquare className="w-8 h-8 mb-2 opacity-40" />
                <p className="text-sm font-semibold">No hay mensajes todavía en esta conversación</p>
                <p className="text-xs mt-1">
                  {mode === 'channel'
                    ? 'Escribí un mensaje para los integrantes de este canal.'
                    : `Iniciá una conversación privada con ${activeDmUser?.nombre || 'este usuario'}.`}
                </p>
              </div>
            ) : (
              threadMessages.map((msg) => {
                const isMine = msg.senderSlug === currentSlug || msg.sender === currentUserName;
                const timeStr = new Date(msg.createdAt).toLocaleTimeString('es-AR', {
                  hour: '2-digit',
                  minute: '2-digit',
                });
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3 fade-up ${isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isMine && (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#007AFF] to-[#5856D6] text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {String(msg.sender || 'U').replace(/^DR[A]?\.\s*/i, '').slice(0, 2).toUpperCase()}
                      </div>
                    )}

                    <div
                      className={`max-w-[78%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-sm ${
                        isMine
                          ? 'btn-primary-glow text-white rounded-br-md'
                          : darkMode
                          ? 'bg-white/[0.07] border border-white/10 text-zinc-100 rounded-bl-md'
                          : 'bg-white/90 border border-black/[0.06] text-[#0E1424] rounded-bl-md'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 mb-1">
                        <span className="font-bold text-[11px]">
                          {msg.sender}{' '}
                          <span className={`font-normal ml-1 ${isMine ? 'text-white/75' : 'text-zinc-400'}`}>
                            · {msg.role}
                          </span>
                        </span>
                        <span className={`text-[10px] ${isMine ? 'text-white/75' : 'text-zinc-400'}`}>
                          {timeStr}
                        </span>
                      </div>
                      <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSend}
            className="p-4 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center gap-2.5"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={
                mode === 'channel'
                  ? `Enviar mensaje a #${activeChannelObj?.name || 'canal'}...`
                  : `Mensaje directo privado a ${activeDmUser?.nombre || ''}...`
              }
              className={`flex-1 px-4 py-2.5 rounded-2xl text-xs border outline-none ${
                darkMode
                  ? 'bg-white/[0.06] border-white/10 text-white placeholder:text-zinc-500'
                  : 'bg-white/85 border-black/[0.08] text-[#0E1424] placeholder:text-zinc-400'
              }`}
            />
            <button
              type="submit"
              className="btn-modern btn-primary-glow text-white px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center gap-1.5 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              Enviar
            </button>
          </form>
        </section>
      </div>

      {/* Modal Crear Canal (Exclusivo Superusuario) */}
      {showNewChannelModal && isSuperadmin && (
        <div className="modal-overlay fixed inset-0 bg-[#060912]/60 backdrop-blur-md z-[60] flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateChannel}
            className={`max-w-md w-full rounded-[26px] p-6 space-y-4 shadow-2xl border ${
              darkMode ? 'bg-[#121826] border-white/10 text-white' : 'bg-white border-black/10 text-[#0E1424]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Hash className="w-5 h-5 text-[#007AFF]" />
                <h2 className="text-base font-bold">Crear Nuevo Canal Privado</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowNewChannelModal(false)}
                className="p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-500 font-semibold">Nombre del canal *</label>
                <input
                  required
                  value={newChannelName}
                  onChange={(e) => setNewChannelName(e.target.value)}
                  placeholder="ej: cirugias-urgentes"
                  className={`w-full mt-1 px-3 py-2 rounded-xl text-sm border outline-none ${
                    darkMode ? 'bg-[#1A2234] border-white/10 text-white' : 'bg-[#F1F4FA] border-black/10'
                  }`}
                />
              </div>

              <div>
                <label className="text-zinc-500 font-semibold">Descripción</label>
                <input
                  value={newChannelDesc}
                  onChange={(e) => setNewChannelDesc(e.target.value)}
                  placeholder="Objetivo del canal..."
                  className={`w-full mt-1 px-3 py-2 rounded-xl text-sm border outline-none ${
                    darkMode ? 'bg-[#1A2234] border-white/10 text-white' : 'bg-[#F1F4FA] border-black/10'
                  }`}
                />
              </div>

              <div>
                <label className="text-zinc-500 font-semibold block mb-1.5">
                  Usuarios autorizados en este canal (vos siempre estás incluido)
                </label>
                <div className="max-h-40 overflow-y-auto space-y-1.5 p-2 rounded-xl border border-black/10 dark:border-white/10">
                  {systemUsers
                    .filter((u) => u.id !== 'rodrigo')
                    .map((u) => {
                      const checked = newChannelMembers.includes(u.id);
                      return (
                        <label
                          key={u.id}
                          className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg hover:bg-black/[0.04] dark:hover:bg-white/[0.05] cursor-pointer"
                        >
                          <span className="font-semibold">{u.nombre}</span>
                          <span className="flex items-center gap-2">
                            <span className="text-[10px] text-zinc-400">{u.rolLabel}</span>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                setNewChannelMembers((prev) =>
                                  e.target.checked ? [...prev, u.id] : prev.filter((x) => x !== u.id)
                                );
                              }}
                            />
                          </span>
                        </label>
                      );
                    })}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-black/10 dark:border-white/10">
              <button
                type="button"
                onClick={() => setShowNewChannelModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-black/10 dark:border-white/10"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn-modern btn-primary-glow text-white px-4 py-2 rounded-xl text-xs font-semibold"
              >
                Crear Canal
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
