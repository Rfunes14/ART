import React, { useState, useMemo } from 'react';
import {
  CalendarDays,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Trash2,
  Edit3,
  FileText,
  UserCheck,
  Stethoscope,
  Sparkles,
  Activity,
  X,
  Save,
} from 'lucide-react';
import { formatFechaAR } from '../utils/helpers';
import { getArtBrand } from '../data/artLogos';

const RESPONSABLES_EVOLUCION = ['Soledad', 'Mauricio', 'Rodrigo'];

export default function TrabajoDiarioModule({
  entries = [],
  ingresos = [],
  medicos = [],
  artCatalog = [],
  selectedDate,
  setSelectedDate,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onGoToRp,
  findIngreso,
  session,
  darkMode,
  cardCls,
  inputCls,
  btnPrimary,
  btnSecondary,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMedico, setFilterMedico] = useState('TODOS');
  const [filterEstado, setFilterEstado] = useState('TODOS');
  const [viewScope, setViewScope] = useState('DIA'); // 'DIA' | 'ULTIMOS_30'

  // Formulario de carga rápida del día
  const [pacienteQuery, setPacienteQuery] = useState('');
  const [selectedSiniestro, setSelectedSiniestro] = useState('');
  const [selectedMedico, setSelectedMedico] = useState('');
  const [proximoControl, setProximoControl] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [rehabLugar, setRehabLugar] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState(null);

  const todayIso = new Date().toISOString().slice(0, 10);
  const minDate30Iso = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().slice(0, 10);
  }, []);

  // Solo conservar en vista los últimos 30 días
  const entriesLast30 = useMemo(() => {
    return (entries || []).filter((item) => !item.fecha || item.fecha >= minDate30Iso);
  }, [entries, minDate30Iso]);

  const matchingIngresos = useMemo(() => {
    const q = pacienteQuery.trim().toLowerCase();
    const list = ingresos.filter((i) => {
      if (!q) return i.estado !== 'ALTA';
      return (
        String(i.apellidoNombre || '').toLowerCase().includes(q) ||
        String(i.dni || '').toLowerCase().includes(q) ||
        String(i.nroSiniestro || '').toLowerCase().includes(q) ||
        String(i.art || '').toLowerCase().includes(q)
      );
    });
    return list.slice(0, 40);
  }, [ingresos, pacienteQuery]);

  const defaultResponsable = useMemo(() => {
    const n = String(session?.nombre || '').toLowerCase();
    if (n.includes('soledad')) return 'Soledad';
    if (n.includes('mauricio')) return 'Mauricio';
    return 'Rodrigo';
  }, [session]);

  const handleSelectIngreso = (sin) => {
    setSelectedSiniestro(sin);
    const ing = findIngreso(sin);
    if (ing && !selectedMedico && ing.profesional) {
      setSelectedMedico(ing.profesional);
    }
  };

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    const ing = findIngreso(selectedSiniestro);
    if (!ing) return;
    const medName = (selectedMedico || ing.profesional || medicos[0]?.nombre || 'SIN MÉDICO').toUpperCase();

    await onAddEntry({
      fecha: selectedDate || todayIso,
      medicoNombre: medName,
      ingresoId: ing.id,
      nroSiniestro: ing.nroSiniestro,
      pacienteNombre: ing.apellidoNombre,
      proximoControl: proximoControl.trim().toUpperCase(),
      estado: 'PENDIENTE',
      evolucionadoPor: '',
      observaciones: observaciones.trim().toUpperCase(),
      rehabilitacionLugar: rehabLugar.trim().toUpperCase(),
    });

    setSelectedSiniestro('');
    setPacienteQuery('');
    setProximoControl('');
    setObservaciones('');
    setRehabLugar('');
  };

  const visibleEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entriesLast30.filter((item) => {
      if (viewScope === 'DIA' && item.fecha !== selectedDate) return false;
      if (filterMedico !== 'TODOS' && item.medicoNombre !== filterMedico) return false;
      if (filterEstado !== 'TODOS' && item.estado !== filterEstado) return false;
      if (!q) return true;
      const ing = findIngreso(item.nroSiniestro);
      return (
        String(item.pacienteNombre || '').toLowerCase().includes(q) ||
        String(item.nroSiniestro || '').toLowerCase().includes(q) ||
        String(item.medicoNombre || '').toLowerCase().includes(q) ||
        String(item.observaciones || '').toLowerCase().includes(q) ||
        String(item.proximoControl || '').toLowerCase().includes(q) ||
        String(ing?.art || '').toLowerCase().includes(q) ||
        String(ing?.dni || '').toLowerCase().includes(q)
      );
    });
  }, [entriesLast30, viewScope, selectedDate, filterMedico, filterEstado, searchQuery, findIngreso]);

  // Agrupar por médico que atiende ese día (como en la planilla diaria)
  const groupedByMedico = useMemo(() => {
    const groups = new Map();
    visibleEntries.forEach((item) => {
      const key = item.medicoNombre || 'SIN MÉDICO ASIGNADO';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    });
    return Array.from(groups.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [visibleEntries]);

  const medicosEnAgenda = useMemo(() => {
    const set = new Set(entriesLast30.map((e) => e.medicoNombre).filter(Boolean));
    return ['TODOS', ...Array.from(set).sort()];
  }, [entriesLast30]);

  const dayStats = useMemo(() => {
    const dayItems = entriesLast30.filter((e) => e.fecha === selectedDate);
    return {
      total: dayItems.length,
      evolucionados: dayItems.filter((e) => e.estado === 'EVOLUCIONADO').length,
      pendientes: dayItems.filter((e) => e.estado !== 'EVOLUCIONADO').length,
    };
  }, [entriesLast30, selectedDate]);

  const toggleEvolucionado = async (item) => {
    const nextEstado = item.estado === 'EVOLUCIONADO' ? 'PENDIENTE' : 'EVOLUCIONADO';
    const nextResp = nextEstado === 'EVOLUCIONADO' ? (item.evolucionadoPor || defaultResponsable) : '';
    await onUpdateEntry(item.id, {
      estado: nextEstado,
      evolucionadoPor: nextResp,
    });
  };

  const changeResponsable = async (item, respName) => {
    await onUpdateEntry(item.id, {
      estado: 'EVOLUCIONADO',
      evolucionadoPor: respName,
    });
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditDraft({
      medicoNombre: item.medicoNombre || '',
      proximoControl: item.proximoControl || '',
      observaciones: item.observaciones || '',
      rehabilitacionLugar: item.rehabilitacionLugar || '',
      estado: item.estado || 'PENDIENTE',
      evolucionadoPor: item.evolucionadoPor || '',
    });
  };

  const saveEdit = async (id) => {
    if (!editDraft) return;
    await onUpdateEntry(id, {
      ...editDraft,
      medicoNombre: String(editDraft.medicoNombre || '').trim().toUpperCase(),
      proximoControl: String(editDraft.proximoControl || '').trim().toUpperCase(),
      observaciones: String(editDraft.observaciones || '').trim().toUpperCase(),
      rehabilitacionLugar: String(editDraft.rehabilitacionLugar || '').trim().toUpperCase(),
    });
    setEditingId(null);
    setEditDraft(null);
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      {/* Encabezado */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#3D5AFE]/15 text-[#3D5AFE]">
              <Sparkles className="w-3 h-3" /> Memoria Operativa 30 Días · Prioridad en RP
            </span>
          </div>
          <h1 className={`text-2xl font-bold tracking-tight mt-1 ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
            Trabajo Diario — Agenda de Atención y Evoluciones
          </h1>
          <p className="text-xs text-zinc-500">
            Cargá los pacientes atendidos hoy por médico: quedan primeros en <strong>RP + Vademécum</strong> y guardan historial por 30 días para responder consultas de ART.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className={`inline-flex p-1 rounded-xl border ${darkMode ? 'bg-black/40 border-white/10' : 'bg-white border-black/[0.06]'}`}>
            <button
              type="button"
              onClick={() => setViewScope('DIA')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewScope === 'DIA' ? 'bg-[#3D5AFE] text-white shadow-sm' : 'text-zinc-500 hover:text-[#3D5AFE]'
              }`}
            >
              Agenda del Día ({dayStats.total})
            </button>
            <button
              type="button"
              onClick={() => setViewScope('ULTIMOS_30')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewScope === 'ULTIMOS_30' ? 'bg-[#3D5AFE] text-white shadow-sm' : 'text-zinc-500 hover:text-[#3D5AFE]'
              }`}
            >
              Historial 30 Días ({entriesLast30.length})
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <CalendarDays className="w-4 h-4 text-[#3D5AFE]" />
            <input
              type="date"
              value={selectedDate}
              min={minDate30Iso}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setViewScope('DIA');
              }}
              className={`${inputCls} px-3 py-1.5 text-xs font-bold`}
            />
            {selectedDate !== todayIso && (
              <button
                type="button"
                onClick={() => {
                  setSelectedDate(todayIso);
                  setViewScope('DIA');
                }}
                className="px-2.5 py-1.5 rounded-xl bg-[#3D5AFE]/15 text-[#3D5AFE] text-xs font-bold"
              >
                Hoy
              </button>
            )}
          </div>
        </div>
      </div>

      {/* KPIs del día */}
      <div className="grid grid-cols-3 gap-3">
        <div className={`${cardCls} p-4`}>
          <div className="text-[11px] font-medium text-zinc-500">Pacientes del {formatFechaAR(selectedDate)}</div>
          <div className={`text-2xl font-bold mt-0.5 ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>{dayStats.total}</div>
          <div className="text-[11px] text-[#3D5AFE] font-semibold">Prioritarios en RP</div>
        </div>
        <div className={`${cardCls} p-4`}>
          <div className="text-[11px] font-medium text-zinc-500">Evolucionados</div>
          <div className="text-2xl font-bold text-[#34C759] mt-0.5">{dayStats.evolucionados}</div>
          <div className="text-[11px] text-zinc-500">Tarea administrativa lista</div>
        </div>
        <div className={`${cardCls} p-4`}>
          <div className="text-[11px] font-medium text-zinc-500">Pendientes de Evolucionar</div>
          <div className="text-2xl font-bold text-[#FF9500] mt-0.5">{dayStats.pendientes}</div>
          <div className="text-[11px] text-zinc-500">Por cargar en sistema / ART</div>
        </div>
      </div>

      {/* Formulario rápido para agregar paciente a la agenda del día */}
      <form onSubmit={handleQuickAdd} className={`${cardCls} p-4 space-y-3`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[#3D5AFE] flex items-center gap-1.5">
            <Plus className="w-4 h-4" /> Cargar Paciente a la Agenda ({formatFechaAR(selectedDate)})
          </span>
          <span className="text-[11px] text-zinc-500">
            Se vincula directo con la base de Ingresos
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 text-xs">
          <div className="md:col-span-4 space-y-1">
            <label className="text-zinc-500 font-medium">1. Buscar y elegir Paciente (de Ingresos) *</label>
            <input
              value={pacienteQuery}
              onChange={(e) => setPacienteQuery(e.target.value)}
              placeholder="Filtrar por apellido, DNI o siniestro..."
              className={`${inputCls} w-full px-2.5 py-1.5 text-xs`}
            />
            <select
              required
              value={selectedSiniestro}
              onChange={(e) => handleSelectIngreso(e.target.value)}
              className={`${inputCls} w-full px-2.5 py-2 text-xs font-semibold`}
            >
              <option value="">Seleccionar paciente ({matchingIngresos.length})...</option>
              {matchingIngresos.map((i) => (
                <option key={i.id} value={i.nroSiniestro}>
                  {i.apellidoNombre} · {i.art} (Sin: {i.nroSiniestro})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 space-y-1">
            <label className="text-zinc-500 font-medium">2. Médico que atiende hoy *</label>
            <select
              required
              value={selectedMedico}
              onChange={(e) => setSelectedMedico(e.target.value)}
              className={`${inputCls} w-full px-2.5 py-2 text-xs font-semibold mt-7`}
            >
              <option value="">Seleccionar médico...</option>
              {medicos.map((m) => (
                <option key={m.id} value={m.nombre}>
                  {m.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 space-y-1">
            <label className="text-zinc-500 font-medium">3. Próximo Control (PC)</label>
            <input
              value={proximoControl}
              onChange={(e) => setProximoControl(e.target.value.toUpperCase())}
              placeholder="Ej: 15-DIC / ALTA / 1-12"
              className={`${inputCls} w-full px-2.5 py-2 text-xs font-semibold mt-7`}
            />
          </div>

          <div className="md:col-span-3 space-y-1">
            <label className="text-zinc-500 font-medium">4. Observaciones / Rehabilitación / FKT</label>
            <input
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value.toUpperCase())}
              placeholder="Ej: 10 SS FKT EN CALMA / MALARGÜE / TAC / I/C..."
              className={`${inputCls} w-full px-2.5 py-2 text-xs mt-7`}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2 flex-1 min-w-[240px] max-w-md">
            <Activity className="w-3.5 h-3.5 text-[#AF52DE] shrink-0" />
            <input
              value={rehabLugar}
              onChange={(e) => setRehabLugar(e.target.value.toUpperCase())}
              placeholder="Lugar de Rehabilitación / FKT (Ej: POLICLÍNICA / EN CALMA / MALARGÜE / EXTERNO ART)"
              className={`${inputCls} w-full px-2.5 py-1.5 text-[11px]`}
            />
          </div>
          <button type="submit" className={`${btnPrimary} inline-flex items-center gap-1.5 px-4 py-2 text-xs`}>
            <Plus className="w-4 h-4" /> Agregar a Trabajo Diario
          </button>
        </div>
      </form>

      {/* Filtros de búsqueda y médico */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="relative flex-1 min-w-[230px] max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-2.5" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar en agenda (paciente, PC, FKT, ART, médico)..."
            className={`${inputCls} w-full pl-10 pr-3 py-2 text-xs`}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterMedico}
            onChange={(e) => setFilterMedico(e.target.value)}
            className={`${inputCls} px-3 py-1.5 text-xs font-semibold`}
          >
            {medicosEnAgenda.map((m) => (
              <option key={m} value={m}>
                {m === 'TODOS' ? 'Todos los médicos' : m}
              </option>
            ))}
          </select>

          <select
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            className={`${inputCls} px-3 py-1.5 text-xs font-semibold`}
          >
            <option value="TODOS">Todos los estados</option>
            <option value="PENDIENTE">Pendientes</option>
            <option value="EVOLUCIONADO">Evolucionados</option>
          </select>
        </div>
      </div>

      {/* Tabla estilo planilla diaria dividida por Médico */}
      {groupedByMedico.length === 0 ? (
        <div className={`${cardCls} p-10 text-center text-xs text-zinc-500`}>
          No hay pacientes cargados en la agenda para este filtro. Agregá los pacientes que vienen hoy arriba.
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByMedico.map(([medicoName, rows]) => (
            <div key={medicoName} className={`${cardCls} overflow-hidden`}>
              <div
                className={`px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 ${
                  darkMode ? 'bg-[#1A2234] border-white/10' : 'bg-[#0E1424] text-white border-black/10'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-[#38BDF8]" />
                  <span className="text-xs font-black tracking-wide uppercase">{medicoName}</span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/15 font-bold">
                    {rows.length} {rows.length === 1 ? 'paciente' : 'pacientes'}
                  </span>
                </div>
                <span className="text-[11px] text-slate-300">
                  {viewScope === 'DIA' ? `Fecha: ${formatFechaAR(selectedDate)}` : 'Últimos 30 días'}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead
                    className={`uppercase text-[10px] tracking-wider border-b ${
                      darkMode ? 'bg-white/[0.03] text-zinc-400 border-white/10' : 'bg-[#F1F4FA] text-zinc-600 border-black/[0.06]'
                    }`}
                  >
                    <tr>
                      <th className="p-3">Fecha</th>
                      <th className="p-3">Paciente / ART</th>
                      <th className="p-3 text-center">PC (Próx. Control)</th>
                      <th className="p-3 text-center">Estado Admin.</th>
                      <th className="p-3">Observaciones / Rehabilitación</th>
                      <th className="p-3">Evolucionado por</th>
                      <th className="p-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${darkMode ? 'divide-white/10' : 'divide-black/[0.05]'}`}>
                    {rows.map((item) => {
                      const ing = findIngreso(item.nroSiniestro);
                      const brand = getArtBrand(ing?.art, artCatalog);
                      const isEvol = item.estado === 'EVOLUCIONADO';
                      const isEd = editingId === item.id;

                      return (
                        <tr
                          key={item.id}
                          className={`transition-colors ${
                            isEvol
                              ? darkMode
                                ? 'bg-emerald-950/30 hover:bg-emerald-950/45'
                                : 'bg-emerald-50/75 hover:bg-emerald-100/70'
                              : darkMode
                              ? 'hover:bg-white/[0.03]'
                              : 'hover:bg-[#F1F4FA]/70'
                          }`}
                        >
                          <td className="p-3 font-mono whitespace-nowrap text-[11px]">
                            {formatFechaAR(item.fecha)}
                          </td>

                          <td className="p-3 whitespace-nowrap">
                            <div className={`font-bold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                              {item.pacienteNombre}
                            </div>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[10px]">
                              <span
                                style={{ color: brand.darkBg ? '#38BDF8' : brand.color }}
                                className="font-bold"
                              >
                                {ing?.art || '—'}
                              </span>
                              <span className="text-zinc-400">· Sin: {item.nroSiniestro}</span>
                            </div>
                          </td>

                          <td className="p-3 text-center whitespace-nowrap">
                            {isEd ? (
                              <input
                                value={editDraft.proximoControl}
                                onChange={(e) => setEditDraft({ ...editDraft, proximoControl: e.target.value.toUpperCase() })}
                                className={`${inputCls} w-24 px-2 py-1 text-xs text-center font-bold`}
                              />
                            ) : (
                              <span
                                className={`inline-block px-2.5 py-1 rounded-lg font-extrabold text-[11px] ${
                                  item.proximoControl === 'ALTA'
                                    ? 'bg-[#34C759] text-white'
                                    : item.proximoControl
                                    ? darkMode
                                      ? 'bg-white/10 text-white'
                                      : 'bg-slate-200/80 text-slate-900'
                                    : 'text-zinc-400'
                                }`}
                              >
                                {item.proximoControl || '—'}
                              </span>
                            )}
                          </td>

                          <td className="p-3 text-center whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => toggleEvolucionado(item)}
                              title="Tocá para alternar entre PENDIENTE y EVOLUCIONADO"
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wide transition shadow-sm ${
                                isEvol
                                  ? 'bg-[#34C759] hover:bg-[#2DB84D] text-white'
                                  : 'bg-[#FF9500]/20 hover:bg-[#FF9500]/30 text-[#C93400] dark:text-[#FF9F0A]'
                              }`}
                            >
                              {isEvol ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5" /> EVOLUCIONADO
                                </>
                              ) : (
                                <>
                                  <Clock className="w-3.5 h-3.5" /> PENDIENTE
                                </>
                              )}
                            </button>
                          </td>

                          <td className="p-3 max-w-[300px]">
                            {isEd ? (
                              <div className="space-y-1">
                                <input
                                  value={editDraft.observaciones}
                                  onChange={(e) => setEditDraft({ ...editDraft, observaciones: e.target.value.toUpperCase() })}
                                  placeholder="Observaciones / FKT..."
                                  className={`${inputCls} w-full px-2 py-1 text-xs`}
                                />
                                <input
                                  value={editDraft.rehabilitacionLugar}
                                  onChange={(e) => setEditDraft({ ...editDraft, rehabilitacionLugar: e.target.value.toUpperCase() })}
                                  placeholder="Lugar Rehabilitación..."
                                  className={`${inputCls} w-full px-2 py-1 text-[11px]`}
                                />
                              </div>
                            ) : (
                              <div>
                                <div className={`font-semibold ${darkMode ? 'text-zinc-100' : 'text-[#0E1424]'}`}>
                                  {item.observaciones || '—'}
                                </div>
                                {item.rehabilitacionLugar && (
                                  <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-md bg-[#AF52DE]/15 text-[#AF52DE] text-[10px] font-bold">
                                    <Activity className="w-3 h-3" /> Rehab: {item.rehabilitacionLugar}
                                  </span>
                                )}
                              </div>
                            )}
                          </td>

                          {/* Pestaña/Selector al final: quién hizo el trabajo (Soledad / Mauricio / Rodrigo) */}
                          <td className="p-3 whitespace-nowrap">
                            {isEvol ? (
                              <div className="inline-flex items-center gap-1.5">
                                <UserCheck className="w-3.5 h-3.5 text-[#34C759]" />
                                <select
                                  value={item.evolucionadoPor || defaultResponsable}
                                  onChange={(e) => changeResponsable(item, e.target.value)}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border outline-none ${
                                    darkMode
                                      ? 'bg-[#121826] border-emerald-500/40 text-emerald-300'
                                      : 'bg-white border-emerald-600/40 text-emerald-900'
                                  }`}
                                >
                                  {RESPONSABLES_EVOLUCION.map((resp) => (
                                    <option key={resp} value={resp}>
                                      {resp}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            ) : (
                              <span className="text-[11px] text-zinc-400">Sin asignar</span>
                            )}
                          </td>

                          <td className="p-3 text-right whitespace-nowrap space-x-1">
                            {isEd ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => saveEdit(item.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#34C759] text-white text-[11px] font-bold"
                                >
                                  <Save className="w-3.5 h-3.5" /> Guardar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingId(null);
                                    setEditDraft(null);
                                  }}
                                  className="p-1.5 rounded-lg text-zinc-400 hover:bg-black/5"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </>
                            ) : (
                              <>
                                {onGoToRp && (
                                  <button
                                    type="button"
                                    onClick={() => onGoToRp(item.nroSiniestro, item.medicoNombre)}
                                    title="Hacer RP / Pedido médico para este paciente"
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#3D5AFE] hover:bg-[#324be0] text-white text-[11px] font-bold"
                                  >
                                    <FileText className="w-3.5 h-3.5" /> RP
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => startEdit(item)}
                                  title="Editar fila"
                                  className="p-1.5 rounded-lg text-[#3D5AFE] hover:bg-[#3D5AFE]/10 align-middle"
                                >
                                  <Edit3 className="w-4 h-4 inline" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteEntry(item.id)}
                                  title="Quitar de la agenda"
                                  className="p-1.5 rounded-lg text-[#FF3B30] hover:bg-[#FF3B30]/10 align-middle"
                                >
                                  <Trash2 className="w-4 h-4 inline" />
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
