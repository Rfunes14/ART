import React, { useState } from 'react';
import { Lock, ArrowRight, Mail, ShieldCheck, Eye, EyeOff, Loader2, HeartPulse, Activity, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function LoginScreen({ logoUrl, onAuthenticated, darkMode }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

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
      className={`min-h-screen grid lg:grid-cols-[1.08fr_1fr] ${
        darkMode ? 'bg-[#080A0F] text-white' : 'bg-[#F1F4FA] text-[#0E1424]'
      }`}
    >
      {/* Panel izquierdo animado (Dark Crimson / Liquid Glass 3D) */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#07090E] via-[#170910] to-[#2B0A12] text-white p-12">
        <style>{`
          @keyframes floatSlow {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-14px) rotate(1.5deg); }
          }
          @keyframes floatReverse {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(12px) rotate(-1.5deg); }
          }
          @keyframes pulseRing {
            0% { transform: scale(0.92); opacity: 0.7; }
            70% { transform: scale(1.28); opacity: 0; }
            100% { transform: scale(1.28); opacity: 0; }
          }
          @keyframes ecgDash {
            0% { stroke-dashoffset: 620; }
            100% { stroke-dashoffset: 0; }
          }
          .login-float-a { animation: floatSlow 6.5s ease-in-out infinite; }
          .login-float-b { animation: floatReverse 7.5s ease-in-out infinite; }
          .login-ecg-line {
            stroke-dasharray: 620;
            animation: ecgDash 3.6s linear infinite;
          }
        `}</style>

        {/* Orbes luminosos animados */}
        <div
          className="pointer-events-none absolute -top-24 -left-20 w-[440px] h-[440px] rounded-full blur-3xl opacity-45 animate-pulse"
          style={{ background: 'radial-gradient(circle, #DC2626 0%, transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-28 -right-16 w-[420px] h-[420px] rounded-full blur-3xl opacity-40 animate-pulse"
          style={{ background: 'radial-gradient(circle, #7F1D1D 0%, #3D5AFE 55%, transparent 75%)', animationDelay: '1.8s' }}
        />
        {/* Grilla sutil */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: 'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
            backgroundSize: '38px 38px',
          }}
        />

        {/* Header marca */}
        <div className="relative z-10 flex items-center justify-between fade-up">
          <div className="flex items-center gap-3">
            {logoUrl ? (
              <div className="bg-white p-2 rounded-2xl shadow-lg">
                <img src={logoUrl} alt="Policlínica San Rafael" className="h-9 w-auto object-contain" />
              </div>
            ) : (
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#DC2626] to-[#7F1D1D] border border-white/20 shadow-lg flex items-center justify-center font-extrabold tracking-tight">
                AR
              </div>
            )}
            <div className="leading-tight">
              <div className="font-bold tracking-tight text-base">ART PRO · SAN RAFAEL</div>
              <div className="text-xs text-rose-200/70">Policlínica Privada · A.M.E.G.</div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/10 border border-white/15 backdrop-blur-md text-rose-200">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            Sistema Online
          </span>
        </div>

        {/* Visual animado central */}
        <div className="relative z-10 my-auto space-y-6 max-w-lg">
          <div className="relative rounded-3xl bg-white/[0.06] border border-white/15 backdrop-blur-xl p-5 shadow-2xl login-float-a">
            <div className="flex items-center justify-between text-xs text-rose-200/80 mb-3">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Activity className="w-4 h-4 text-rose-400" /> Trazabilidad Clínica &amp; Quirúrgica
              </span>
              <span className="font-mono text-[11px] text-emerald-300">NUN 6ta · NBU · SRT</span>
            </div>

            {/* Onda ECG animada */}
            <svg viewBox="0 0 420 76" className="w-full h-16 overflow-visible">
              <defs>
                <linearGradient id="ecgGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.2" />
                  <stop offset="50%" stopColor="#FB7185" stopOpacity="1" />
                  <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.9" />
                </linearGradient>
              </defs>
              <path
                d="M0,42 L75,42 L90,42 L102,26 L114,56 L128,10 L142,66 L154,36 L168,42 L245,42 L258,28 L270,54 L284,12 L298,64 L310,36 L325,42 L420,42"
                fill="none"
                stroke="url(#ecgGrad)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="login-ecg-line"
              />
            </svg>

            <div className="grid grid-cols-3 gap-2.5 mt-3 pt-3 border-t border-white/10 text-[11px]">
              <div className="bg-black/30 rounded-xl p-2.5">
                <div className="text-white/55">Ingresos ART</div>
                <div className="font-bold text-white mt-0.5">DNI 8 dígitos</div>
              </div>
              <div className="bg-black/30 rounded-xl p-2.5">
                <div className="text-white/55">Quirófano</div>
                <div className="font-bold text-rose-300 mt-0.5">Sobres &amp; PQ</div>
              </div>
              <div className="bg-black/30 rounded-xl p-2.5">
                <div className="text-white/55">Recetario</div>
                <div className="font-bold text-sky-300 mt-0.5">RP 11×17 cm</div>
              </div>
            </div>
          </div>

          <div className="login-float-b">
            <h2 className="text-3xl xl:text-[40px] font-extrabold leading-[1.1] tracking-tight">
              Gestión integral ART en tiempo real.
            </h2>
            <p className="mt-3 text-sm text-white/70 leading-relaxed">
              Coordinación de pacientes, autorizaciones quirúrgicas, recetas y trazabilidad completa de la Policlínica.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center justify-between text-xs text-white/60">
          <div className="flex items-center gap-2">
            <HeartPulse className="w-4 h-4 text-rose-400" />
            <span>Datos médicos protegidos con Supabase Auth + RLS</span>
          </div>
          <span className="inline-flex items-center gap-1 text-rose-300 font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> v4.22
          </span>
        </div>
      </aside>

      {/* Formulario */}
      <main className="relative flex items-center justify-center p-5 sm:p-8 overflow-hidden">
        <div
          className={`relative w-full max-w-[420px] rounded-[28px] p-8 sm:p-9 fade-up ${
            darkMode
              ? 'bg-[#121826]/90 border border-white/[0.08] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.85)]'
              : 'bg-white border border-white ring-1 ring-black/[0.04] shadow-[0_30px_80px_-30px_rgba(40,55,120,0.28)]'
          }`}
        >
          <div className="lg:hidden flex items-center gap-3 mb-6">
            {logoUrl ? (
              <div className="bg-white p-2 rounded-2xl border border-black/5">
                <img src={logoUrl} alt="Policlínica San Rafael" className="h-9 w-auto object-contain" />
              </div>
            ) : (
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#DC2626] to-[#7F1D1D] flex items-center justify-center font-extrabold text-white">
                AR
              </div>
            )}
            <div className="leading-tight">
              <div className="font-bold tracking-tight">ART PRO</div>
              <div className="text-xs text-zinc-500">Policlínica San Rafael</div>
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
