import React, { useState } from 'react';
import { Lock, ArrowRight, Mail, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function LoginScreen({ logoUrl, onAuthenticated, darkMode }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const raw = identifier.trim().toLowerCase();
    if (!raw || !password) {
      setError('Ingresá tu usuario o email y contraseña.');
      return;
    }

    // Permite escribir solo "rodrigo", "soledad", "mauricio", "art", "gatti" o el email completo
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

  return (
    <div
      className={`min-h-screen flex items-center justify-center p-4 transition-colors ${
        darkMode ? 'bg-black text-white' : 'bg-[#F5F5F7] text-[#1D1D1F]'
      }`}
    >
      <div
        className={`w-full max-w-md rounded-3xl p-8 border shadow-xl ${
          darkMode ? 'bg-[#1C1C1E] border-white/10' : 'bg-white border-black/[0.06]'
        }`}
      >
        <div className="flex flex-col items-center text-center mb-6">
          {logoUrl ? (
            <div className="bg-white p-2.5 rounded-2xl border border-black/5 mb-3">
              <img src={logoUrl} alt="Policlínica San Rafael" className="h-12 w-auto object-contain" />
            </div>
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0071E3] to-[#5AC8FA] flex items-center justify-center font-bold text-white text-xl shadow-lg shadow-[#0071E3]/25 mb-3">
              AR
            </div>
          )}
          <h1 className="text-2xl font-bold tracking-tight">ART PRO</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Policlínica San Rafael · A.M.E.G.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-zinc-500">Usuario o Email</label>
            <div className="relative mt-1.5">
              <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
              <input
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Ej: rodrigo, soledad, mauricio, art..."
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border outline-none ${
                  darkMode
                    ? 'bg-[#2C2C2E] border-white/10 text-white focus:ring-2 focus:ring-[#0071E3]/50'
                    : 'bg-[#F5F5F7] border-black/10 text-[#1D1D1F] focus:bg-white focus:ring-2 focus:ring-[#0071E3]/40'
                }`}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-500">Contraseña</label>
            <div className="relative mt-1.5">
              <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border outline-none ${
                  darkMode
                    ? 'bg-[#2C2C2E] border-white/10 text-white focus:ring-2 focus:ring-[#0071E3]/50'
                    : 'bg-[#F5F5F7] border-black/10 text-[#1D1D1F] focus:bg-white focus:ring-2 focus:ring-[#0071E3]/40'
                }`}
              />
            </div>
          </div>

          {error && (
            <div className="text-xs text-[#FF3B30] bg-[#FF3B30]/10 border border-[#FF3B30]/20 rounded-xl px-3 py-2 font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-[#0071E3] hover:bg-[#0077ED] disabled:opacity-60 text-white py-3 rounded-xl text-sm font-semibold transition shadow-sm"
          >
            {loading ? 'Verificando...' : 'Ingresar'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-black/[0.06] dark:border-white/10 flex items-center justify-center gap-1.5 text-[11px] text-zinc-400">
          <ShieldCheck className="w-3.5 h-3.5 text-[#34C759]" />
          <span>Acceso protegido con autenticación encriptada y RLS</span>
        </div>
      </div>
    </div>
  );
}
