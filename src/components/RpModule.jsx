import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  FileBadge,
  Scissors,
  Wrench,
  FlaskConical,
  HeartPulse,
  Radio,
  Printer,
  Send,
  Search,
  Check,
  X,
  ListChecks,
} from 'lucide-react';
import { DocumentRP } from './PrintDocuments';
import { formatFechaAR, limpiarTelefonoWhatsApp } from '../utils/helpers';

const RP_MODES = [
  { id: 'receta', label: 'RP Receta', icon: BookOpen, subtitulo: 'CONSULTORIOS EXTERNOS · RECETA MÉDICA', etiqueta: 'RP:' },
  { id: 'indicaciones', label: 'RP Indicaciones', icon: ListChecks, subtitulo: 'CONSULTORIOS EXTERNOS · INDICACIONES MÉDICAS', etiqueta: 'INDICACIONES:' },
  { id: 'certificado', label: 'Certificado', icon: FileBadge, subtitulo: 'CONSULTORIOS EXTERNOS · CERTIFICADO MÉDICO', etiqueta: 'CERTIFICO:' },
  { id: 'cirugia', label: 'Pedido Cirugía (2 Cargas)', icon: Scissors, subtitulo: 'CONSULTORIOS EXTERNOS · PEDIDO DE CIRUGÍA', etiqueta: 'SOLICITO AUTORIZACIÓN DE CIRUGÍA:' },
  { id: 'osteosintesis', label: 'Material Osteosíntesis', icon: Wrench, subtitulo: 'CONSULTORIOS EXTERNOS · PEDIDO DE MATERIAL', etiqueta: 'SOLICITO MATERIAL DE OSTEOSÍNTESIS / PRÓTESIS:' },
  { id: 'laboratorio', label: 'Laboratorio PreQx', icon: FlaskConical, subtitulo: 'CONSULTORIOS EXTERNOS · PEDIDO DE LABORATORIO', etiqueta: 'SOLICITO RUTINA PREQUIRÚRGICA:' },
  { id: 'ecg_val', label: 'ECG + Val. Quirúrgica', icon: HeartPulse, subtitulo: 'CONSULTORIOS EXTERNOS · VALORACIÓN QUIRÚRGICA', etiqueta: 'SOLICITO:' },
  { id: 'arco_c', label: 'Pedido Arco en C', icon: Radio, subtitulo: 'CONSULTORIOS EXTERNOS · PEDIDO DE ARCO EN C', etiqueta: 'SOLICITO:' },
];

const LAB_ITEMS = [
  'Hemograma completo con recuento de plaquetas',
  'Glucemia',
  'Urea y Creatinina',
  'Ionograma plasmático (Na / K / Cl)',
  'Hepatograma completo',
  'Coagulograma completo (TP, KPTT, RIN)',
  'Grupo sanguíneo y Factor Rh',
  'Orina completa',
  'Eritrosedimentación (VSG) y PCR cuantitativa',
  'Serología viral (HIV, HBsAg, HCV, VDRL)',
];

const OSTEOSINTESIS_PRESETS = [
  { label: 'Kit Plástica LCA (Tornillos)', text: '• 1 Tornillo transversal femoral de titanio / biodegradable 7 x 50 mm\n• 1 Tornillo interferencial tibial de titanio / biodegradable 9 x 25 mm\n• 1 Set descartable de shaver y cánula artroscópica' },
  { label: 'Arpones Manguito Rotador', text: '• 2 Arpones de titanio 5.0 mm doble sutura de alta resistencia\n• 1 Punta de shaver 4.5 mm y electrobisturí artroscópico (vaporizador)' },
  { label: 'Placa Bloqueada Radio Distal', text: '• 1 Placa volar bloqueada anatómica de titanio para radio distal (Der/Izq)\n• Tornillos bloqueados y corticales 2.4 mm según medición intraoperatoria' },
  { label: 'Placa Bloqueada Clavícula', text: '• 1 Placa anatómica bloqueada de titanio para clavícula (6-8 orificios)\n• Tornillos bloqueados y corticales 3.5 mm' },
  { label: 'Osteosíntesis Tobillo / Peroné', text: '• 1 Placa tercio de tubo / anatómica bloqueada para peroné distal\n• Tornillos corticales 3.5 mm + 2 Tornillos maleolares canulados 4.0 mm' },
  { label: 'Clavijas / Tornillos Mano (Metacarpiano)', text: '• 1 Miniplaca bloqueada 2.0 mm de titanio + tornillos corticales/bloqueados\n• 2 Clavijas de Kirschner 1.2 mm / 1.5 mm' },
];

export default function RpModule({
  ingresos,
  medicos,
  nomenclador,
  vademecum,
  setVademecum,
  logoUrl,
  lockedMedicoId,
  rpSiniestro,
  setRpSiniestro,
  rpMedicoId,
  setRpMedicoId,
  findIngreso,
  findMedico,
  onSaveCustomVad,
  showToast,
  isGatti,
  gattiPrestadores,
  selectedPrestadorId,
  setSelectedPrestadorId,
  gattiPrivatePatients = [],
  isPrivatePrestadorActive = false,
  dailyPrioritySiniestros = [],
  darkMode,
  cardCls,
  inputCls,
  btnPrimary,
  btnSecondary,
}) {
  const [rpMode, setRpMode] = useState('receta');
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10));
  const [diagnostico, setDiagnostico] = useState('');
  const [solicito, setSolicito] = useState('');

  // Receta / Vademécum state
  const [vadQuery, setVadQuery] = useState('');
  const [vadCat, setVadCat] = useState('TODAS');
  const [newMedVad, setNewMedVad] = useState({ nombre: '', marcas: '', presentacion: '', posologia: '', categoria: 'Analgésico / AINE' });

  // Certificado state
  const [certDias, setCertDias] = useState('7');

  // Pedido Cirugía (2 cargas vinculadas a Nomenclador OYT)
  const [cxSlot1, setCxSlot1] = useState(null);
  const [cxSlot2, setCxSlot2] = useState(null);
  const [activeSlot, setActiveSlot] = useState(1); // 1 o 2
  const [oytQuery, setOytQuery] = useState('');
  const [oytRegion, setOytRegion] = useState('TODAS');
  const [cxLateralidad, setCxLateralidad] = useState('DERECHO/A');
  const [cxNotas, setCxNotas] = useState('');

  // Laboratorio Rutina Prequirúrgica state
  const [labSelected, setLabSelected] = useState(LAB_ITEMS.slice(0, 8));

  const effectiveMedicoId = lockedMedicoId || rpMedicoId;
  const activeModeObj = RP_MODES.find((m) => m.id === rpMode) || RP_MODES[0];

  const applyModeTemplate = (modeId) => {
    setRpMode(modeId);
    const ing = findIngreso(rpSiniestro);
    if (modeId === 'indicaciones') {
      setSolicito(
        `INDICACIONES MÉDICAS:

• Tomar la medicación con abundante agua después de las comidas.
• Reposo relativo del miembro afectado y aplicación de frío local 15 min cada 6 hs.
• Pautas de alarma: consultar ante fiebre, enrojecimiento o dolor intenso.
• Control por Consultorios Externos ART.`
      );
    } else if (modeId === 'certificado') {
      setSolicito(
        `Certifico que el/la paciente ${ing?.apellidoNombre || '________________________'} (DNI ${ing?.dni || '____________'}) concurrió a control médico en la fecha.\n\nSe indica reposo laboral por ${certDias} días a partir de la fecha, debiendo continuar controles por Consultorios Externos ART.`
      );
    } else if (modeId === 'cirugia') {
      rebuildSurgeryText(cxSlot1, cxSlot2, cxLateralidad, cxNotas);
    } else if (modeId === 'osteosintesis') {
      setSolicito(
        `Solicito provisión y autorización del siguiente material de osteosíntesis / implante quirúrgico:\n\n• `
      );
    } else if (modeId === 'laboratorio') {
      rebuildLabText(labSelected);
    } else if (modeId === 'ecg_val') {
      setSolicito(
        `SOLICITO:\n\n• ELECTROCARDIOGRAMA (ECG) CON INFORME.\n• VALORACIÓN DE RIESGO QUIRÚRGICO PREOPERATORIO (CARDIOLOGÍA).\n\nMotivo: Prequirúrgico para procedimiento traumatológico programado.`
      );
    } else if (modeId === 'arco_c') {
      setSolicito(
        `SOLICITO AUTORIZACIÓN Y PROVISIÓN DE:\n\n• ARCO EN C (INTENSIFICADOR DE IMÁGENES) CON TÉCNICO RADIÓLOGO EN QUIRÓFANO.\n\nMotivo: Control radioscópico intraoperatorio indispensable para correcta reducción y colocación de material de osteosíntesis.`
      );
    }
  };

  const rebuildSurgeryText = (s1, s2, lat, notas) => {
    const lines = [];
    if (s1) {
      lines.push(`1) PRÁCTICA PRINCIPAL:\n   Código NUN 6ta Ed.: ${s1.codigoFmt || s1.codigo} (${s1.complejidad})\n   Descripción: ${s1.descripcion}`);
    }
    if (s2) {
      lines.push(`2) SEGUNDA PRÁCTICA / ASOCIADA:\n   Código NUN 6ta Ed.: ${s2.codigoFmt || s2.codigo} (${s2.complejidad})\n   Descripción: ${s2.descripcion}`);
    }
    if (lines.length === 0) {
      setSolicito('Seleccioná las prácticas desde el buscador del Nomenclador OYT 6ta Ed. (Carga 1 y Carga 2).');
      return;
    }
    let full = lines.join('\n\n');
    if (lat) full += `\n\nLATERALIDAD / SITIO: ${lat}`;
    if (notas.trim()) full += `\nOBSERVACIONES: ${notas.trim()}`;
    setSolicito(full);
  };

  const rebuildLabText = (items) => {
    const list = items.map((x) => `• ${x}`).join('\n');
    setSolicito(`RUTINA DE LABORATORIO PREQUIRÚRGICA:\n\n${list}\n\nConcurrir con 8 horas de ayuno.`);
  };

  const toggleLabItem = (item) => {
    const next = labSelected.includes(item)
      ? labSelected.filter((x) => x !== item)
      : [...labSelected, item];
    setLabSelected(next);
    rebuildLabText(next);
  };

  const selectOytForSlot = (item) => {
    if (activeSlot === 1) {
      setCxSlot1(item);
      rebuildSurgeryText(item, cxSlot2, cxLateralidad, cxNotas);
      setActiveSlot(2);
    } else {
      setCxSlot2(item);
      rebuildSurgeryText(cxSlot1, item, cxLateralidad, cxNotas);
    }
    setOytQuery('');
  };

  const filteredOyt = useMemo(() => {
    const q = oytQuery.toLowerCase();
    return nomenclador
      .filter((n) => {
        const regOk = oytRegion === 'TODAS' || n.region === oytRegion;
        const qOk = !q || n.codigo.toLowerCase().includes(q) || (n.codigoFmt || '').toLowerCase().includes(q) || n.descripcion.toLowerCase().includes(q);
        return regOk && qOk;
      })
      .slice(0, 15);
  }, [nomenclador, oytQuery, oytRegion]);

  const vadCategories = useMemo(() => ['TODAS', ...Array.from(new Set(vademecum.map((v) => v.categoria)))], [vademecum]);
  const filteredVad = useMemo(() => {
    const q = vadQuery.toLowerCase();
    return vademecum.filter((v) => {
      const catOk = vadCat === 'TODAS' || v.categoria === vadCat;
      const qOk = !q || v.nombre.toLowerCase().includes(q) || (v.marcas || '').toLowerCase().includes(q) || (v.categoria || '').toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [vademecum, vadQuery, vadCat]);

  const addMedToRp = (med) => {
    const marcasTxt = med.marcas ? ` (${med.marcas})` : '';
    const presTxt = med.presentacion ? ` — ${med.presentacion}` : '';
    const line = `• ${med.nombre}${marcasTxt}${presTxt}`;
    setSolicito((prev) => (prev ? `${prev}\n${line}` : line));
  };

  const addIndicacionToRp = (med) => {
    const title = med.marcas ? `${med.nombre} (${med.marcas})` : med.nombre;
    const line = `• ${title}: ${med.posologia}`;
    setSolicito((prev) => (prev ? `${prev}\n${line}` : line));
  };

  const sendWhatsApp = () => {
    const ing = findIngreso(rpSiniestro);
    if (!ing?.telefono) return showToast('El paciente no tiene teléfono cargado en Ingresos', 'error');
    const med = findMedico(effectiveMedicoId);
    const phone = limpiarTelefonoWhatsApp(ing.telefono);
    const text = `Hola ${ing.apellidoNombre}, te enviamos tu *${activeModeObj.label}* de *Policlínica San Rafael A.M.E.G.*\n\n*ART:* ${ing.art}\n*Siniestro:* ${ing.nroSiniestro}\n*Fecha:* ${formatFechaAR(fecha)}\n\n*${activeModeObj.etiqueta}*\n${solicito}\n\n*Diagnóstico:* ${diagnostico || '-'}\n*Profesional:* ${med?.nombre || ''} (${med?.matricula || ''})`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      {/* Selector superior de los 7 tipos de RP */}
      <div className="no-print flex flex-wrap gap-1.5">
        {RP_MODES.map((m) => {
          const Icon = m.icon;
          const active = rpMode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => applyModeTemplate(m.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                active
                  ? 'bg-[#3D5AFE] text-white shadow-sm'
                  : darkMode
                  ? 'bg-[#121826] text-zinc-300 border border-white/10 hover:bg-white/10'
                  : 'bg-white text-[#0E1424] border border-black/[0.06] hover:bg-black/[0.03]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {m.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* PANEL IZQUIERDO DE CARGA */}
        <div className="no-print xl:col-span-5 space-y-4">
          <div className={`${cardCls} p-5 space-y-3`}>
            {isGatti && gattiPrestadores && gattiPrestadores.length > 0 && (
              <div className={`p-3 rounded-xl border ${darkMode ? 'bg-[#3D5AFE]/10 border-[#3D5AFE]/30' : 'bg-[#3D5AFE]/[0.06] border-[#3D5AFE]/20'}`}>
                <label className="text-[11px] font-bold text-[#3D5AFE] uppercase tracking-wide block mb-1">
                  Prestador / Consultorio (Dr. Gatti)
                </label>
                <select
                  value={selectedPrestadorId || 'default'}
                  onChange={(e) => setSelectedPrestadorId(e.target.value)}
                  className={`${inputCls} w-full px-2.5 py-1.5 text-xs font-semibold`}
                >
                  <option value="default">Policlínica San Rafael · A.M.E.G. (Principal)</option>
                  {gattiPrestadores.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre} {p.direccion ? `— ${p.direccion}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-zinc-500">
                  {isPrivatePrestadorActive ? 'Paciente Consultorio (Obra Social)' : 'Paciente (Siniestro)'}
                </label>
                <select value={rpSiniestro} onChange={(e) => setRpSiniestro(e.target.value)} className={`${inputCls} w-full mt-1 px-2.5 py-2 text-sm`}>
                  <option value="">Seleccionar...</option>
                  {!isPrivatePrestadorActive && dailyPrioritySiniestros.length > 0 && (
                    <optgroup label="★ ATENCIÓN DE HOY (TRABAJO DIARIO)">
                      {dailyPrioritySiniestros
                        .map((sin) => ingresos.find((x) => x.nroSiniestro === sin))
                        .filter(Boolean)
                        .map((i) => (
                          <option key={`hoy_${i.id}`} value={i.nroSiniestro}>
                            ★ {i.apellidoNombre} — Sin: {i.nroSiniestro} ({i.art})
                          </option>
                        ))}
                    </optgroup>
                  )}
                  <optgroup label={isPrivatePrestadorActive ? 'Pacientes Consultorio' : 'Todos los Ingresos'}>
                    {(isPrivatePrestadorActive ? gattiPrivatePatients : ingresos).map((i) => (
                      <option key={i.id} value={i.nroSiniestro}>
                        {isPrivatePrestadorActive
                          ? `${i.apellidoNombre} · ${i.obraSocial || 'PARTICULAR'}`
                          : `${i.nroSiniestro} — ${i.apellidoNombre}`}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
              <div>
                <label className="text-xs text-zinc-500">Profesional Firmante</label>
                <select
                  value={effectiveMedicoId}
                  disabled={Boolean(lockedMedicoId)}
                  onChange={(e) => setRpMedicoId(e.target.value)}
                  className={`${inputCls} w-full mt-1 px-2.5 py-2 text-sm ${lockedMedicoId ? 'opacity-75 cursor-not-allowed' : ''}`}
                >
                  {medicos.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-zinc-500">Fecha</label>
                <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} />
              </div>
              <div>
                <label className="text-xs text-zinc-500">Diagnóstico</label>
                <input value={diagnostico} onChange={(e) => setDiagnostico(e.target.value)} placeholder="Ej: Ruptura LCA / Fractura radio" className={`${inputCls} w-full mt-1 px-2.5 py-1.5 text-sm`} />
              </div>
            </div>

            {/* CONTROLES ESPECÍFICOS POR TIPO DE RP */}
            {rpMode === 'certificado' && (
              <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${darkMode ? 'bg-white/[0.03] border-white/10' : 'bg-[#F1F4FA] border-black/[0.05]'}`}>
                <span className="text-zinc-500 font-medium">Días de reposo:</span>
                <input type="number" min="1" max="90" value={certDias} onChange={(e) => setCertDias(e.target.value)} className={`${inputCls} w-16 px-2 py-1 text-center text-xs`} />
                <button
                  type="button"
                  onClick={() => applyModeTemplate('certificado')}
                  className={`${btnPrimary} px-3 py-1 text-xs`}
                >
                  Regenerar texto
                </button>
              </div>
            )}

            {rpMode === 'cirugia' && (
              <div className={`p-3.5 rounded-xl border space-y-2.5 ${darkMode ? 'bg-white/[0.03] border-white/10' : 'bg-[#F1F4FA] border-black/[0.06]'}`}>
                <div className="text-xs font-semibold flex items-center justify-between">
                  <span>Dos Cargas vinculadas al Nomenclador OYT ({nomenclador.length})</span>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => setActiveSlot(1)} className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold ${activeSlot === 1 ? 'bg-[#3D5AFE] text-white' : 'bg-black/10 dark:bg-white/10'}`}>Carga 1</button>
                    <button type="button" onClick={() => setActiveSlot(2)} className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold ${activeSlot === 2 ? 'bg-[#3D5AFE] text-white' : 'bg-black/10 dark:bg-white/10'}`}>Carga 2</button>
                  </div>
                </div>

                {/* Slots seleccionados */}
                <div className="space-y-1.5 text-xs">
                  <div className={`p-2 rounded-lg flex items-center justify-between gap-2 ${darkMode ? 'bg-black/40' : 'bg-white'}`}>
                    <div className="truncate"><span className="font-bold text-[#3D5AFE]">1:</span> {cxSlot1 ? `[${cxSlot1.codigoFmt || cxSlot1.codigo}] ${cxSlot1.descripcion}` : <span className="text-zinc-400">Sin seleccionar</span>}</div>
                    {cxSlot1 && <button type="button" onClick={() => { setCxSlot1(null); rebuildSurgeryText(null, cxSlot2, cxLateralidad, cxNotas); }}><X className="w-3.5 h-3.5 text-zinc-400" /></button>}
                  </div>
                  <div className={`p-2 rounded-lg flex items-center justify-between gap-2 ${darkMode ? 'bg-black/40' : 'bg-white'}`}>
                    <div className="truncate"><span className="font-bold text-[#AF52DE]">2:</span> {cxSlot2 ? `[${cxSlot2.codigoFmt || cxSlot2.codigo}] ${cxSlot2.descripcion}` : <span className="text-zinc-400">Opcional (segunda práctica)</span>}</div>
                    {cxSlot2 && <button type="button" onClick={() => { setCxSlot2(null); rebuildSurgeryText(cxSlot1, null, cxLateralidad, cxNotas); }}><X className="w-3.5 h-3.5 text-zinc-400" /></button>}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1">
                  {['TODAS', 'MIEMBRO SUPERIOR', 'RODILLA', 'PIERNA Y PIE', 'PELVIS Y CADERA', 'COLUMNA VERTEBRAL'].map((reg) => (
                    <button type="button" key={reg} onClick={() => setOytRegion(reg)} className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${oytRegion === reg ? 'bg-[#3D5AFE] text-white' : darkMode ? 'bg-white/10 text-zinc-300' : 'bg-white text-zinc-600'}`}>{reg}</button>
                  ))}
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-2.5" />
                  <input value={oytQuery} onChange={(e) => setOytQuery(e.target.value)} placeholder={`Buscar código OYT para Carga ${activeSlot}...`} className={`${inputCls} w-full pl-8 pr-2.5 py-1.5 text-xs`} />
                </div>

                <div className={`max-h-36 overflow-y-auto rounded-xl divide-y border ${darkMode ? 'bg-black/40 border-white/10 divide-white/10' : 'bg-white border-black/[0.06] divide-black/[0.05]'}`}>
                  {filteredOyt.map((n) => (
                    <button key={n.codigo} type="button" onClick={() => selectOytForSlot(n)} className={`w-full text-left p-2 text-[11px] transition ${darkMode ? 'hover:bg-[#3D5AFE]/20' : 'hover:bg-[#3D5AFE]/10'}`}>
                      <span className="font-mono font-bold text-[#3D5AFE]">{n.codigoFmt || n.codigo}</span> ({n.complejidad}) — {n.descripcion}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select value={cxLateralidad} onChange={(e) => { setCxLateralidad(e.target.value); rebuildSurgeryText(cxSlot1, cxSlot2, e.target.value, cxNotas); }} className={`${inputCls} px-2 py-1.5 text-xs`}>
                    <option value="DERECHO/A">Lateralidad: DERECHO/A</option>
                    <option value="IZQUIERDO/A">Lateralidad: IZQUIERDO/A</option>
                    <option value="BILATERAL">Lateralidad: BILATERAL</option>
                    <option value="">Sin lateralidad</option>
                  </select>
                  <input value={cxNotas} onChange={(e) => { setCxNotas(e.target.value); rebuildSurgeryText(cxSlot1, cxSlot2, cxLateralidad, e.target.value); }} placeholder="Notas (ej: internación 24 hs)" className={`${inputCls} px-2 py-1.5 text-xs`} />
                </div>
              </div>
            )}

            {rpMode === 'osteosintesis' && (
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-zinc-500">Kits de osteosíntesis frecuentes (tocá para agregar):</div>
                <div className="flex flex-wrap gap-1.5">
                  {OSTEOSINTESIS_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setSolicito((prev) => (prev && !prev.endsWith('• ') ? `${prev}\n${p.text}` : `SOLICITO PROVISIÓN DE MATERIAL DE OSTEOSÍNTESIS:\n\n${p.text}`))}
                      className={`${btnSecondary} px-2.5 py-1 text-[11px]`}
                    >
                      + {p.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {rpMode === 'laboratorio' && (
              <div className={`p-3 rounded-xl border space-y-1.5 ${darkMode ? 'bg-white/[0.03] border-white/10' : 'bg-[#F1F4FA] border-black/[0.05]'}`}>
                <div className="text-xs font-semibold mb-1">Rutina Prequirúrgica (tildá/destildá):</div>
                <div className="grid grid-cols-1 gap-1 max-h-40 overflow-y-auto pr-1">
                  {LAB_ITEMS.map((item) => {
                    const checked = labSelected.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleLabItem(item)}
                        className={`flex items-center gap-2 text-left text-xs px-2 py-1 rounded-lg transition ${
                          checked ? 'text-[#3D5AFE] font-medium' : 'text-zinc-500'
                        }`}
                      >
                        <span className={`w-4 h-4 rounded flex items-center justify-center border ${checked ? 'bg-[#3D5AFE] border-[#3D5AFE] text-white' : 'border-zinc-400'}`}>
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <label className="text-xs text-zinc-500">{activeModeObj.etiqueta} (editable libremente)</label>
              <textarea rows={6} value={solicito} onChange={(e) => setSolicito(e.target.value)} placeholder="Detalle de la receta o pedido..." className={`${inputCls} w-full mt-1 px-3 py-2 text-sm`} />
            </div>

            <div className="flex gap-2 pt-1">
              <button onClick={sendWhatsApp} className="flex-1 flex items-center justify-center gap-2 bg-[#34C759] hover:bg-[#2DB84D] text-white py-2.5 rounded-xl text-sm font-semibold">
                <Send className="w-4 h-4" /> WhatsApp Paciente
              </button>
              <button onClick={() => window.print()} className={`${btnPrimary} flex items-center gap-2 px-4 py-2.5 text-sm`}>
                <Printer className="w-4 h-4" /> Imprimir / PDF
              </button>
            </div>
          </div>

          {/* VADEMÉCUM EN MODO RECETA (MEDICAMENTO + 1 MARCA COMERCIAL A ELECCIÓN) E INDICACIONES (POSOLOGÍA) */}
          {(rpMode === 'receta' || rpMode === 'indicaciones') && (
            <div className={`${cardCls} p-4 space-y-3`}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className={`text-sm font-bold flex items-center gap-1.5 ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                    <BookOpen className="w-4 h-4 text-[#3D5AFE]" /> Vademécum Argentino ({vademecum.length})
                  </h3>
                  <p className="text-[11px] text-zinc-500">
                    {rpMode === 'receta'
                      ? 'Elegí una marca comercial puntual o agregá el medicamento sin marca'
                      : 'Tocá un medicamento para agregar su posología e indicaciones de toma'}
                  </p>
                </div>
                <input value={vadQuery} onChange={(e) => setVadQuery(e.target.value)} placeholder="Buscar droga o marca..." className={`${inputCls} px-2.5 py-1 text-xs w-44`} />
              </div>
              <div className="flex gap-1 overflow-x-auto pb-1">
                {vadCategories.map((c) => (
                  <button key={c} onClick={() => setVadCat(c)} className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-semibold ${vadCat === c ? 'bg-[#3D5AFE] text-white' : darkMode ? 'bg-white/10 text-zinc-300' : 'bg-[#F1F4FA] text-zinc-600'}`}>{c}</button>
                ))}
              </div>
              <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
                {filteredVad.map((med) => {
                  const brandOptions = String(med.marcas || '')
                    .split('/')
                    .map((b) => b.trim())
                    .filter(Boolean);
                  return (
                    <div
                      key={med.id}
                      className={`p-2.5 rounded-xl border transition space-y-1.5 ${darkMode ? 'bg-white/[0.04] border-white/10' : 'bg-[#F1F4FA] border-black/[0.05]'}`}
                    >
                      <div className="flex items-start justify-between gap-2 text-xs font-semibold">
                        <div>
                          <span className={darkMode ? 'text-white' : 'text-[#0E1424]'}>{med.nombre}</span>
                          {med.presentacion && <span className="text-[11px] text-zinc-500 font-normal ml-1.5">({med.presentacion})</span>}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (rpMode === 'indicaciones') return addIndicacionToRp(med);
                            const presTxt = med.presentacion ? ` — ${med.presentacion}` : '';
                            setSolicito((prev) => (prev ? `${prev}
• ${med.nombre}${presTxt}` : `• ${med.nombre}${presTxt}`));
                          }}
                          className="text-[#3D5AFE] hover:underline shrink-0 font-bold"
                        >
                          {rpMode === 'receta' ? '+ Solo droga' : '+ Indicación'}
                        </button>
                      </div>
                      {rpMode === 'receta' && brandOptions.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {brandOptions.map((brand) => (
                            <button
                              key={brand}
                              type="button"
                              onClick={() => {
                                const presTxt = med.presentacion ? ` — ${med.presentacion}` : '';
                                const line = `• ${med.nombre} · Marca: ${brand}${presTxt}`;
                                setSolicito((prev) => (prev ? `${prev}
${line}` : line));
                              }}
                              className={`px-2 py-0.5 rounded-lg text-[10.5px] font-semibold border transition ${
                                darkMode
                                  ? 'bg-[#1A2234] text-zinc-200 border-white/10 hover:bg-[#3D5AFE] hover:text-white'
                                  : 'bg-white text-[#0E1424] border-black/10 hover:bg-[#3D5AFE] hover:text-white'
                              }`}
                            >
                              + {brand}
                            </button>
                          ))}
                        </div>
                      )}
                      {rpMode === 'indicaciones' && (
                        <div className="text-[11px] text-zinc-500">{med.posologia}</div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className={`border-t pt-2.5 grid grid-cols-3 gap-1.5 ${darkMode ? 'border-white/10' : 'border-black/[0.06]'}`}>
                <input placeholder="Droga / Nombre" value={newMedVad.nombre} onChange={(e) => setNewMedVad({ ...newMedVad, nombre: e.target.value })} className={`${inputCls} px-2 py-1.5 text-xs`} />
                <input
                  placeholder={rpMode === 'receta' ? 'Marcas comerciales / Pres.' : 'Posología / Indicación'}
                  value={rpMode === 'receta' ? newMedVad.marcas : newMedVad.posologia}
                  onChange={(e) =>
                    setNewMedVad(
                      rpMode === 'receta'
                        ? { ...newMedVad, marcas: e.target.value }
                        : { ...newMedVad, posologia: e.target.value }
                    )
                  }
                  className={`${inputCls} px-2 py-1.5 text-xs`}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newMedVad.nombre.trim()) return;
                    onSaveCustomVad(newMedVad);
                    setNewMedVad({ nombre: '', marcas: '', presentacion: '', posologia: '', categoria: 'Analgésico / AINE' });
                  }}
                  className={`${btnPrimary} text-xs py-1.5`}
                >
                  + Guardar
                </button>
              </div>
            </div>
          )}
        </div>

        {/* VISTA PREVIA A4 */}
        <div className="xl:col-span-7">
          <DocumentRP
            ingreso={findIngreso(rpSiniestro)}
            medico={findMedico(effectiveMedicoId)}
            form={{
              fecha,
              solicito,
              diagnostico,
              subtitulo: activeModeObj.subtitulo,
              etiquetaCuerpo: activeModeObj.etiqueta,
            }}
            logoUrl={logoUrl}
            prestador={
              isGatti && selectedPrestadorId && selectedPrestadorId !== 'default'
                ? (gattiPrestadores || []).find((p) => p.id === selectedPrestadorId)
                : null
            }
          />
        </div>
      </div>
    </div>
  );
}
