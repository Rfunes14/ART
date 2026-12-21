import React, { useState, useMemo, useEffect } from 'react';
import { Lock, ArrowRight, Mail, ShieldCheck, Eye, EyeOff, Loader2, BarChart3, Building2, Activity, Scissors } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { ARTS_LIST, INITIAL_MEDICOS } from '../data/initialData';
import { DEFAULT_ART_CATALOG } from '../data/artLogos';

const PREVIEW_ART_BARS = [
  { name: 'PROVINCIA ART', pct: 88, color: '#38BDF8' },
  { name: 'PREVENCION ART', pct: 76, color: '#E879F9' },
  { name: 'LA SEGUNDA ART', pct: 68, color: '#FB7185' },
  { name: 'ANDINA ART', pct: 58, color: '#2DD4BF' },
  { name: 'ASOCIART', pct: 49, color: '#F472B6' },
  { name: 'COLONIA SUIZA', pct: 42, color: '#34D399' },
];

const PREVIEW_TREND_POINTS = [
  { label: 'Jul', cx: 24, esp: 18 },
  { label: 'Ago', cx: 38, esp: 26 },
  { label: 'Sep', cx: 52, esp: 34 },
  { label: 'Oct', cx: 68, esp: 48 },
  { label: 'Nov', cx: 82, esp: 62 },
  { label: 'Dic', cx: 96, esp: 78 },
];

export default function LoginScreen({ logoUrl, onAuthenticated, darkMode }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [barsReady, setBarsReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setBarsReady(true), 120);
    return () => clearTimeout(t);
  }, []);

  const totalArtsCount = useMemo(() => {
    return Math.max(ARTS_LIST.length, DEFAULT_ART_CATALOG.length);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const raw = identifier.trim().toLowerCase();
    if (!raw || !password) {
      setError('Ingresá tu usuario o email y contraseña.');
      return;
    }

    const email = raw.includes('@') ? raw : `${raw}@artpro.local`;

    setLoading(true);
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError || !data?.user) {
        setError('Credenciales inválidas o usuario no autorizado.');
        return;
      }

      const { data: perfil, error: perfilError } = await supabase
        .from('perfiles')
        .select('id, email, nombre, rol, medico_id, activo')
        .eq('id', data.user.id)
        .single();

      if (perfilError || !perfil || !perfil.activo) {
        await supabase.auth.signOut();
        setError('Tu cuenta no tiene un perfil activo asignado. Consultá con Coordinación.');
        return;
      }

      onAuthenticated(perfil);
    } catch {
      setError('Error de conexión con el servidor de autenticación.');
    } finally {
      setLoading(false);
    }
  };

  const fieldCls = darkMode
    ? 'bg-[#1A2234] border-white/10 text-white placeholder-zinc-500 focus:border-[#B91C1C] focus:ring-4 focus:ring-[#B91C1C]/20'
    : 'bg-white border-black/10 text-[#0E1424] placeholder-zinc-400 focus:border-[#991B1B] focus:ring-4 focus:ring-[#991B1B]/15';

  return (
    <div
      className={`min-h-screen grid lg:grid-cols-[1.12fr_1fr] ${
        darkMode ? 'bg-[#080A0F] text-white' : 'bg-[#F1F4FA] text-[#0E1424]'
      }`}
    >
      {/* Panel izquierdo: Gráficas del Dashboard + Info de ART y Cobertura (sin imagen estática) */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#07090E] via-[#150810] to-[#270A13] text-white p-9 xl:p-11">
        <style>{`
          @keyframes dashPulse {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-6px); }
          }
          @keyframes lineDraw {
            0% { stroke-dashoffset: 520; }
            100% { stroke-dashoffset: 0; }
          }
          .dash-card-float { animation: dashPulse 6s ease-in-out infinite; }
          .dash-trend-path {
            stroke-dasharray: 520;
            animation: lineDraw 2.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
        `}</style>

        <div
          className="pointer-events-none absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full blur-3xl opacity-40"
          style={{ background: 'radial-gradient(circle, #DC2626 0%, transparent 72%)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-28 -right-20 w-[420px] h-[420px] rounded-full blur-3xl opacity-35"
          style={{ background: 'radial-gradient(circle, #3D5AFE 0%, transparent 72%)' }}
        />

        {/* Cabecera */}
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#DC2626] to-[#7F1D1D] border border-white/20 shadow-lg flex items-center justify-center font-extrabold tracking-tight">
              AR
            </div>
            <div className="leading-tight">
              <div className="font-bold tracking-tight text-base">ART PRO · SAN RAFAEL</div>
              <div className="text-xs text-rose-200/70">Policlínica Privada · A.M.E.G. · Cnel. Suárez 1000</div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            {totalArtsCount} ART / Seguros
          </span>
        </div>

        {/* Gráficas del Dashboard e Info Operativa */}
        <div className="relative z-10 my-auto space-y-4">
          <div>
            <h2 className="text-2xl xl:text-3xl font-extrabold tracking-tight leading-tight">
              Centro de Control y Trazabilidad ART
            </h2>
            <p className="text-xs xl:text-sm text-white/70 mt-1">
              Atendemos <strong className="text-rose-300">{totalArtsCount} aseguradoras y compañías de seguros</strong> con {INITIAL_MEDICOS.length} especialistas, nomenclador OYT 6ta Ed., ECG, PMI y recetas RP.
            </p>
          </div>

          {/* KPIs rápidos */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-white/[0.06] border border-white/12 backdrop-blur-md p-3">
              <div className="flex items-center justify-between text-[10px] text-rose-200/75 font-semibold uppercase">
                <span>Cobertura</span>
                <Building2 className="w-3.5 h-3.5 text-rose-400" />
              </div>
              <div className="text-xl font-extrabold text-white mt-1">{totalArtsCount} ART</div>
              <div className="text-[10px] text-emerald-300 font-medium">Conexia + Seguros</div>
            </div>

            <div className="rounded-2xl bg-white/[0.06] border border-white/12 backdrop-blur-md p-3">
              <div className="flex items-center justify-between text-[10px] text-sky-200/75 font-semibold uppercase">
                <span>Quirófano</span>
                <Scissors className="w-3.5 h-3.5 text-sky-400" />
              </div>
              <div className="text-xl font-extrabold text-sky-300 mt-1">NUN 6ta</div>
              <div className="text-[10px] text-white/60 font-medium">Sobres &amp; Protocolos</div>
            </div>

            <div className="rounded-2xl bg-white/[0.06] border border-white/12 backdrop-blur-md p-3">
              <div className="flex items-center justify-between text-[10px] text-purple-200/75 font-semibold uppercase">
                <span>Staff</span>
                <Activity className="w-3.5 h-3.5 text-purple-400" />
              </div>
              <div className="text-xl font-extrabold text-purple-300 mt-1">{INITIAL_MEDICOS.length} Médicos</div>
              <div className="text-[10px] text-white/60 font-medium">Trauma · Cardio · Oftalmo</div>
            </div>
          </div>

          {/* Gráfica 1: Distribución por ART + Gráfica 2: Evolución Cirugías y Controles */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 dash-card-float">
            <div className="xl:col-span-7 rounded-2xl bg-white/[0.06] border border-white/15 backdrop-blur-xl p-4">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold flex items-center gap-1.5 text-white">
                  <BarChart3 className="w-3.5 h-3.5 text-rose-400" /> Participación por ART
                </span>
                <span className="text-[10px] text-white/55 font-mono">Dashboard Live</span>
              </div>
              <div className="space-y-2">
                {PREVIEW_ART_BARS.map((b, i) => (
                  <div key={b.name} className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-semibold">
                      <span className="text-white/85 truncate">{b.name}</span>
                      <span className="text-white/65 font-mono">{b.pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: barsReady ? `${b.pct}%` : '0%',
                          backgroundColor: b.color,
                          transition: `width 0.9s cubic-bezier(0.22, 1, 0.36, 1) ${i * 90}ms`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3.5 pt-3 border-t border-white/10 flex items-center gap-3.5">
                <svg viewBox="0 0 64 64" className="w-16 h-16 -rotate-90 shrink-0 drop-shadow">
                  <circle cx="32" cy="32" r="22" fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="8" />
                  <circle cx="32" cy="32" r="22" fill="none" stroke="#38BDF8" strokeWidth="8" strokeDasharray="58 138" strokeLinecap="round" />
                  <circle cx="32" cy="32" r="22" fill="none" stroke="#E879F9" strokeWidth="8" strokeDasharray="36 138" strokeDashoffset="-58" strokeLinecap="round" />
                  <circle cx="32" cy="32" r="22" fill="none" stroke="#34D399" strokeWidth="8" strokeDasharray="30 138" strokeDashoffset="-94" strokeLinecap="round" />
                  <circle cx="32" cy="32" r="22" fill="none" stroke="#FB7185" strokeWidth="8" strokeDasharray="14 138" strokeDashoffset="-124" strokeLinecap="round" />
                </svg>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] leading-snug text-zinc-200 flex-1">
                  <div className="col-span-2 font-bold text-white text-[11px]">Cobertura Circular ART</div>
                  <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#38BDF8] shrink-0" /> Provincia</div>
                  <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#E879F9] shrink-0" /> Prevención</div>
                  <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#34D399] shrink-0" /> Andina / CS</div>
                  <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#FB7185] shrink-0" /> La Segunda</div>
                </div>
              </div>
            </div>

            <div className="xl:col-span-5 rounded-2xl bg-white/[0.06] border border-white/15 backdrop-blur-xl p-4 flex flex-col justify-between">
              <div>
                <div className="text-xs font-bold text-white">Actividad Quirúrgica &amp; Control</div>
                <div className="text-[10px] text-white/60 mt-0.5">Cirugías OYT (rosa) vs Especialistas (celeste)</div>
              </div>

              <svg viewBox="0 0 220 110" className="w-full h-28 my-1 overflow-visible">
                <line x1="16" y1="92" x2="210" y2="92" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
                <polyline
                  fill="none"
                  stroke="#FB7185"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points="20,76 56,66 92,58 128,44 164,30 200,18"
                  className="dash-trend-path"
                />
                <polyline
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points="20,84 56,78 92,70 128,58 164,42 200,26"
                  className="dash-trend-path"
                />
                {PREVIEW_TREND_POINTS.map((pt, idx) => {
                  const x = 20 + idx * 36;
                  const yCx = 92 - pt.cx * 0.8;
                  const yEsp = 92 - pt.esp * 0.8;
                  return (
                    <g key={pt.label}>
                      <circle cx={x} cy={yCx} r="3" fill="#FB7185" />
                      <circle cx={x} cy={yEsp} r="3" fill="#38BDF8" />
                      <text x={x} y="106" textAnchor="middle" fill="rgba(255,255,255,0.65)" fontSize="9">
                        {pt.label}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="text-[10px] text-rose-200/80 border-t border-white/10 pt-2">
                {ARTS_LIST.slice(0, 5).join(' · ')} y más
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center justify-between text-xs text-white/60">
          <span>development Rodrigo Funes · Datos médicos protegidos con Supabase Auth + RLS</span>
          <span className="text-rose-300 font-semibold">v4.23 · Dashboard Activo</span>
        </div>
      </aside>

      {/* Formulario de acceso */}
      <main className="relative flex items-center justify-center p-5 sm:p-8 overflow-hidden">
        <div
          className={`relative w-full max-w-[420px] rounded-[28px] p-8 sm:p-9 fade-up ${
            darkMode
              ? 'bg-[#121826]/90 border border-white/[0.08] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.85)]'
              : 'bg-white border border-white ring-1 ring-black/[0.04] shadow-[0_30px_80px_-30px_rgba(40,55,120,0.28)]'
          }`}
        >
          <div className="lg:hidden flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#DC2626] to-[#7F1D1D] flex items-center justify-center font-extrabold text-white">
              AR
            </div>
            <div className="leading-tight">
              <div className="font-bold tracking-tight">ART PRO</div>
              <div className="text-xs text-zinc-500">Policlínica San Rafael · {totalArtsCount} ART</div>
            </div>
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight">Iniciá sesión</h1>
          <p className="text-sm text-zinc-500 mt-1">Usá tu usuario o email de la Policlínica.</p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label htmlFor="login-user" className="text-xs font-semibold text-zinc-500">Usuario o email</label>
              <div className="relative mt-1.5">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-user"
                  type="text"
                  autoComplete="username"
                  autoFocus
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="INGRESAR EL USUARIO PROVISTO"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm border outline-none ${fieldCls}`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-pass" className="text-xs font-semibold text-zinc-500">Contraseña</label>
              <div className="relative mt-1.5">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-pass"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full pl-10 pr-11 py-3 rounded-xl text-sm border outline-none ${fieldCls}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-zinc-400 hover:text-[#DC2626] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="fade-up text-xs text-[#FF3B30] bg-[#FF3B30]/10 border border-[#FF3B30]/20 rounded-xl px-3 py-2.5 font-medium"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-modern w-full flex items-center justify-center gap-2 disabled:opacity-70 disabled:pointer-events-none bg-gradient-to-r from-[#B91C1C] via-[#991B1B] to-[#3D5AFE] hover:brightness-110 shadow-lg shadow-red-950/30 text-white py-3.5 rounded-xl text-sm font-bold"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Verificando...
                </>
              ) : (
                <>
                  Ingresar <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-7 pt-5 border-t border-black/[0.06] dark:border-white/10 flex items-center justify-center gap-1.5 text-[11px] text-zinc-400">
            <ShieldCheck className="w-3.5 h-3.5 text-[#34C759]" />
            <span>Acceso protegido con autenticación encriptada y RLS</span>
          </div>
        </div>
      </main>
    </div>
  );
}
