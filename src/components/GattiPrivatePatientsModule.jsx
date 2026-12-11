import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Trash2,
  Edit3,
  Building2,
  FileText,
  ClipboardList,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { formatFechaAR } from '../utils/helpers';

const DEFAULT_OBRAS_SOCIALES = [
  'PARTICULAR',
  'OSEP',
  'OSDE',
  'SWISS MEDICAL',
  'GALENO',
  'MEDIFÉ',
  'PAMI',
  'OMINT',
  'SANCOR SALUD',
  'JERÁRQUICOS SALUD',
];

const EMPTY_PACIENTE = {
  apellidoNombre: '',
  dni: '',
  fechaNac: '',
  telefono: '',
  obraSocial: 'OSEP',
  nroAfiliado: '',
  domicilio: '',
  localidad: 'SAN RAFAEL',
  observaciones: '',
};

export default function GattiPrivatePatientsModule({
  pacientes = [],
  obrasSociales = [],
  activePrestador,
  onSavePaciente,
  onDeletePaciente,
  onAddObraSocial,
  onGoToRpWithPaciente,
  onGoToPqWithPaciente,
  isSecre = false,
  darkMode,
  cardCls,
  inputCls,
  btnPrimary,
  btnSecondary,
}) {
  const [query, setQuery] = useState('');
  const [osFilter, setOsFilter] = useState('TODAS');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PACIENTE);
  const [nuevaOs, setNuevaOs] = useState('');
  const [showOsInput, setShowOsInput] = useState(false);
  const [saving, setSaving] = useState(false);

  const osCatalog = useMemo(() => {
    const set = new Set([
      ...DEFAULT_OBRAS_SOCIALES,
      ...(obrasSociales || []),
      ...pacientes.map((p) => p.obraSocial),
    ]);
    return Array.from(set)
      .map((s) => String(s || '').trim().toUpperCase())
      .filter(Boolean);
  }, [obrasSociales, pacientes]);

  const prestadorLabel = activePrestador?.nombre || 'CONSULTORIO PRIVADO DR. GATTI';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pacientes.filter((p) => {
      const okOs = osFilter === 'TODAS' || String(p.obraSocial || '').toUpperCase() === osFilter;
      if (!okOs) return false;
      if (!q) return true;
      return (
        String(p.apellidoNombre || '').toLowerCase().includes(q) ||
        String(p.dni || '').toLowerCase().includes(q) ||
        String(p.obraSocial || '').toLowerCase().includes(q) ||
        String(p.nroAfiliado || '').toLowerCase().includes(q) ||
        String(p.telefono || '').toLowerCase().includes(q)
      );
    });
  }, [pacientes, query, osFilter]);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY_PACIENTE, obraSocial: osCatalog[1] || 'OSEP' });
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      apellidoNombre: p.apellidoNombre || '',
      dni: p.dni || '',
      fechaNac: p.fechaNac || '',
      telefono: p.telefono || '',
      obraSocial: p.obraSocial || 'PARTICULAR',
      nroAfiliado: p.nroAfiliado || '',
      domicilio: p.domicilio || '',
      localidad: p.localidad || 'SAN RAFAEL',
      observaciones: p.observaciones || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.apellidoNombre.trim() || !form.dni.trim()) return;
    setSaving(true);
    try {
      await onSavePaciente({
        ...form,
        id: editingId || undefined,
        prestadorId: activePrestador?.id || 'consultorio_privado',
        prestadorNombre: prestadorLabel,
      });
      setShowModal(false);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateOs = async () => {
    const clean = nuevaOs.trim().toUpperCase();
    if (!clean) return;
    if (onAddObraSocial) {
      await onAddObraSocial(clean);
    }
    setForm((prev) => ({ ...prev, obraSocial: clean }));
    setNuevaOs('');
    setShowOsInput(false);
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#AF52DE]/15 text-[#AF52DE]">
              <ShieldCheck className="w-3 h-3" /> Base Privada Aislada · Obras Sociales
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#3D5AFE]">
              <Building2 className="w-3.5 h-3.5" /> {prestadorLabel}
            </span>
          </div>
          <h1 className={`text-2xl font-bold tracking-tight mt-1 ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
            {isSecre ? 'Pacientes y Obras Sociales — Consultorio Dr. Gatti' : 'Mis Pacientes (Consultorio / Obras Sociales)'}
          </h1>
          <p className="text-xs text-zinc-500">
            Base privada exclusiva del Dr. Gatti y su consultorio. No se mezcla con los ingresos de ART de la Policlínica.
          </p>
        </div>

        <button type="button" onClick={openNew} className={`${btnPrimary} inline-flex items-center gap-2 px-4 py-2.5 text-sm`}>
          <UserPlus className="w-4 h-4" /> Nuevo Paciente (Obra Social)
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, DNI, obra social o afiliado..."
            className={`${inputCls} w-full pl-10 pr-3 py-2 text-sm`}
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-500 font-medium">Obra social:</span>
          <select
            value={osFilter}
            onChange={(e) => setOsFilter(e.target.value)}
            className={`${inputCls} px-3 py-1.5 text-xs font-semibold`}
          >
            <option value="TODAS">Todas ({pacientes.length})</option>
            {osCatalog.map((os) => (
              <option key={os} value={os}>
                {os}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={`${cardCls} overflow-x-auto`}>
        <table className="w-full text-xs text-left">
          <thead
            className={`uppercase text-[10px] tracking-wider border-b ${
              darkMode ? 'bg-white/[0.03] text-zinc-400 border-white/10' : 'bg-[#F1F4FA] text-zinc-500 border-black/[0.06]'
            }`}
          >
            <tr>
              <th className="p-3.5">Apellido y Nombre</th>
              <th className="p-3.5">DNI</th>
              <th className="p-3.5">Obra Social / Prepaga</th>
              <th className="p-3.5">N° Afiliado</th>
              <th className="p-3.5">Teléfono</th>
              <th className="p-3.5">Prestador / Motivo</th>
              <th className="p-3.5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${darkMode ? 'divide-white/10' : 'divide-black/[0.05]'}`}>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-zinc-500">
                  No hay pacientes cargados en esta base privada todavía.
                </td>
              </tr>
            ) : (
              filtered.map((p) => (
                <tr key={p.id} className={darkMode ? 'hover:bg-white/[0.03]' : 'hover:bg-[#F1F4FA]/70'}>
                  <td className={`p-3.5 font-semibold whitespace-nowrap ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                    {p.apellidoNombre}
                    {p.fechaNac && (
                      <div className="text-[10px] font-normal text-zinc-500">Nac: {formatFechaAR(p.fechaNac)}</div>
                    )}
                  </td>
                  <td className="p-3.5 font-mono whitespace-nowrap">{p.dni}</td>
                  <td className="p-3.5 whitespace-nowrap">
                    <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-[#AF52DE]/15 text-[#AF52DE]">
                      {p.obraSocial || 'PARTICULAR'}
                    </span>
                  </td>
                  <td className="p-3.5 font-mono whitespace-nowrap">{p.nroAfiliado || '—'}</td>
                  <td className="p-3.5 whitespace-nowrap">{p.telefono || '—'}</td>
                  <td className="p-3.5 max-w-[240px]">
                    <div className="font-medium truncate">{p.prestadorNombre || prestadorLabel}</div>
                    {p.observaciones && <div className="text-[11px] text-zinc-500 truncate">{p.observaciones}</div>}
                  </td>
                  <td className="p-3.5 text-right whitespace-nowrap space-x-1.5">
                    {onGoToRpWithPaciente && (
                      <button
                        type="button"
                        onClick={() => onGoToRpWithPaciente(p)}
                        title="Hacer receta RP para este paciente"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#3D5AFE] text-white text-[11px] font-semibold"
                      >
                        <FileText className="w-3.5 h-3.5" /> RP
                      </button>
                    )}
                    {!isSecre && onGoToPqWithPaciente && (
                      <button
                        type="button"
                        onClick={() => onGoToPqWithPaciente(p)}
                        title="Abrir Protocolo Quirúrgico"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#AF52DE] text-white text-[11px] font-semibold"
                      >
                        <ClipboardList className="w-3.5 h-3.5" /> PQ
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      title="Editar paciente"
                      className="p-1.5 rounded-lg text-[#3D5AFE] hover:bg-[#3D5AFE]/10 align-middle"
                    >
                      <Edit3 className="w-4 h-4 inline" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePaciente(p.id)}
                      title="Eliminar paciente"
                      className="p-1.5 rounded-lg text-[#FF3B30] hover:bg-[#FF3B30]/10 align-middle"
                    >
                      <Trash2 className="w-4 h-4 inline" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay fixed inset-0 bg-[#060912]/60 backdrop-blur-md z-[70] flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleSubmit} className={`${cardCls} animate-modal-enter max-w-2xl w-full p-6 space-y-4 shadow-2xl`}>
            <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-3">
              <div>
                <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                  {editingId ? 'Editar Paciente de Consultorio' : 'Cargar Paciente de Consultorio / Obra Social'}
                </h2>
                <p className="text-xs text-zinc-500">Prestador actual: {prestadorLabel}</p>
              </div>
              <button type="button" onClick={() => setShowModal(false)} className={`${btnSecondary} p-2`}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="text-zinc-500 font-medium">Apellido y Nombre *</label>
                <input
                  required
                  value={form.apellidoNombre}
                  onChange={(e) => setForm({ ...form, apellidoNombre: e.target.value.toUpperCase() })}
                  placeholder="APELLIDO Y NOMBRE"
                  className={`${inputCls} w-full mt-1 px-3 py-2 text-sm`}
                />
              </div>
              <div>
                <label className="text-zinc-500 font-medium">DNI *</label>
                <input
                  required
                  value={form.dni}
                  onChange={(e) => setForm({ ...form, dni: e.target.value.replace(/\D/g, '') })}
                  placeholder="Sin puntos"
                  className={`${inputCls} w-full mt-1 px-3 py-2 text-sm font-mono`}
                />
              </div>

              <div className="sm:col-span-2">
                <div className="flex items-center justify-between">
                  <label className="text-zinc-500 font-medium">Obra Social / Prepaga *</label>
                  <button
                    type="button"
                    onClick={() => setShowOsInput((v) => !v)}
                    className="text-[11px] font-bold text-[#3D5AFE] hover:underline"
                  >
                    + Nueva obra social
                  </button>
                </div>
                <select
                  value={form.obraSocial}
                  onChange={(e) => setForm({ ...form, obraSocial: e.target.value })}
                  className={`${inputCls} w-full mt-1 px-3 py-2 text-sm font-semibold`}
                >
                  {osCatalog.map((os) => (
                    <option key={os} value={os}>
                      {os}
                    </option>
                  ))}
                </select>
                {showOsInput && (
                  <div className="flex gap-1.5 mt-2">
                    <input
                      value={nuevaOs}
                      onChange={(e) => setNuevaOs(e.target.value.toUpperCase())}
                      placeholder="Ej: DAMSU / SWISS MEDICAL..."
                      className={`${inputCls} flex-1 px-2.5 py-1.5 text-xs`}
                    />
                    <button type="button" onClick={handleCreateOs} className={`${btnPrimary} px-3 py-1.5 text-xs`}>
                      <Plus className="w-3.5 h-3.5 inline" /> Agregar
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="text-zinc-500 font-medium">N° de Afiliado</label>
                <input
                  value={form.nroAfiliado}
                  onChange={(e) => setForm({ ...form, nroAfiliado: e.target.value.toUpperCase() })}
                  placeholder="Opcional"
                  className={`${inputCls} w-full mt-1 px-3 py-2 text-sm font-mono`}
                />
              </div>

              <div>
                <label className="text-zinc-500 font-medium">Teléfono</label>
                <input
                  value={form.telefono}
                  onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                  placeholder="2604..."
                  className={`${inputCls} w-full mt-1 px-3 py-2 text-sm`}
                />
              </div>
              <div>
                <label className="text-zinc-500 font-medium">Fecha de Nacimiento</label>
                <input
                  type="date"
                  value={form.fechaNac}
                  onChange={(e) => setForm({ ...form, fechaNac: e.target.value })}
                  className={`${inputCls} w-full mt-1 px-3 py-2 text-sm`}
                />
              </div>
              <div>
                <label className="text-zinc-500 font-medium">Localidad</label>
                <input
                  value={form.localidad}
                  onChange={(e) => setForm({ ...form, localidad: e.target.value.toUpperCase() })}
                  className={`${inputCls} w-full mt-1 px-3 py-2 text-sm`}
                />
              </div>

              <div className="sm:col-span-3">
                <label className="text-zinc-500 font-medium">Motivo / Diagnóstico / Observaciones</label>
                <input
                  value={form.observaciones}
                  onChange={(e) => setForm({ ...form, observaciones: e.target.value })}
                  placeholder="Ej: Control meniscal / Turno consultorio..."
                  className={`${inputCls} w-full mt-1 px-3 py-2 text-sm`}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-black/10 dark:border-white/10">
              <button type="button" onClick={() => setShowModal(false)} className={`${btnSecondary} px-4 py-2 text-sm`}>
                Cancelar
              </button>
              <button type="submit" disabled={saving} className={`${btnPrimary} px-5 py-2 text-sm`}>
                {saving ? 'Guardando...' : 'Guardar Paciente'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
