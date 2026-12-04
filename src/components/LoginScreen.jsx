import React, { useState } from 'react';
import { ShieldCheck, Stethoscope, Lock, ArrowRight, KeyRound } from 'lucide-react';
import { getDefaultPinFromMatricula } from '../utils/helpers';

export default function LoginScreen({ medicos, logoUrl, onLoginAdmin, onLoginMedico, adminPin = '1234', darkMode }) {
  const [mode, setMode] = useState('medico'); // 'medico' | 'admin'
  const [selectedMedId, setSelectedMedId] = useState(medicos[0]?.id || '');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (mode === 'admin') {
      if (pin.trim() === adminPin) {
        onLoginAdmin();
      } else {
        setError('PIN de Coordinación incorrecto (por defecto: 1234).');
      }
      return;
    }

    const doc = medicos.find((m) => m.id === selectedMedId) || medicos[0];
    if (!doc) {
      setError('Seleccioná un profesional.');
      return;
    }
    const expectedPin = (doc.pinAcceso || getDefaultPinFromMatricula(doc.matricula)).trim();
    if (pin.trim() === expectedPin) {
      onLoginMedico(doc);
    } else {
      setError(`PIN incorrecto para ${doc.nombre}. (Por defecto son los números de tu matrícula: ${expectedPin})`);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 transition-colors ${
      darkMode ? 'bg-black text-white' : 'bg-[#F5F5F7] text-[#1D1D1F]'
    }`}>
      <div className={`w-full max-w-md rounded-3xl p-8 border shadow-xl ${
        darkMode ? 'bg-[#1C1C1E] border-white/10' : 'bg-white border-black/[0.06]'
      }`}>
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

        {/* Selector de Perfil estilo iOS Segmented Control */}
        <div className={`grid grid-cols-2 p-1 rounded-2xl mb-6 ${darkMode ? 'bg-black/50' : 'bg-[#F5F5F7]'}`}>
          <button
            type="button"
            onClick={() => { setMode('medico'); setError(''); setPin(''); }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition ${
              mode === 'medico'
                ? darkMode ? 'bg-[#2C2C2E] text-white shadow' : 'bg-white text-[#1D1D1F] shadow-sm'
                : 'text-zinc-500'
            }`}
          >
            <Stethoscope className="w-4 h-4 text-[#0071E3]" /> Portal Médico
          </button>
          <button
            type="button"
            onClick={() => { setMode('admin'); setError(''); setPin(''); }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition ${
              mode === 'admin'
                ? darkMode ? 'bg-[#2C2C2E] text-white shadow' : 'bg-white text-[#1D1D1F] shadow-sm'
                : 'text-zinc-500'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-[#34C759]" /> Coordinación ART
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'medico' && (
            <div>
              <label className="text-xs font-medium text-zinc-500">Profesional</label>
              <select
                value={selectedMedId || medicos[0]?.id || ''}
                onChange={(e) => { setSelectedMedId(e.target.value); setError(''); }}
                className={`w-full mt-1.5 px-3.5 py-2.5 rounded-xl text-sm border outline-none ${
                  darkMode ? 'bg-[#2C2C2E] border-white/10 text-white' : 'bg-[#F5F5F7] border-black/10 text-[#1D1D1F]'
                }`}
              >
                {medicos.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nombre} — {m.especialidad}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-zinc-500 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5" />
              {mode === 'medico' ? 'PIN de acceso (Matrícula)' : 'PIN de Coordinación ART'}
            </label>
            <div className="relative mt-1.5">
              <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
              <input
                type="password"
                inputMode="numeric"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder={mode === 'medico' ? 'Ej: 7860 o 10165' : 'Ingresá tu PIN'}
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
            className="w-full flex items-center justify-center gap-2 bg-[#0071E3] hover:bg-[#0077ED] text-white py-3 rounded-xl text-sm font-semibold transition shadow-sm"
          >
            Ingresar <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-black/[0.06] dark:border-white/10 text-center text-[11px] text-zinc-400">
          {mode === 'medico'
            ? 'Acceso exclusivo a RP / Pedidos Médicos y Protocolo Quirúrgico con tu firma digital.'
            : 'Acceso completo a Dashboard, Ingresos, Cirugías, ECG, Especialistas, Altas y Firmas.'}
        </div>
      </div>
    </div>
  );
}
