import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Hash, MessageSquare, Send, Search, Sparkles, Circle } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const DEFAULT_CHANNELS = [
  { id: 'general', name: 'general', desc: 'Avisos generales y coordinación diaria Policlínica ART' },
  { id: 'guardia-art', name: 'guardia-art', desc: 'Ingresos urgentes, siniestros y traslados' },
  { id: 'cirugias-oyt', name: 'cirugias-oyt', desc: 'Programación quirúrgica, NUN OYT y ECG prequirúrgicos' },
  { id: 'laboratorio-nbu', name: 'laboratorio-nbu', desc: 'Planillas COYA, NBU 2012 y facturación' },
];

const DEFAULT_USERS = [
  { id: 'rodrigo', nombre: 'Rodrigo Funes', rol: 'Coordinación ART / Superusuario', online: true },
  { id: 'mauricio', nombre: 'Mauricio', rol: 'Equipo ART San Rafael', online: true },
  { id: 'soledad', nombre: 'Soledad', rol: 'Equipo ART San Rafael', online: true },
  { id: 'gatti', nombre: 'Dr. Gatti', rol: 'Especialista / Consultorio', online: true },
  { id: 'secre_gatti', nombre: 'Secretaría Consultorio', rol: 'Gestión / Agenda / OS', online: false },
];

const STORAGE_KEY = 'artpro_slack_chat_v421';

export default function SlackChatModule({ session, darkMode = false, showToast = null }) {
  const currentUserName = session?.nombre || 'Rodrigo Funes';
  const currentUserRole = session?.rolLabel || (session?.role === 'medico' ? 'Médico' : 'Coordinación ART');

  const [mode, setMode] = useState('channel'); // 'channel' | 'dm'
  const [activeChannel, setActiveChannel] = useState('general');
  const [activeDm, setActiveDm] = useState('mauricio');
  const [searchQuery, setSearchQuery] = useState('');
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: 'm-1',
        threadKey: 'channel:general',
        sender: 'Rodrigo Funes',
        role: 'Coordinación ART',
        text: '¡Buen día equipo! Ya está activa la sala interna de ART PRO para coordinar ingresos, cirugías, ECG y laboratorio.',
        createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
      },
      {
        id: 'm-2',
        threadKey: 'channel:cirugias-oyt',
        sender: 'Dr. Gatti',
        role: 'Especialista',
        text: 'Recuerden chequear el ECG prequirúrgico antes de cerrar agenda de quirófano.',
        createdAt: new Date(Date.now() - 3600 * 1000).toISOString(),
      },
      {
        id: 'm-3',
        threadKey: 'dm:mauricio',
        sender: 'Mauricio',
        role: 'Equipo ART',
        text: 'Listo, revisamos los siniestros pendientes y los pases de guardia.',
        createdAt: new Date(Date.now() - 1800 * 1000).toISOString(),
      },
    ];
  });

  const bottomRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {}
  }, [messages]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let mounted = true;

    const loadRemoteMessages = async () => {
      try {
        const { data, error } = await supabase
          .from('art_chat_messages')
          .select('*')
          .order('created_at', { ascending: true })
          .limit(250);
        if (!error && Array.isArray(data) && mounted && data.length > 0) {
          setMessages(
            data.map((row) => ({
              id: row.id,
              threadKey: row.thread_key || 'channel:general',
              sender: row.sender_name || 'Usuario',
              role: row.sender_role || 'ART PRO',
              text: row.message_text || '',
              createdAt: row.created_at || new Date().toISOString(),
            }))
          );
        }
      } catch {
        // Fallback local silencioso si aún no se creó la tabla en Supabase
      }
    };

    loadRemoteMessages();

    const sub = supabase
      .channel('art-pro-slack-chat')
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
                threadKey: row.thread_key || 'channel:general',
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

  const currentThreadKey = mode === 'channel' ? `channel:${activeChannel}` : `dm:${activeDm}`;

  const threadMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((m) => {
      const sameThread = m.threadKey === currentThreadKey;
      if (!sameThread) return false;
      if (!q) return true;
      return (
        String(m.text || '').toLowerCase().includes(q) ||
        String(m.sender || '').toLowerCase().includes(q)
      );
    });
  }, [messages, currentThreadKey, searchQuery]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threadMessages.length, currentThreadKey]);

  const handleSend = async (e) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;

    const newMsg = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      threadKey: currentThreadKey,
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
      } catch {
        // Mantiene mensaje en localStorage si aún no se corrió el SQL opcional
      }
    }

    if (typeof showToast === 'function') {
      showToast('Mensaje enviado al chat interno');
    }
  };

  const activeChannelObj = DEFAULT_CHANNELS.find((c) => c.id === activeChannel) || DEFAULT_CHANNELS[0];
  const activeDmUser = DEFAULT_USERS.find((u) => u.id === activeDm) || DEFAULT_USERS[1];

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold liquid-pill mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#007AFF]" />
            <span>Workspace Interno ART PRO</span>
          </div>
          <h1 className={`text-3xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
            Chat Interno del Equipo
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            Canales operativos y mensajes directos entre coordinación, administración y profesionales.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar en el canal..."
            className={`w-full pl-9 pr-3.5 py-2 text-xs rounded-2xl border outline-none ${
              darkMode
                ? 'bg-white/[0.06] border-white/10 text-white placeholder:text-zinc-500'
                : 'bg-white/80 border-black/[0.08] text-[#0E1424] placeholder:text-zinc-400'
            }`}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[560px]">
        {/* Panel izquierdo estilo Slack: Canales y Mensajes Directos */}
        <aside
          className={`lg:col-span-4 xl:col-span-3 rounded-[26px] p-4 flex flex-col justify-between glass ${
            darkMode ? 'text-zinc-100' : 'text-[#0E1424]'
          }`}
        >
          <div className="space-y-5">
            <div>
              <div className="px-2.5 mb-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Canales
              </div>
              <div className="space-y-1">
                {DEFAULT_CHANNELS.map((ch) => {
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
              <div className="px-2.5 mb-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Mensajes Directos
              </div>
              <div className="space-y-1">
                {DEFAULT_USERS.map((u) => {
                  const selected = mode === 'dm' && activeDm === u.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        setMode('dm');
                        setActiveDm(u.id);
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
                          {u.nombre.slice(0, 2).toUpperCase()}
                        </span>
                        <span className="truncate text-left">
                          <span className="block truncate font-semibold">{u.nombre}</span>
                          <span className={`block truncate text-[10px] ${selected ? 'text-white/80' : 'text-zinc-400'}`}>
                            {u.rol}
                          </span>
                        </span>
                      </span>
                      <Circle
                        className={`w-2 h-2 shrink-0 ${
                          u.online ? 'fill-[#34C759] text-[#34C759]' : 'fill-zinc-400 text-zinc-400'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-black/[0.06] dark:border-white/[0.08] px-2 text-[11px] text-zinc-400">
            Conectado como <strong className={darkMode ? 'text-zinc-200' : 'text-zinc-700'}>{currentUserName}</strong>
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
                  {mode === 'channel' ? `#${activeChannelObj.name}` : activeDmUser.nombre}
                </h2>
                <p className="text-xs text-zinc-500 truncate">
                  {mode === 'channel' ? activeChannelObj.desc : activeDmUser.rol}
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
                <p className="text-xs mt-1">Escribí el primer mensaje abajo para coordinar con el equipo.</p>
              </div>
            ) : (
              threadMessages.map((msg) => {
                const isMine = msg.sender === currentUserName;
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
                        {String(msg.sender || 'U').slice(0, 2).toUpperCase()}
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
                  ? `Enviar mensaje a #${activeChannelObj.name}...`
                  : `Enviar mensaje directo a ${activeDmUser.nombre}...`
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
    </div>
  );
}
