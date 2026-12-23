import React, { useState, useMemo } from 'react';
import {
  BedDouble,
  Plus,
  Search,
  Printer,
  CheckCircle2,
  Stethoscope,
  Trash2,
  FileText,
  Clock,
  UserCheck,
  X,
} from 'lucide-react';
import { PRESTADOR_INFO } from '../data/initialData';
import { formatFechaAR, formatDniPuntos, calcularEdad } from '../utils/helpers';

const DEFAULT_DISCIPLINAS = [
  'Médico Clínico',
  'Traumatología / Ortopedia',
  'Cirugía General',
  'Kinesiología / FKT',
  'Nutrición',
  'Infectología',
  'Cardiología',
  'Neurocirugía',
  'Enfermería',
];

export default function InternacionModule({
  ingresos = [],
  medicos = [],
  internaciones = [],
  evoluciones = [],
  logoUrl = '',
  selectedSiniestro = '',
  setSelectedSiniestro,
  onMarkInternado,
  onAltaInternacion,
  onAddEvolucion,
  onDeleteEvolucion,
  session,
  readOnly = false,
  darkMode = false,
  cardCls,
  inputCls,
  btnPrimary,
  btnSecondary,
  showToast,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterScope, setFilterScope] = useState('INTERNADOS'); // 'INTERNADOS' | 'TODOS' | 'ALTA_INTERNACION'
  const [showMarcarModal, setShowMarcarModal] = useState(false);
  const [marcarForm, setMarcarForm] = useState({
    nroSiniestro: '',
    salaHabitacion: '',
    cama: '',
    fechaInternacion: new Date().toISOString().slice(0, 10),
    diagnosticoIngreso: '',
  });

  const [evoForm, setEvoForm] = useState({
    fechaEvolucion: new Date().toISOString().slice(0, 10),
    horaEvolucion: new Date().toTimeString().slice(0, 5),
    disciplina: '',
    profesionalNombre: session?.role === 'medico' ? session?.nombre || '' : '',
    matricula: '',
    signosVitales: '',
    evolucionTexto: '',
    indicaciones: '',
  });

  const disciplinasCatalog = useMemo(() => {
    const map = new Map();
    const register = (raw) => {
      const clean = String(raw || '').trim().replace(/\s+/g, ' ');
      if (!clean) return;
      const key = clean
        .toUpperCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      if (!map.has(key)) map.set(key, clean.toUpperCase());
    };
    (medicos || []).forEach((m) => register(m.especialidad));
    if (map.size === 0) {
      DEFAULT_DISCIPLINAS.forEach(register);
    }
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [medicos]);

  const internacionBySin = useMemo(() => {
    const map = new Map();
    (internaciones || []).forEach((it) => {
      const k = String(it.nroSiniestro || '').trim().toLowerCase();
      if (!k) return;
      const prev = map.get(k);
      if (!prev || (it.estado === 'INTERNADO' && prev.estado !== 'INTERNADO')) {
        map.set(k, it);
      }
    });
    return map;
  }, [internaciones]);

  const patientRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return (ingresos || [])
      .map((ing) => {
        const intRec = internacionBySin.get(String(ing.nroSiniestro || '').trim().toLowerCase()) || null;
        return { ingreso: ing, internacion: intRec };
      })
      .filter(({ ingreso, internacion }) => {
        const state = internacion?.estado || 'NO_INTERNADO';
        if (filterScope === 'INTERNADOS' && state !== 'INTERNADO') return false;
        if (filterScope === 'ALTA_INTERNACION' && state !== 'ALTA_INTERNACION') return false;
        if (!q) return true;
        return (
          String(ingreso.apellidoNombre || '').toLowerCase().includes(q) ||
          String(ingreso.dni || '').toLowerCase().includes(q) ||
          String(ingreso.nroSiniestro || '').toLowerCase().includes(q) ||
          String(ingreso.art || '').toLowerCase().includes(q) ||
          String(internacion?.salaHabitacion || '').toLowerCase().includes(q)
        );
      });
  }, [ingresos, internacionBySin, filterScope, searchQuery]);

  const activeIngreso = useMemo(() => {
    const target = String(selectedSiniestro || '').trim().toLowerCase();
    if (target) {
      const found = (ingresos || []).find((i) => String(i.nroSiniestro || '').trim().toLowerCase() === target);
      if (found) return found;
    }
    const firstInt = patientRows.find((r) => r.internacion?.estado === 'INTERNADO');
    return firstInt?.ingreso || ingresos[0] || null;
  }, [selectedSiniestro, ingresos, patientRows]);

  const activeInternacion = activeIngreso
    ? internacionBySin.get(String(activeIngreso.nroSiniestro || '').trim().toLowerCase()) || null
    : null;

  const activeEvoluciones = useMemo(() => {
    if (!activeIngreso) return [];
    const target = String(activeIngreso.nroSiniestro || '').trim().toLowerCase();
    return (evoluciones || [])
      .filter((ev) => String(ev.nroSiniestro || '').trim().toLowerCase() === target)
      .sort((a, b) => {
        const da = `${a.fechaEvolucion || ''} ${a.horaEvolucion || ''}`;
        const db = `${b.fechaEvolucion || ''} ${b.horaEvolucion || ''}`;
        return db.localeCompare(da);
      });
  }, [evoluciones, activeIngreso]);

  const internadosCount = useMemo(
    () => (internaciones || []).filter((x) => x.estado === 'INTERNADO').length,
    [internaciones]
  );

  const openMarcarModal = (prefillSin = '') => {
    const sin = prefillSin || activeIngreso?.nroSiniestro || ingresos[0]?.nroSiniestro || '';
    const existing = internacionBySin.get(String(sin).trim().toLowerCase());
    setMarcarForm({
      nroSiniestro: sin,
      salaHabitacion: existing?.salaHabitacion || '',
      cama: existing?.cama || '',
      fechaInternacion: existing?.fechaInternacion || new Date().toISOString().slice(0, 10),
      diagnosticoIngreso: existing?.diagnosticoIngreso || '',
    });
    setShowMarcarModal(true);
  };

  const handleConfirmMarcar = async (e) => {
    e.preventDefault();
    if (!marcarForm.nroSiniestro) return;
    await onMarkInternado(marcarForm);
    setSelectedSiniestro?.(marcarForm.nroSiniestro);
    setShowMarcarModal(false);
  };

  const handleSelectMedicoPreset = (nombreMed) => {
    const found = (medicos || []).find((m) => m.nombre === nombreMed);
    setEvoForm((prev) => ({
      ...prev,
      profesionalNombre: nombreMed,
      matricula: found?.matricula || prev.matricula,
    }));
  };

  const handleSaveEvolucion = async (e) => {
    e.preventDefault();
    if (!activeIngreso) return;
    if (activeInternacion?.estado !== 'INTERNADO') {
      showToast?.('Primero marcá al paciente como INTERNADO para habilitar evoluciones diarias.', 'error');
      return;
    }
    const prof = (evoForm.profesionalNombre || session?.nombre || '').trim().toUpperCase();
    if (!prof || !evoForm.evolucionTexto.trim()) {
      showToast?.('Completá el profesional y el texto de la evolución.', 'error');
      return;
    }
    await onAddEvolucion({
      internacionId: activeInternacion.id,
      nroSiniestro: activeIngreso.nroSiniestro,
      fechaEvolucion: evoForm.fechaEvolucion,
      horaEvolucion: evoForm.horaEvolucion,
      disciplina: evoForm.disciplina,
      profesionalNombre: prof,
      matricula: evoForm.matricula.trim().toUpperCase(),
      signosVitales: evoForm.signosVitales.trim(),
      evolucionTexto: evoForm.evolucionTexto.trim(),
      indicaciones: evoForm.indicaciones.trim(),
      autorEmail: session?.email || '',
    });
    setEvoForm((prev) => ({
      ...prev,
      signosVitales: '',
      evolucionTexto: '',
      indicaciones: '',
    }));
  };

  const isInternadoActivo = activeInternacion?.estado === 'INTERNADO';

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className={`text-2xl font-bold tracking-tight flex items-center gap-2 ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
            <BedDouble className="w-6 h-6 text-[#3D5AFE]" /> Internación y Evoluciones Médicas
          </h1>
          <p className="text-xs text-zinc-500">
            Marcá pacientes cargados como <strong>Internados</strong> para habilitar evoluciones diarias (clínico, kinesiólogo, nutricionista, etc.) e imprimir la hoja para firma.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!readOnly && (
            <button
              type="button"
              onClick={() => openMarcarModal(activeIngreso?.nroSiniestro || '')}
              className={`${btnPrimary} inline-flex items-center gap-1.5 px-4 py-2 text-xs`}
            >
              <Plus className="w-4 h-4" /> Marcar Paciente Internado
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className={`${btnSecondary} inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold`}
          >
            <Printer className="w-4 h-4 text-[#3D5AFE]" /> Imprimir Hoja de Evoluciones
          </button>
        </div>
      </div>

      {/* Filtros y KPI rápido */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            ['INTERNADOS', `Internados (${internadosCount})`],
            ['ALTA_INTERNACION', 'Alta internación'],
            ['TODOS', `Todos los cargados (${ingresos.length})`],
          ].map(([key, lbl]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilterScope(key)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                filterScope === key
                  ? 'bg-[#3D5AFE] text-white'
                  : darkMode
                  ? 'bg-[#121826] text-zinc-300 border border-white/10'
                  : 'bg-white text-zinc-600 border border-black/[0.06]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-2.5" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por paciente, DNI, siniestro o sala..."
            className={`${inputCls} w-full pl-10 pr-3 py-2 text-xs`}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Lista de pacientes */}
        <div className={`no-print xl:col-span-4 ${cardCls} p-4 space-y-2.5 max-h-[78vh] overflow-y-auto`}>
          <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 px-1">
            Pacientes ({patientRows.length})
          </div>
          {patientRows.length === 0 ? (
            <div className="text-xs text-zinc-500 py-8 text-center">
              No hay pacientes en este filtro. Tocá <strong>Marcar Paciente Internado</strong> para habilitar uno.
            </div>
          ) : (
            patientRows.map(({ ingreso, internacion }) => {
              const isSelected = activeIngreso?.nroSiniestro === ingreso.nroSiniestro;
              const isInt = internacion?.estado === 'INTERNADO';
              const evCount = (evoluciones || []).filter(
                (e) => String(e.nroSiniestro || '').trim().toLowerCase() === String(ingreso.nroSiniestro || '').trim().toLowerCase()
              ).length;
              return (
                <button
                  key={ingreso.id}
                  type="button"
                  onClick={() => setSelectedSiniestro?.(ingreso.nroSiniestro)}
                  className={`w-full text-left p-3 rounded-2xl border transition ${
                    isSelected
                      ? 'border-[#3D5AFE] bg-[#3D5AFE]/10'
                      : darkMode
                      ? 'border-white/10 bg-white/[0.02] hover:bg-white/[0.06]'
                      : 'border-black/[0.06] bg-[#F1F4FA]/70 hover:bg-[#F1F4FA]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-bold truncate ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                      {ingreso.apellidoNombre}
                    </span>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-black ${
                        isInt
                          ? 'bg-[#3D5AFE] text-white'
                          : internacion?.estado === 'ALTA_INTERNACION'
                          ? 'bg-[#34C759]/15 text-[#248A3D]'
                          : 'bg-zinc-500/15 text-zinc-500'
                      }`}
                    >
                      {isInt ? 'INTERNADO' : internacion?.estado === 'ALTA_INTERNACION' ? 'ALTA INT.' : 'AMBULATORIO'}
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-1 flex items-center justify-between">
                    <span className="font-mono">Sin: {ingreso.nroSiniestro}</span>
                    <span>{evCount} evol.</span>
                  </div>
                  {internacion?.salaHabitacion && (
                    <div className="text-[10px] text-[#3D5AFE] font-semibold mt-0.5">
                      Sala: {internacion.salaHabitacion} {internacion.cama ? `· Cama ${internacion.cama}` : ''}
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Panel derecho: Carga de evolución + Hoja Imprimible */}
        <div className="xl:col-span-8 space-y-5">
          {activeIngreso && (
            <>
              {/* Formulario de nueva evolución (no se imprime) */}
              <form onSubmit={handleSaveEvolucion} className={`${cardCls} no-print p-5 space-y-3`}>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 dark:border-white/10 pb-3">
                  <div>
                    <div className="text-sm font-bold flex items-center gap-2">
                      <Stethoscope className="w-4 h-4 text-[#3D5AFE]" />
                      {activeIngreso.apellidoNombre} · Siniestro {activeIngreso.nroSiniestro}
                    </div>
                    <div className="text-[11px] text-zinc-500">
                      {activeIngreso.art} · DNI {formatDniPuntos(activeIngreso.dni)}
                      {activeInternacion?.salaHabitacion ? ` · Sala ${activeInternacion.salaHabitacion}` : ''}
                    </div>
                  </div>
                  {!readOnly && (
                    <div className="flex items-center gap-2">
                      {!isInternadoActivo ? (
                        <button
                          type="button"
                          onClick={() => openMarcarModal(activeIngreso.nroSiniestro)}
                          className="px-3 py-1.5 rounded-xl bg-[#3D5AFE] text-white text-xs font-bold"
                        >
                          Marcar Internado
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onAltaInternacion(activeIngreso.nroSiniestro)}
                          className="px-3 py-1.5 rounded-xl bg-[#34C759] text-white text-xs font-bold inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Alta Internación
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {!isInternadoActivo ? (
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-medium">
                    Este paciente no está marcado como <strong>INTERNADO</strong> actualmente. Tocá <strong>Marcar Internado</strong> para habilitar las evoluciones médicas diarias.
                  </div>
                ) : !readOnly ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
                      <div>
                        <label className="text-zinc-500 font-semibold">Fecha</label>
                        <input
                          type="date"
                          value={evoForm.fechaEvolucion}
                          onChange={(e) => setEvoForm({ ...evoForm, fechaEvolucion: e.target.value })}
                          className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-xs`}
                        />
                      </div>
                      <div>
                        <label className="text-zinc-500 font-semibold">Hora</label>
                        <input
                          type="time"
                          value={evoForm.horaEvolucion}
                          onChange={(e) => setEvoForm({ ...evoForm, horaEvolucion: e.target.value })}
                          className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-xs`}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-zinc-500 font-semibold">Disciplina / Rol</label>
                        <select
                          value={evoForm.disciplina}
                          onChange={(e) => setEvoForm({ ...evoForm, disciplina: e.target.value })}
                          className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-xs font-semibold`}
                        >
                          <option value="">Seleccionar especialidad (Logo y firmas)...</option>
                          {disciplinasCatalog.map((d) => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                      <div>
                        <label className="text-zinc-500 font-semibold">Profesional (catálogo o libre)</label>
                        <select
                          value={evoForm.profesionalNombre}
                          onChange={(e) => handleSelectMedicoPreset(e.target.value)}
                          className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-xs font-semibold`}
                        >
                          <option value="">Elegir de catálogo...</option>
                          {(medicos || []).map((m) => (
                            <option key={m.id} value={m.nombre}>{m.nombre}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-zinc-500 font-semibold">Nombre / Matrícula</label>
                        <div className="flex gap-1.5 mt-1">
                          <input
                            value={evoForm.profesionalNombre}
                            onChange={(e) => setEvoForm({ ...evoForm, profesionalNombre: e.target.value.toUpperCase() })}
                            placeholder="LIC. / DR. / NUT."
                            className={`${inputCls} flex-1 px-2.5 py-1.5 text-xs`}
                          />
                          <input
                            value={evoForm.matricula}
                            onChange={(e) => setEvoForm({ ...evoForm, matricula: e.target.value.toUpperCase() })}
                            placeholder="M.P."
                            className={`${inputCls} w-24 px-2 py-1.5 text-xs font-mono`}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-zinc-500 font-semibold">Signos vitales / Parámetros</label>
                        <input
                          value={evoForm.signosVitales}
                          onChange={(e) => setEvoForm({ ...evoForm, signosVitales: e.target.value })}
                          placeholder="TA 120/80 · FC 76 · Sat 98%"
                          className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-xs`}
                        />
                      </div>
                    </div>

                    <div className="text-xs">
                      <label className="text-zinc-500 font-semibold">Evolución diaria (escrita por sistema) *</label>
                      <textarea
                        required
                        rows={4}
                        value={evoForm.evolucionTexto}
                        onChange={(e) => setEvoForm({ ...evoForm, evolucionTexto: e.target.value })}
                        placeholder="Escribí la evolución clínica, kinésica, nutricional o de enfermería..."
                        className={`${inputCls} w-full mt-1 px-3 py-2 text-xs leading-relaxed`}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <input
                        value={evoForm.indicaciones}
                        onChange={(e) => setEvoForm({ ...evoForm, indicaciones: e.target.value })}
                        placeholder="Indicaciones / plan (opcional)..."
                        className={`${inputCls} flex-1 min-w-[220px] px-3 py-1.5 text-xs`}
                      />
                      <button type="submit" className={`${btnPrimary} inline-flex items-center gap-1.5 px-4 py-2 text-xs`}>
                        <FileText className="w-3.5 h-3.5" /> Guardar Evolución
                      </button>
                    </div>
                  </>
                ) : null}
              </form>

              {/* Hoja oficial de evoluciones (imprimible para firma manual) */}
              <div className="print-only-container bg-white text-black p-6 rounded-2xl border border-black/15 shadow-sm space-y-4">
                <div className="no-print flex flex-wrap items-center justify-between gap-2 bg-slate-900 text-white px-4 py-2.5 rounded-xl">
                  <div className="text-xs font-semibold">
                    Hoja A4 de Evoluciones · <strong>{activeEvoluciones.length}</strong> registrada(s)
                    {activeEvoluciones.length >= 5 && (
                      <span className="ml-2 px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black uppercase">
                        Hoja A4 completa — lista para imprimir
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#3D5AFE] hover:bg-[#324be0] text-white text-xs font-bold shadow-sm transition"
                  >
                    <Printer className="w-3.5 h-3.5" /> Imprimir Hoja A4
                  </button>
                </div>
                <div className="flex items-start justify-between gap-4 border-b-2 border-slate-900 pb-3">
                  <div className="flex items-center gap-3">
                    {logoUrl && <img src={logoUrl} alt="Logo" className="h-12 w-auto object-contain" />}
                    <div>
                      <div className="text-base font-black uppercase tracking-tight">
                        Hoja de Evoluciones Médicas — Internación
                      </div>
                      <div className="text-[11px] text-slate-600">
                        {PRESTADOR_INFO.razonSocial} · {PRESTADOR_INFO.calle} {PRESTADOR_INFO.nro}, {PRESTADOR_INFO.localidad}
                        <span className="block text-[10px] font-semibold text-slate-700 mt-0.5">
                          HC Informatizada — Ley Nacional N° 26.529 (Derechos del Paciente e Historia Clínica)
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right text-[11px] font-mono">
                    <div>Siniestro: <strong>{activeIngreso.nroSiniestro}</strong></div>
                    <div>HC: <strong>{activeIngreso.hc || '—'}</strong></div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] bg-slate-50 border border-slate-300 rounded-xl p-3">
                  <div><span className="font-bold">Paciente:</span> {activeIngreso.apellidoNombre}</div>
                  <div><span className="font-bold">DNI:</span> {formatDniPuntos(activeIngreso.dni)}</div>
                  <div><span className="font-bold">Edad:</span> {calcularEdad(activeIngreso.fechaNac) !== '' ? `${calcularEdad(activeIngreso.fechaNac)} años` : '—'}</div>
                  <div><span className="font-bold">ART:</span> {activeIngreso.art}</div>
                  <div className="col-span-2"><span className="font-bold">Empresa:</span> {activeIngreso.empresa || '—'}</div>
                  <div><span className="font-bold">Sala / Cama:</span> {activeInternacion?.salaHabitacion || '—'} {activeInternacion?.cama ? `/ ${activeInternacion.cama}` : ''}</div>
                  <div><span className="font-bold">Estado:</span> {activeInternacion?.estado || 'AMBULATORIO'}</div>
                </div>

                {activeEvoluciones.length === 0 ? (
                  <div className="text-xs text-slate-500 py-8 text-center border border-dashed border-slate-300 rounded-xl">
                    Aún no hay evoluciones cargadas para este paciente.
                  </div>
                ) : (
                  <>
                  {activeEvoluciones.length >= 5 && (
                    <div className="no-print flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950">
                      <div className="text-xs font-bold">
                        Se completó una hoja A4 de evoluciones ({activeEvoluciones.length} registros). ¿Querés imprimirla para firmar?
                      </div>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black shadow-sm transition"
                      >
                        <Printer className="w-4 h-4" /> Imprimir Hoja A4
                      </button>
                    </div>
                  )}
                  <div className="space-y-3">
                    {activeEvoluciones.map((ev) => (
                      <div key={ev.id} className="border border-slate-300 rounded-xl p-3.5 text-xs space-y-1.5 break-inside-avoid">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-1.5">
                          <div className="flex items-center gap-2 font-bold text-slate-900">
                            <Clock className="w-3.5 h-3.5 text-slate-500 no-print" />
                            <span>{formatFechaAR(ev.fechaEvolucion)} · {ev.horaEvolucion || ''} hs</span>
                            <span className="px-2 py-0.5 rounded bg-slate-900 text-white text-[10px] uppercase">
                              {ev.disciplina}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-semibold text-slate-700">
                              {ev.profesionalNombre} {ev.matricula ? `(${ev.matricula})` : ''}
                            </span>
                            {!readOnly && onDeleteEvolucion && (
                              <button
                                type="button"
                                onClick={() => onDeleteEvolucion(ev.id)}
                                className="no-print p-1 rounded text-rose-600 hover:bg-rose-50"
                                title="Eliminar evolución"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                        {ev.signosVitales && (
                          <div className="text-[11px] font-mono text-slate-600">
                            Parámetros: {ev.signosVitales}
                          </div>
                        )}
                        <div className="whitespace-pre-wrap text-slate-900 leading-relaxed">
                          {ev.evolucionTexto}
                        </div>
                        {ev.indicaciones && (
                          <div className="text-[11px] text-slate-700 pt-1 border-t border-slate-100">
                            <strong>Indicaciones:</strong> {ev.indicaciones}
                          </div>
                        )}
                        <div className="pt-3 flex justify-end">
                          <div className="w-52 border-t border-slate-500 text-center text-[10px] text-slate-600 pt-0.5">
                            Firma y sello profesional
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal Marcar Paciente Internado */}
      {showMarcarModal && (
        <div className="modal-overlay fixed inset-0 bg-[#060912]/60 backdrop-blur-md z-[70] flex items-center justify-center p-4">
          <form onSubmit={handleConfirmMarcar} className={`${cardCls} max-w-md w-full p-6 space-y-4 shadow-2xl`}>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#3D5AFE]" /> Marcar Paciente como Internado
              </h2>
              <button type="button" onClick={() => setShowMarcarModal(false)} className={`${btnSecondary} p-1.5`}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-500 font-semibold">Paciente cargado *</label>
                <select
                  required
                  value={marcarForm.nroSiniestro}
                  onChange={(e) => setMarcarForm({ ...marcarForm, nroSiniestro: e.target.value })}
                  className={`${inputCls} w-full mt-1 px-3 py-2 text-xs font-semibold`}
                >
                  <option value="">Seleccionar...</option>
                  {(ingresos || []).map((i) => (
                    <option key={i.id} value={i.nroSiniestro}>
                      {i.nroSiniestro} — {i.apellidoNombre} (DNI {i.dni})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-zinc-500 font-semibold">Sala / Habitación</label>
                  <input
                    value={marcarForm.salaHabitacion}
                    onChange={(e) => setMarcarForm({ ...marcarForm, salaHabitacion: e.target.value.toUpperCase() })}
                    placeholder="Ej: PISO 2 / ALA A"
                    className={`${inputCls} w-full mt-1 px-3 py-1.5 text-xs`}
                  />
                </div>
                <div>
                  <label className="text-zinc-500 font-semibold">Cama</label>
                  <input
                    value={marcarForm.cama}
                    onChange={(e) => setMarcarForm({ ...marcarForm, cama: e.target.value.toUpperCase() })}
                    placeholder="Ej: 204-B"
                    className={`${inputCls} w-full mt-1 px-3 py-1.5 text-xs`}
                  />
                </div>
              </div>
              <div>
                <label className="text-zinc-500 font-semibold">Fecha de internación</label>
                <input
                  type="date"
                  value={marcarForm.fechaInternacion}
                  onChange={(e) => setMarcarForm({ ...marcarForm, fechaInternacion: e.target.value })}
                  className={`${inputCls} w-full mt-1 px-3 py-1.5 text-xs`}
                />
              </div>
              <div>
                <label className="text-zinc-500 font-semibold">Diagnóstico / Motivo de internación</label>
                <input
                  value={marcarForm.diagnosticoIngreso}
                  onChange={(e) => setMarcarForm({ ...marcarForm, diagnosticoIngreso: e.target.value.toUpperCase() })}
                  placeholder="Ej: Politraumatismo / Postquirúrgico..."
                  className={`${inputCls} w-full mt-1 px-3 py-1.5 text-xs`}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-black/10 dark:border-white/10">
              <button type="button" onClick={() => setShowMarcarModal(false)} className={`${btnSecondary} px-4 py-2 text-xs`}>
                Cancelar
              </button>
              <button type="submit" className={`${btnPrimary} px-4 py-2 text-xs`}>
                Confirmar Internación
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
