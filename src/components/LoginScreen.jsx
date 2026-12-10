import React, { useState } from 'react';
import { Lock, ArrowRight, Mail, ShieldCheck, Eye, EyeOff, Loader2, HeartPulse } from 'lucide-react';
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
    ? 'bg-[#1A2234] border-white/10 text-white placeholder-zinc-500 focus:border-[#3D5AFE] focus:ring-4 focus:ring-[#3D5AFE]/20'
    : 'bg-white border-black/10 text-[#0E1424] placeholder-zinc-400 focus:border-[#3D5AFE] focus:ring-4 focus:ring-[#3D5AFE]/15';

  return (
    <div
      className={`min-h-screen grid lg:grid-cols-[1.05fr_1fr] ${
        darkMode ? 'bg-[#0A0E18] text-white' : 'bg-[#F1F4FA] text-[#0E1424]'
      }`}
    >
      {/* Panel de marca */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#0B1030] text-white p-12">
        <div className="orb w-[420px] h-[420px] -top-24 -left-20 bg-[#3D5AFE]/70" />
        <div className="orb w-[380px] h-[380px] bottom-[-120px] right-[-60px] bg-[#7C5CFF]/60" style={{ animationDelay: '-6s' }} />
        <div className="orb w-[240px] h-[240px] top-1/2 left-1/2 bg-[#12B5A6]/30" style={{ animationDelay: '-3s' }} />

        <div className="relative flex items-center gap-3 fade-up">
          {logoUrl ? (
            <div className="bg-white p-2 rounded-2xl">
              <img src={logoUrl} alt="Policlínica San Rafael" className="h-9 w-auto object-contain" />
            </div>
          ) : (
            <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center font-extrabold">AR</div>
          )}
          <div className="leading-tight">
            <div className="font-bold tracking-tight">ART PRO</div>
            <div className="text-xs text-white/60">Policlínica San Rafael · A.M.E.G.</div>
          </div>
        </div>

        <div className="relative max-w-md fade-up" style={{ animationDelay: '120ms' }}>
          <h2 className="text-4xl xl:text-[44px] font-extrabold leading-[1.08] tracking-tight">
            Toda la gestión de ART, en un solo lugar.
          </h2>
          <p className="mt-4 text-base text-white/65 leading-relaxed">
            Ingresos, cirugías, recetas y protocolos de la Policlínica, con acceso según tu rol.
          </p>
        </div>

        <div className="relative flex items-center gap-2 text-xs text-white/55 fade-up" style={{ animationDelay: '220ms' }}>
          <HeartPulse className="w-4 h-4 text-[#5EEAD4]" />
          <span>Datos de pacientes protegidos con acceso por perfil</span>
        </div>
      </aside>

      {/* Formulario */}
      <main className="relative flex items-center justify-center p-5 sm:p-8 overflow-hidden">
        <div className="orb lg:hidden w-72 h-72 -top-20 -right-16 bg-[#3D5AFE]/25" />
        <div
          className={`relative w-full max-w-[420px] rounded-[28px] p-8 sm:p-9 fade-up ${
            darkMode
              ? 'bg-[#121826]/90 border border-white/[0.08] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]'
              : 'bg-white border border-white ring-1 ring-black/[0.04] shadow-[0_30px_80px_-30px_rgba(40,55,120,0.35)]'
          }`}
          style={{ animationDelay: '80ms' }}
        >
          <div className="lg:hidden flex items-center gap-3 mb-6">
            {logoUrl ? (
              <div className="bg-white p-2 rounded-2xl border border-black/5">
                <img src={logoUrl} alt="Policlínica San Rafael" className="h-9 w-auto object-contain" />
              </div>
            ) : (
              <div className="w-11 h-11 rounded-2xl btn-primary-glow flex items-center justify-center font-extrabold text-white">AR</div>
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
                  placeholder="ingrese el usuario suministrado por el administrador"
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
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-zinc-400 hover:text-[#3D5AFE] transition-colors"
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
              className="btn-modern btn-primary-glow w-full flex items-center justify-center gap-2 disabled:opacity-70 disabled:pointer-events-none text-white py-3.5 rounded-xl text-sm font-bold"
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
