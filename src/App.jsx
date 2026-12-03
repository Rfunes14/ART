import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  LayoutDashboard,
  Users,
  Scissors,
  Activity,
  Stethoscope,
  FileText,
  ClipboardList,
  FileCheck,
  FilePlus2,
  Image as ImageIcon,
  Plus,
  Search,
  Printer,
  Send,
  Upload,
  Trash2,
  Edit3,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Database,
  RefreshCw,
} from 'lucide-react';
import {
  ARTS_LIST,
  ESPECIALIDADES_LIST,
  INITIAL_MEDICOS,
  INITIAL_NOMENCLADOR,
  INITIAL_VADEMECUM,
  PLANTILLAS_PQ,
  INITIAL_INGRESOS,
  INITIAL_CIRUGIAS,
  INITIAL_ESPECIALISTAS,
} from './data/initialData';
import {
  formatFechaAR,
  limpiarTelefonoWhatsApp,
  parseCSVNomenclador,
} from './utils/helpers';
import {
  DocumentRP,
  DocumentECG,
  DocumentPQ,
  DocumentSRT,
} from './components/PrintDocuments';
import { supabase, isSupabaseConfigured } from './lib/supabase';

// --- Mappers Supabase (snake_case) <-> UI (camelCase) ---
const dbToIngreso = (r) => ({
  id: r.id,
  nroSiniestro: r.nro_siniestro || '',
  hc: r.hc || '',
  telefono: r.telefono || '',
  telFijo: r.tel_fijo || '',
  dni: r.dni || '',
  apellidoNombre: r.apellido_nombre || '',
  sexo: r.sexo || 'M',
  art: r.art || 'PROVINCIA ART',
  fechaSiniestro: r.fecha_siniestro || '',
  fechaAtencion: r.fecha_atencion || '',
  profesional1ra: r.profesional_1ra_atencion || '',
  derivacion: r.derivacion || '',
  profesional: r.profesional || '',
  externaInterna: r.externa_interna || 'INTERNA',
  observacion: r.observacion || '',
  estado: r.estado || 'ACTIVO',
  empresa: r.empresa || '',
  cuit: r.cuit_empresa || '',
  fechaNac: r.fecha_nacimiento || '',
  domicilio: r.domicilio_calle || '',
  nro: r.domicilio_nro || '',
  piso: r.domicilio_piso || '-',
  dpto: r.domicilio_dpto || '-',
  localidad: r.localidad || 'SAN RAFAEL',
  provincia: r.provincia || 'MENDOZA',
  cp: r.cp || '5600',
});

const ingresoToDb = (i) => ({
  nro_siniestro: i.nroSiniestro.trim(),
  hc: i.hc || null,
  telefono: i.telefono || null,
  tel_fijo: i.telFijo || null,
  dni: i.dni.trim(),
  apellido_nombre: i.apellidoNombre.trim().toUpperCase(),
  sexo: i.sexo || 'M',
  art: i.art,
  fecha_siniestro: i.fechaSiniestro || null,
  fecha_atencion: i.fechaAtencion || null,
  profesional_1ra_atencion: i.profesional1ra || null,
  derivacion: i.derivacion || null,
  profesional: i.profesional || null,
  externa_interna: i.externaInterna || 'INTERNA',
  observacion: i.observacion || null,
  estado: i.estado || 'ACTIVO',
  empresa: i.empresa || null,
  cuit_empresa: i.cuit || null,
  fecha_nacimiento: i.fechaNac || null,
  domicilio_calle: i.domicilio || null,
  domicilio_nro: i.nro || null,
  domicilio_piso: i.piso || '-',
  domicilio_dpto: i.dpto || '-',
  localidad: i.localidad || 'SAN RAFAEL',
  provincia: i.provincia || 'MENDOZA',
  cp: i.cp || '5600',
});

const dbToCirugia = (r) => ({
  id: r.id,
  ingresoId: r.ingreso_id,
  nroSiniestro: r.nro_siniestro || '',
  tipoCirugia: r.tipo_cirugia || '',
  codigo: r.codigo_oyt || '',
  codigoSist: r.codigo_sistema || '',
  complejidad: r.complejidad || '',
  profesional: r.profesional || '',
  solicitada: r.fecha_solicitud || '',
  estado: r.estado_autorizacion || 'PENDIENTE',
  fechaCx: r.fecha_cx || '',
  hora: r.hora_cx || '07:00',
  drive: r.drive_estado || 'PENDIENTE',
  cxEstado: r.cx_estado || 'NO REALIZADA',
  arcoC: r.arco_c ? 'SI' : 'NO',
  detalle1: r.detalle_1 || '-',
  detalle2: r.detalle_2 || '-',
  documentacion: r.documentacion || 'PENDIENTE',
});

const cirugiaToDb = (c, ingresoId) => ({
  ingreso_id: ingresoId || null,
  nro_siniestro: c.nroSiniestro.trim(),
  tipo_cirugia: c.tipoCirugia,
  codigo_oyt: c.codigo || null,
  codigo_sistema: c.codigoSist || null,
  complejidad: c.complejidad || null,
  profesional: c.profesional || null,
  fecha_solicitud: c.solicitada || null,
  estado_autorizacion: c.estado || 'PENDIENTE',
  fecha_cx: c.fechaCx || null,
  hora_cx: c.hora || '07:00',
  drive_estado: c.drive || 'PENDIENTE',
  cx_estado: c.cxEstado || 'NO REALIZADA',
  arco_c: c.arcoC === 'SI',
  detalle_1: c.detalle1 || '-',
  detalle_2: c.detalle2 || '-',
  documentacion: c.documentacion || 'PENDIENTE',
});

const dbToEspecialista = (r) => ({
  id: r.id,
  ingresoId: r.ingreso_id,
  nroSiniestro: r.nro_siniestro || '',
  especialidad: r.especialidad || 'CARDIOLOGIA',
  fechaAtencion: r.fecha_atencion || '',
  profesional: r.profesional || '',
  estado: r.estado || 'PENDIENTE',
  observaciones: r.observaciones || '',
});

const dbToMedico = (r) => ({
  id: r.id,
  nombre: r.nombre_completo,
  especialidad: r.especialidad || '',
  matricula: r.matricula || '',
  firmaUrl: r.firma_url || '',
});

const dbToNomenclador = (r) => ({
  codigo: r.codigo_oyt,
  codigoSist: r.codigo_sistema || '',
  descripcion: r.descripcion,
  complejidad: r.complejidad || '',
});

const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'ingresos', label: 'Ingresos (Base)', icon: Users },
  { id: 'cirugias', label: 'Cirugías & OYT', icon: Scissors },
  { id: 'ecg', label: 'Informe ECG', icon: Activity },
  { id: 'especialistas', label: 'Especialistas', icon: Stethoscope },
  { id: 'rp', label: 'RP + Vademécum', icon: FileText },
  { id: 'pq', label: 'Protocolo Qx', icon: ClipboardList },
  { id: 'alta', label: 'Alta SRT (PME)', icon: FileCheck },
  { id: 'pmi', label: 'PMI (Ingreso)', icon: FilePlus2 },
  { id: 'firmas', label: 'Logo y Firmas', icon: ImageIcon },
];

const EMPTY_INGRESO = {
  nroSiniestro: '',
  hc: '',
  telefono: '',
  telFijo: '',
  dni: '',
  apellidoNombre: '',
  sexo: 'M',
  art: 'PROVINCIA ART',
  fechaSiniestro: '',
  fechaAtencion: new Date().toISOString().slice(0, 10),
  profesional1ra: '',
  derivacion: '',
  profesional: '',
  externaInterna: 'INTERNA',
  observacion: '',
  estado: 'ACTIVO',
  empresa: '',
  cuit: '',
  fechaNac: '',
  domicilio: '',
  nro: '',
  piso: '-',
  dpto: '-',
  localidad: 'SAN RAFAEL',
  provincia: 'MENDOZA',
  cp: '5600',
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState(null);
  const [loadingDb, setLoadingDb] = useState(false);

  // Estados principales (sincronizados con Supabase si está configurado)
  const [ingresos, setIngresos] = useState(isSupabaseConfigured ? [] : INITIAL_INGRESOS);
  const [cirugias, setCirugias] = useState(isSupabaseConfigured ? [] : INITIAL_CIRUGIAS);
  const [especialistas, setEspecialistas] = useState(isSupabaseConfigured ? [] : INITIAL_ESPECIALISTAS);
  const [medicos, setMedicos] = useState(INITIAL_MEDICOS);
  const [nomenclador, setNomenclador] = useState(INITIAL_NOMENCLADOR);
  const [vademecum, setVademecum] = useState(() => {
    try {
      const saved = localStorage.getItem('artpro_vademecum');
      return saved ? JSON.parse(saved) : INITIAL_VADEMECUM;
    } catch {
      return INITIAL_VADEMECUM;
    }
  });
  const [logoUrl, setLogoUrl] = useState('');

  // Estados de búsqueda y modales
  const [searchIng, setSearchIng] = useState('');
  const [showIngModal, setShowIngModal] = useState(false);
  const [editingIng, setEditingIng] = useState(null);
  const [ingForm, setIngForm] = useState(EMPTY_INGRESO);

  const [searchCx, setSearchCx] = useState('');
  const [showCxModal, setShowCxModal] = useState(false);
  const [cxForm, setCxForm] = useState({
    nroSiniestro: '',
    tipoCirugia: '',
    codigo: '',
    codigoSist: '',
    complejidad: '',
    profesional: 'DR. JAVIER A. HERNÁNDEZ',
    solicitada: new Date().toISOString().slice(0, 10),
    estado: 'PENDIENTE',
    fechaCx: '',
    hora: '07:00',
    drive: 'PENDIENTE',
    cxEstado: 'NO REALIZADA',
    arcoC: 'NO',
    detalle1: '-',
    detalle2: '-',
    documentacion: 'PENDIENTE',
  });
  const [oytQuery, setOytQuery] = useState('');

  // Especialistas
  const [espFilter, setEspFilter] = useState('TODAS');
  const [showEspModal, setShowEspModal] = useState(false);
  const [espForm, setEspForm] = useState({
    nroSiniestro: '',
    especialidad: 'CARDIOLOGIA',
    fechaAtencion: new Date().toISOString().slice(0, 10),
    profesional: 'DR. MORA',
    estado: 'PENDIENTE',
    observaciones: '',
  });

  // ECG
  const [ecgSiniestro, setEcgSiniestro] = useState('');
  const [ecgMedicoId, setEcgMedicoId] = useState('');
  const [ecgForm, setEcgForm] = useState({
    fecha: new Date().toISOString().slice(0, 10),
    medicoTratante: '',
    practicaIndicada: '',
    tecnicosSatisfactorios: true,
    frecuencia: '72',
    ritmoSinusal: true,
    ritmoOtro: '',
    pr: '0.16',
    ondaP: 'Normal',
    qrs: '0.08',
    qt: '0.38',
    ejeQrs: '+60°',
    observaciones: 'Trazado dentro de parámetros normales.',
    conclusion: 'APTO QUIRÚRGICO DESDE EL PUNTO DE VISTA CARDIOLÓGICO.',
  });

  // RP
  const [rpSiniestro, setRpSiniestro] = useState('');
  const [rpMedicoId, setRpMedicoId] = useState('');
  const [vadQuery, setVadQuery] = useState('');
  const [rpForm, setRpForm] = useState({
    fecha: new Date().toISOString().slice(0, 10),
    solicito: '',
    diagnostico: '',
  });
  const [newMedVad, setNewMedVad] = useState({ nombre: '', presentacion: '', posologia: '', categoria: 'Analgésico' });

  // Protocolo Quirúrgico
  const [pqSiniestro, setPqSiniestro] = useState('');
  const [pqMedicoId, setPqMedicoId] = useState('');
  const [pqForm, setPqForm] = useState({
    fecha: new Date().toISOString().slice(0, 10),
    servicio: 'TRAUMATOLOGÍA',
    ayudante1: 'DR. LEITON',
    ayudante2: '',
    anestesista: 'DR. GARCIA',
    tipoAnestesia: 'RAQUÍDEA',
    modalidad: 'PROGRAMADA',
    horaInicio: '08:00',
    horaFin: '09:30',
    anatomiaPatologica: 'NO',
    estudiosIntra: 'ARCO EN C',
    diagPre: PLANTILLAS_PQ[0].diagPre,
    diagPost: PLANTILLAS_PQ[0].diagPost,
    hallazgos: '',
    procedimiento: PLANTILLAS_PQ[0].procedimiento,
  });

  // Alta SRT
  const [altaSiniestro, setAltaSiniestro] = useState('');
  const [altaMedicoId, setAltaMedicoId] = useState('');
  const [altaForm, setAltaForm] = useState({
    fechaAlta: new Date().toISOString().slice(0, 10),
    fechaRetorno: new Date().toISOString().slice(0, 10),
    motivoAlta: 'Alta Médica',
    secuelas: 'NO',
    resumen: 'Paciente evoluciona favorablemente. Se otorga alta médica laboral sin incapacidad aparente.',
  });

  // PMI
  const [pmiSiniestro, setPmiSiniestro] = useState('');
  const [pmiMedicoId, setPmiMedicoId] = useState('');
  const [pmiForm, setPmiForm] = useState({
    tipoContingencia: 'Accidente de trabajo',
    fechaAtencion: new Date().toISOString().slice(0, 10),
    motivoConsulta: 'Paciente consulta por traumatismo laboral. Refiere dolor e impotencia funcional.',
    diagnostico: 'Traumatismo a evaluar',
    indicaciones: 'Analgesia, reposo y control por traumatología.',
    bajaLaboral: 'SI',
    proximaRevision: '',
    fechaProbableAlta: '',
  });

  const [newDoc, setNewDoc] = useState({ nombre: '', especialidad: 'Traumatología y Ortopedia', matricula: '' });

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    try {
      localStorage.setItem('artpro_vademecum', JSON.stringify(vademecum));
    } catch {}
  }, [vademecum]);

  // --- CARGA INICIAL Y TIEMPO REAL DESDE SUPABASE ---
  const fetchAllFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    setLoadingDb(true);
    try {
      const [resIng, resCx, resEsp, resMed, resNom, resCfg] = await Promise.all([
        supabase.from('ingresos').select('*').order('created_at', { ascending: false }),
        supabase.from('cirugias').select('*').order('created_at', { ascending: false }),
        supabase.from('controles_especialistas').select('*').order('created_at', { ascending: false }),
        supabase.from('medicos').select('*').order('nombre_completo', { ascending: true }),
        supabase.from('nomenclador_oyt').select('*').order('codigo_oyt', { ascending: true }),
        supabase.from('configuracion').select('*').eq('clave', 'logo_url').maybeSingle(),
      ]);

      if (resIng.data) {
        const mappedIng = resIng.data.map(dbToIngreso);
        setIngresos(mappedIng);
        if (mappedIng.length > 0) {
          setEcgSiniestro((p) => p || mappedIng[0].nroSiniestro);
          setRpSiniestro((p) => p || mappedIng[0].nroSiniestro);
          setPqSiniestro((p) => p || mappedIng[0].nroSiniestro);
          setAltaSiniestro((p) => p || mappedIng[0].nroSiniestro);
          setPmiSiniestro((p) => p || mappedIng[0].nroSiniestro);
        }
      }
      if (resCx.data) setCirugias(resCx.data.map(dbToCirugia));
      if (resEsp.data) setEspecialistas(resEsp.data.map(dbToEspecialista));

      if (resMed.data && resMed.data.length > 0) {
        const mappedMed = resMed.data.map(dbToMedico);
        setMedicos(mappedMed);
        setRpMedicoId((p) => p || mappedMed[0].id);
        setPqMedicoId((p) => p || mappedMed[0].id);
        setAltaMedicoId((p) => p || mappedMed[0].id);
        setPmiMedicoId((p) => p || mappedMed[0].id);
        const mora = mappedMed.find((m) => m.nombre.includes('MORA'));
        setEcgMedicoId((p) => p || (mora ? mora.id : mappedMed[0].id));
      } else if (resMed.data && resMed.data.length === 0) {
        // Sembrar médicos iniciales en Supabase la primera vez
        const seed = INITIAL_MEDICOS.map((m) => ({
          nombre_completo: m.nombre,
          especialidad: m.especialidad,
          matricula: m.matricula,
          firma_url: '',
        }));
        const { data: inserted } = await supabase.from('medicos').insert(seed).select();
        if (inserted) {
          const mappedMed = inserted.map(dbToMedico);
          setMedicos(mappedMed);
          setRpMedicoId(mappedMed[0]?.id || '');
          setPqMedicoId(mappedMed[0]?.id || '');
          setAltaMedicoId(mappedMed[0]?.id || '');
          setPmiMedicoId(mappedMed[0]?.id || '');
          const mora = mappedMed.find((m) => m.nombre.includes('MORA'));
          setEcgMedicoId(mora ? mora.id : mappedMed[0]?.id || '');
        }
      }

      if (resNom.data && resNom.data.length > 0) {
        setNomenclador(resNom.data.map(dbToNomenclador));
      }
      if (resCfg.data?.valor) {
        setLogoUrl(resCfg.data.valor);
      }
    } catch (err) {
      console.error(err);
      showToast('Error al sincronizar con Supabase', 'error');
    } finally {
      setLoadingDb(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setEcgSiniestro(INITIAL_INGRESOS[0].nroSiniestro);
      setRpSiniestro(INITIAL_INGRESOS[0].nroSiniestro);
      setPqSiniestro(INITIAL_INGRESOS[2].nroSiniestro);
      setAltaSiniestro(INITIAL_INGRESOS[1].nroSiniestro);
      setPmiSiniestro(INITIAL_INGRESOS[0].nroSiniestro);
      setEcgMedicoId('m10');
      setRpMedicoId('m1');
      setPqMedicoId('m1');
      setAltaMedicoId('m1');
      setPmiMedicoId('m12');
      return;
    }

    fetchAllFromSupabase();

    // Suscripción en tiempo real entre todas las PCs
    const channel = supabase
      .channel('art-pro-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ingresos' }, fetchAllFromSupabase)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cirugias' }, fetchAllFromSupabase)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'controles_especialistas' }, fetchAllFromSupabase)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'medicos' }, fetchAllFromSupabase)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'configuracion' }, fetchAllFromSupabase)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchAllFromSupabase]);

  const findIngreso = (siniestro) =>
    ingresos.find((i) => i.nroSiniestro.trim().toLowerCase() === String(siniestro || '').trim().toLowerCase());

  const findMedico = (id) => medicos.find((m) => m.id === id);

  // Dashboard KPIs
  const kpis = useMemo(() => {
    const porArt = {};
    ingresos.forEach((i) => {
      porArt[i.art] = (porArt[i.art] || 0) + 1;
    });
    return {
      totalIngresos: ingresos.length,
      activos: ingresos.filter((i) => i.estado !== 'ALTA').length,
      cxAutorizadas: cirugias.filter((c) => c.estado === 'AUTORIZADA').length,
      cxPendientes: cirugias.filter((c) => c.estado === 'PENDIENTE').length,
      totalEspecialistas: especialistas.length,
      porArt: Object.entries(porArt).sort((a, b) => b[1] - a[1]),
    };
  }, [ingresos, cirugias, especialistas]);

  // --- CRUD INGRESOS ---
  const openNewIngreso = () => {
    setEditingIng(null);
    setIngForm(EMPTY_INGRESO);
    setShowIngModal(true);
  };

  const openEditIngreso = (item) => {
    setEditingIng(item.id);
    setIngForm(item);
    setShowIngModal(true);
  };

  const saveIngreso = async (e) => {
    e.preventDefault();
    if (!ingForm.nroSiniestro || !ingForm.apellidoNombre) {
      showToast('Completá al menos N° de Siniestro y Apellido y Nombre', 'error');
      return;
    }

    if (isSupabaseConfigured && supabase) {
      const payload = ingresoToDb(ingForm);
      if (editingIng) {
        const { error } = await supabase.from('ingresos').update(payload).eq('id', editingIng);
        if (error) return showToast(`Error: ${error.message}`, 'error');
        showToast('Ingreso actualizado en la nube');
      } else {
        const { error } = await supabase.from('ingresos').insert(payload);
        if (error) return showToast(`Error: ${error.message}`, 'error');
        showToast('Nuevo ingreso guardado en la nube');
      }
      await fetchAllFromSupabase();
    } else {
      if (editingIng) {
        setIngresos((prev) => prev.map((i) => (i.id === editingIng ? { ...ingForm, id: editingIng } : i)));
        showToast('Ingreso actualizado');
      } else {
        setIngresos((prev) => [{ ...ingForm, id: 'ing_' + Date.now() }, ...prev]);
        showToast('Nuevo ingreso cargado');
      }
    }
    setShowIngModal(false);
  };

  const deleteIngreso = async (id) => {
    if (!window.confirm('¿Eliminar este ingreso y sus registros vinculados?')) return;
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('ingresos').delete().eq('id', id);
      if (error) return showToast(`Error: ${error.message}`, 'error');
      showToast('Ingreso eliminado');
      fetchAllFromSupabase();
    } else {
      setIngresos((prev) => prev.filter((x) => x.id !== id));
    }
  };

  // --- CRUD CIRUGÍAS ---
  const saveCirugia = async (e) => {
    e.preventDefault();
    if (!cxForm.nroSiniestro || !cxForm.tipoCirugia) {
      showToast('Ingresá N° Siniestro y Tipo de Cirugía', 'error');
      return;
    }
    const ing = findIngreso(cxForm.nroSiniestro);
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('cirugias').insert(cirugiaToDb(cxForm, ing?.id));
      if (error) return showToast(`Error: ${error.message}`, 'error');
      showToast('Cirugía guardada en la nube');
      fetchAllFromSupabase();
    } else {
      setCirugias((prev) => [{ ...cxForm, id: 'cx_' + Date.now() }, ...prev]);
      showToast('Cirugía agregada');
    }
    setShowCxModal(false);
  };

  const updateCxEstado = async (id, nuevoEstado) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('cirugias').update({ estado_autorizacion: nuevoEstado }).eq('id', id);
      if (error) return showToast(`Error: ${error.message}`, 'error');
      fetchAllFromSupabase();
    } else {
      setCirugias((prev) => prev.map((c) => (c.id === id ? { ...c, estado: nuevoEstado } : c)));
    }
    showToast(`Estado actualizado a ${nuevoEstado}`);
  };

  const updateCxRealizada = async (id, val) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('cirugias').update({ cx_estado: val }).eq('id', id);
      if (error) return showToast(`Error: ${error.message}`, 'error');
      fetchAllFromSupabase();
    } else {
      setCirugias((prev) => prev.map((c) => (c.id === id ? { ...c, cxEstado: val } : c)));
    }
  };

  const triggerEcgFromSurgery = (cx) => {
    setEcgSiniestro(cx.nroSiniestro);
    setEcgForm((prev) => ({
      ...prev,
      fecha: new Date().toISOString().slice(0, 10),
      medicoTratante: cx.profesional || prev.medicoTratante,
      practicaIndicada: cx.tipoCirugia || prev.practicaIndicada,
    }));
    setActiveTab('ecg');
    showToast('ECG precargado con los datos de la cirugía autorizada');
  };

  const emitirEcgYRegistrarCardio = async () => {
    const ing = findIngreso(ecgSiniestro);
    if (!ing) {
      showToast('El N° de Siniestro no existe en la base de Ingresos', 'error');
      return;
    }
    const medicoCardio = findMedico(ecgMedicoId)?.nombre || 'DR. MORA';
    if (isSupabaseConfigured && supabase) {
      const { data: ctrl, error: errEsp } = await supabase
        .from('controles_especialistas')
        .insert({
          ingreso_id: ing.id,
          nro_siniestro: ing.nroSiniestro,
          especialidad: 'CARDIOLOGIA',
          fecha_atencion: ecgForm.fecha,
          profesional: medicoCardio,
          estado: 'REALIZADO',
          observaciones: `ECG Prequirúrgico — ${ecgForm.conclusion || 'Emitido'}`,
        })
        .select()
        .single();

      if (errEsp) return showToast(`Error: ${errEsp.message}`, 'error');

      await supabase.from('informes_ecg').insert({
        ingreso_id: ing.id,
        control_cardiologia_id: ctrl?.id || null,
        nro_siniestro: ing.nroSiniestro,
        fecha_informe: ecgForm.fecha,
        medico_tratante: ecgForm.medicoTratante,
        practica_indicada: ecgForm.practicaIndicada,
        aspectos_tecnicos_satisfactorios: ecgForm.tecnicosSatisfactorios,
        frecuencia: ecgForm.frecuencia,
        ritmo_sinusal: ecgForm.ritmoSinusal,
        ritmo_otro: ecgForm.ritmoOtro,
        pr_seg: ecgForm.pr,
        onda_p: ecgForm.ondaP,
        qrs_seg: ecgForm.qrs,
        qt_seg: ecgForm.qt,
        eje_qrs: ecgForm.ejeQrs,
        observaciones: ecgForm.observaciones,
        conclusion: ecgForm.conclusion,
        cardiologo_id: ecgMedicoId || null,
      });

      fetchAllFromSupabase();
    } else {
      setEspecialistas((prev) => [
        {
          id: 'esp_' + Date.now(),
          nroSiniestro: ing.nroSiniestro,
          especialidad: 'CARDIOLOGIA',
          fechaAtencion: ecgForm.fecha,
          profesional: medicoCardio,
          estado: 'REALIZADO',
          observaciones: `ECG Prequirúrgico — ${ecgForm.conclusion || 'Emitido'}`,
        },
        ...prev,
      ]);
    }
    showToast(`ECG guardado y cargado en Cardiología (${medicoCardio})`);
  };

  // --- CRUD ESPECIALISTAS ---
  const saveEspecialista = async (e) => {
    e.preventDefault();
    if (!espForm.nroSiniestro) return;
    const ing = findIngreso(espForm.nroSiniestro);
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('controles_especialistas').insert({
        ingreso_id: ing?.id || null,
        nro_siniestro: espForm.nroSiniestro,
        especialidad: espForm.especialidad,
        fecha_atencion: espForm.fechaAtencion,
        profesional: espForm.profesional,
        estado: espForm.estado,
        observaciones: espForm.observaciones,
      });
      if (error) return showToast(`Error: ${error.message}`, 'error');
      fetchAllFromSupabase();
    } else {
      setEspecialistas((prev) => [{ ...espForm, id: 'esp_' + Date.now() }, ...prev]);
    }
    setShowEspModal(false);
    showToast('Control cargado en Especialistas');
  };

  // --- IMPORTAR CSV NOMENCLADOR ---
  const handleImportNomenclador = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const parsed = parseCSVNomenclador(String(ev.target?.result || ''));
      if (parsed.length === 0) return showToast('No se pudieron leer códigos del CSV', 'error');

      if (isSupabaseConfigured && supabase) {
        const rows = parsed.map((p) => ({
          codigo_oyt: p.codigo,
          codigo_sistema: p.codigoSist,
          descripcion: p.descripcion,
          complejidad: p.complejidad,
        }));
        const { error } = await supabase.from('nomenclador_oyt').upsert(rows, { onConflict: 'codigo_oyt' });
        if (error) return showToast(`Error al subir CSV: ${error.message}`, 'error');
        fetchAllFromSupabase();
      } else {
        setNomenclador(parsed);
      }
      showToast(`Se importaron ${parsed.length} códigos del Nomenclador OYT`);
    };
    reader.readAsText(file);
  };

  // --- LOGO Y FIRMAS DIGITALES ---
  const handleFileToDataUrl = (file, callback) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => callback(String(ev.target?.result || ''));
    reader.readAsDataURL(file);
  };

  const saveLogo = async (url) => {
    setLogoUrl(url);
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('configuracion').upsert({ clave: 'logo_url', valor: url }, { onConflict: 'clave' });
      if (error) return showToast(`Error al guardar logo: ${error.message}`, 'error');
    }
    showToast('Logo guardado para todas las PCs');
  };

  const saveFirmaMedico = async (medicoId, url) => {
    setMedicos((prev) => prev.map((x) => (x.id === medicoId ? { ...x, firmaUrl: url } : x)));
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('medicos').update({ firma_url: url }).eq('id', medicoId);
      if (error) return showToast(`Error al guardar firma: ${error.message}`, 'error');
    }
    showToast('Firma guardada en la nube');
  };

  const addMedico = async (e) => {
    e.preventDefault();
    if (!newDoc.nombre.trim()) return;
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('medicos').insert({
        nombre_completo: newDoc.nombre.trim().toUpperCase(),
        especialidad: newDoc.especialidad,
        matricula: newDoc.matricula,
        firma_url: '',
      });
      if (error) return showToast(`Error: ${error.message}`, 'error');
      fetchAllFromSupabase();
    } else {
      setMedicos((prev) => [
        ...prev,
        { id: 'm_' + Date.now(), nombre: newDoc.nombre.toUpperCase(), especialidad: newDoc.especialidad, matricula: newDoc.matricula, firmaUrl: '' },
      ]);
    }
    setNewDoc({ nombre: '', especialidad: 'Traumatología y Ortopedia', matricula: '' });
    showToast('Profesional agregado');
  };

  // Vademécum -> RP y WhatsApp
  const addMedToRp = (med) => {
    const line = `• ${med.nombre} (${med.presentacion}) — ${med.posologia}`;
    setRpForm((prev) => ({
      ...prev,
      solicito: prev.solicito ? `${prev.solicito}\n${line}` : line,
    }));
  };

  const sendRpWhatsApp = () => {
    const ing = findIngreso(rpSiniestro);
    if (!ing?.telefono) {
      showToast('El paciente no tiene teléfono cargado en Ingresos', 'error');
      return;
    }
    const med = findMedico(rpMedicoId);
    const phone = limpiarTelefonoWhatsApp(ing.telefono);
    const text = `Hola ${ing.apellidoNombre}, te enviamos tu receta / pedido médico de *Policlínica San Rafael A.M.E.G.*\n\n*ART:* ${ing.art}\n*Siniestro:* ${ing.nroSiniestro}\n*Fecha:* ${formatFechaAR(rpForm.fecha)}\n\n*RP / INDICACIÓN:*\n${rpForm.solicito}\n\n*Diagnóstico:* ${rpForm.diagnostico || '-'}\n*Profesional:* ${med?.nombre || ''} (${med?.matricula || ''})`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
  };

  // Filtros
  const filteredIngresos = ingresos.filter((i) => {
    const q = searchIng.toLowerCase();
    return (
      !q ||
      i.nroSiniestro.toLowerCase().includes(q) ||
      i.apellidoNombre.toLowerCase().includes(q) ||
      i.dni.toLowerCase().includes(q) ||
      i.art.toLowerCase().includes(q)
    );
  });

  const filteredCirugias = cirugias.filter((c) => {
    const q = searchCx.toLowerCase();
    const ing = findIngreso(c.nroSiniestro);
    return (
      !q ||
      c.nroSiniestro.toLowerCase().includes(q) ||
      c.tipoCirugia.toLowerCase().includes(q) ||
      (ing?.apellidoNombre || '').toLowerCase().includes(q) ||
      (ing?.art || '').toLowerCase().includes(q)
    );
  });

  const filteredEspecialistas = especialistas.filter(
    (e) => espFilter === 'TODAS' || e.especialidad === espFilter
  );

  const filteredOyt = nomenclador
    .filter(
      (n) =>
        !oytQuery ||
        n.codigo.toLowerCase().includes(oytQuery.toLowerCase()) ||
        n.descripcion.toLowerCase().includes(oytQuery.toLowerCase())
    )
    .slice(0, 8);

  const filteredVad = vademecum.filter(
    (v) =>
      !vadQuery ||
      v.nombre.toLowerCase().includes(vadQuery.toLowerCase()) ||
      v.categoria.toLowerCase().includes(vadQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      {/* SIDEBAR */}
      <aside className="no-print w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
        <div className="p-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-sky-500/20 border border-sky-500/40 flex items-center justify-center font-black text-sky-400">
              AR
            </div>
            <div>
              <div className="font-bold text-sm text-white leading-tight">ART PRO</div>
              <div className="text-[11px] text-slate-400">Policlínica San Rafael</div>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] px-2 py-1 rounded bg-slate-950 border border-slate-800">
            <div className="flex items-center gap-1.5">
              <Database className={`w-3.5 h-3.5 ${isSupabaseConfigured ? 'text-emerald-400' : 'text-amber-400'}`} />
              <span className="text-slate-300">
                {isSupabaseConfigured ? 'Supabase En Vivo' : 'Modo Local'}
              </span>
            </div>
            {isSupabaseConfigured && (
              <button onClick={fetchAllFromSupabase} title="Refrescar datos" className="text-slate-400 hover:text-white">
                <RefreshCw className={`w-3.5 h-3.5 ${loadingDb ? 'animate-spin text-sky-400' : ''}`} />
              </button>
            )}
          </div>
        </div>

        <nav className="flex-1 p-2.5 space-y-1 overflow-y-auto">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  active
                    ? 'bg-sky-600 text-white shadow-lg shadow-sky-900/40'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800 text-[11px] text-slate-500 text-center">
          A.M.E.G. · Coordinación ART
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto p-6">
        {toast && (
          <div
            className={`no-print fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-xl border text-sm font-medium ${
              toast.type === 'error'
                ? 'bg-rose-950 border-rose-700 text-rose-100'
                : 'bg-emerald-950 border-emerald-700 text-emerald-100'
            }`}
          >
            {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            {toast.msg}
          </div>
        )}

        {/* ==================== DASHBOARD ==================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-white">Panel de Coordinación ART</h1>
                <p className="text-sm text-slate-400">Policlínica Privada de San Rafael — A.M.E.G.</p>
              </div>
              <button
                onClick={openNewIngreso}
                className="flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 rounded-lg text-sm font-semibold"
              >
                <Plus className="w-4 h-4" /> Nuevo Ingreso
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
                <div className="text-xs text-slate-400 uppercase font-semibold">Ingresos Totales</div>
                <div className="text-3xl font-black text-white mt-1">{kpis.totalIngresos}</div>
                <div className="text-xs text-sky-400 mt-1">{kpis.activos} activos en seguimiento</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
                <div className="text-xs text-slate-400 uppercase font-semibold">Cirugías Autorizadas</div>
                <div className="text-3xl font-black text-emerald-400 mt-1">{kpis.cxAutorizadas}</div>
                <div className="text-xs text-slate-400 mt-1">Listas para ECG / Quirófano</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
                <div className="text-xs text-slate-400 uppercase font-semibold">Cirugías Pendientes</div>
                <div className="text-3xl font-black text-amber-400 mt-1">{kpis.cxPendientes}</div>
                <div className="text-xs text-slate-400 mt-1">Esperando autorización ART</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
                <div className="text-xs text-slate-400 uppercase font-semibold">Turnos Especialistas</div>
                <div className="text-3xl font-black text-violet-400 mt-1">{kpis.totalEspecialistas}</div>
                <div className="text-xs text-slate-400 mt-1">Cardio, Clínica, Infecto, etc.</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <h2 className="text-base font-bold text-white mb-4">Pacientes por ART / Seguro</h2>
                {kpis.porArt.length === 0 ? (
                  <p className="text-xs text-slate-400">Todavía no hay ingresos cargados. Tocá "Nuevo Ingreso" para empezar.</p>
                ) : (
                  <div className="space-y-3">
                    {kpis.porArt.map(([art, count]) => (
                      <div key={art}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-semibold text-slate-200">{art}</span>
                          <span className="text-sky-400 font-bold">{count}</span>
                        </div>
                        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-sky-500 rounded-full"
                            style={{ width: `${Math.min(100, (count / Math.max(1, kpis.totalIngresos)) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <h2 className="text-base font-bold text-white mb-4">Accesos Rápidos</h2>
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => setActiveTab('cirugias')} className="p-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-left text-sm font-medium">
                    ✂️ Gestionar Cirugías
                  </button>
                  <button onClick={() => setActiveTab('ecg')} className="p-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-left text-sm font-medium">
                    ❤️ Emitir Informe ECG
                  </button>
                  <button onClick={() => setActiveTab('rp')} className="p-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-left text-sm font-medium">
                    💊 RP + Vademécum
                  </button>
                  <button onClick={() => setActiveTab('alta')} className="p-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-left text-sm font-medium">
                    ✅ Constancia Alta SRT
                  </button>
                  <button onClick={() => setActiveTab('pmi')} className="p-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-left text-sm font-medium">
                    📋 Parte Médico Ingreso
                  </button>
                  <button onClick={() => setActiveTab('firmas')} className="p-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-left text-sm font-medium">
                    ✍️ Subir Logo y Firmas
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== INGRESOS ==================== */}
        {activeTab === 'ingresos' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold text-white">Base de Ingresos (Llave Maestra por Siniestro)</h1>
                <p className="text-xs text-slate-400">Todos los campos operativos (sin SOBRE). Sincronizado en tiempo real entre todas las PCs.</p>
              </div>
              <button onClick={openNewIngreso} className="flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 rounded-lg text-sm font-semibold">
                <Plus className="w-4 h-4" /> Cargar Ingreso
              </button>
            </div>

            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                value={searchIng}
                onChange={(e) => setSearchIng(e.target.value)}
                placeholder="Buscar por Siniestro, DNI, Apellido o ART..."
                className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-800/80 text-slate-300 uppercase">
                  <tr>
                    <th className="p-3">N° Siniestro</th>
                    <th className="p-3">HC</th>
                    <th className="p-3">Apellido y Nombre</th>
                    <th className="p-3">DNI</th>
                    <th className="p-3">ART</th>
                    <th className="p-3">Teléfono</th>
                    <th className="p-3">Profesional</th>
                    <th className="p-3">Empresa</th>
                    <th className="p-3">Estado</th>
                    <th className="p-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredIngresos.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-800/40">
                      <td className="p-3 font-mono font-bold text-sky-400">{item.nroSiniestro}</td>
                      <td className="p-3">{item.hc}</td>
                      <td className="p-3 font-semibold text-white">{item.apellidoNombre}</td>
                      <td className="p-3">{item.dni}</td>
                      <td className="p-3"><span className="px-2 py-0.5 rounded bg-slate-800 text-slate-200">{item.art}</span></td>
                      <td className="p-3">{item.telefono}</td>
                      <td className="p-3">{item.profesional}</td>
                      <td className="p-3">{item.empresa}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">{item.estado}</span>
                      </td>
                      <td className="p-3 text-right space-x-2">
                        <button onClick={() => openEditIngreso(item)} className="text-sky-400 hover:text-sky-300" title="Editar">
                          <Edit3 className="w-4 h-4 inline" />
                        </button>
                        <button onClick={() => deleteIngreso(item.id)} className="text-rose-400 hover:text-rose-300" title="Eliminar">
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== CIRUGÍAS ==================== */}
        {activeTab === 'cirugias' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold text-white">Seguimiento de Cirugías & Nomenclador OYT 6ta Ed.</h1>
                <p className="text-xs text-slate-400">Cuando una cirugía pasa a AUTORIZADA, tocá "Generar ECG" para armar el informe y agendar Cardiología automáticamente.</p>
              </div>
              <div className="flex items-center gap-2">
                <label className="cursor-pointer flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-700">
                  <Upload className="w-4 h-4" /> Importar CSV Nomenclador ({nomenclador.length})
                  <input type="file" accept=".csv" onChange={handleImportNomenclador} className="hidden" />
                </label>
                <button
                  onClick={() => setShowCxModal(true)}
                  className="flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 rounded-lg text-sm font-semibold"
                >
                  <Plus className="w-4 h-4" /> Nueva Cirugía
                </button>
              </div>
            </div>

            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                value={searchCx}
                onChange={(e) => setSearchCx(e.target.value)}
                placeholder="Buscar por siniestro, paciente, práctica o ART..."
                className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white"
              />
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-800/80 text-slate-300 uppercase">
                  <tr>
                    <th className="p-3">Siniestro</th>
                    <th className="p-3">Paciente / ART</th>
                    <th className="p-3">Práctica (OYT 6ta)</th>
                    <th className="p-3">Cód / Sist / Comp</th>
                    <th className="p-3">Profesional</th>
                    <th className="p-3">Autorización</th>
                    <th className="p-3">Fecha CX</th>
                    <th className="p-3">Estado CX</th>
                    <th className="p-3">Arco C</th>
                    <th className="p-3 text-right">Acción ECG</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredCirugias.map((cx) => {
                    const ing = findIngreso(cx.nroSiniestro);
                    return (
                      <tr key={cx.id} className="hover:bg-slate-800/40">
                        <td className="p-3 font-mono font-bold text-sky-400">{cx.nroSiniestro}</td>
                        <td className="p-3">
                          <div className="font-semibold text-white">{ing?.apellidoNombre || 'No encontrado'}</div>
                          <div className="text-[11px] text-slate-400">{ing?.art || '—'} · DNI {ing?.dni || '—'}</div>
                        </td>
                        <td className="p-3 max-w-xs">{cx.tipoCirugia}</td>
                        <td className="p-3 whitespace-nowrap">
                          <div className="font-mono text-sky-300">{cx.codigo} / {cx.codigoSist}</div>
                          <div className="text-[10px] text-slate-400">{cx.complejidad}</div>
                        </td>
                        <td className="p-3">{cx.profesional}</td>
                        <td className="p-3">
                          <select
                            value={cx.estado}
                            onChange={(e) => updateCxEstado(cx.id, e.target.value)}
                            className={`px-2 py-1 rounded font-bold text-[11px] border-0 ${
                              cx.estado === 'AUTORIZADA'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : cx.estado === 'RECHAZADA'
                                ? 'bg-rose-500/20 text-rose-300'
                                : 'bg-amber-500/20 text-amber-300'
                            }`}
                          >
                            <option value="PENDIENTE" className="bg-slate-900 text-amber-300">PENDIENTE</option>
                            <option value="AUTORIZADA" className="bg-slate-900 text-emerald-300">AUTORIZADA</option>
                            <option value="RECHAZADA" className="bg-slate-900 text-rose-300">RECHAZADA</option>
                          </select>
                        </td>
                        <td className="p-3 whitespace-nowrap">{formatFechaAR(cx.fechaCx)} {cx.hora}</td>
                        <td className="p-3">
                          <select
                            value={cx.cxEstado}
                            onChange={(e) => updateCxRealizada(cx.id, e.target.value)}
                            className="bg-slate-800 text-slate-200 px-2 py-1 rounded text-[11px]"
                          >
                            <option value="NO REALIZADA">NO REALIZADA</option>
                            <option value="REALIZADA">REALIZADA</option>
                          </select>
                        </td>
                        <td className="p-3 font-bold">{cx.arcoC}</td>
                        <td className="p-3 text-right">
                          {cx.estado === 'AUTORIZADA' ? (
                            <button
                              onClick={() => triggerEcgFromSurgery(cx)}
                              className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1.5 rounded-lg text-[11px] font-bold"
                            >
                              <Activity className="w-3.5 h-3.5" /> Generar ECG
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-500">Esperando aut.</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== ECG ==================== */}
        {activeTab === 'ecg' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="no-print xl:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-400" /> Informe de Electrocardiograma
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400">N° de Siniestro</label>
                  <select value={ecgSiniestro} onChange={(e) => setEcgSiniestro(e.target.value)} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm">
                    <option value="">Seleccionar...</option>
                    {ingresos.map((i) => <option key={i.id} value={i.nroSiniestro}>{i.nroSiniestro} — {i.apellidoNombre}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400">Cardiólogo Firmante</label>
                  <select value={ecgMedicoId} onChange={(e) => setEcgMedicoId(e.target.value)} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm">
                    {medicos.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400">Fecha Informe</label>
                  <input type="date" value={ecgForm.fecha} onChange={(e) => setEcgForm({ ...ecgForm, fecha: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Médico Tratante</label>
                  <input value={ecgForm.medicoTratante} onChange={(e) => setEcgForm({ ...ecgForm, medicoTratante: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400">Práctica a Realizar / Cirugía Indicada</label>
                <textarea rows={2} value={ecgForm.practicaIndicada} onChange={(e) => setEcgForm({ ...ecgForm, practicaIndicada: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm" />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs text-slate-400">Frecuencia (/min)</label>
                  <input value={ecgForm.frecuencia} onChange={(e) => setEcgForm({ ...ecgForm, frecuencia: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-slate-400">PR (/s)</label>
                  <input value={ecgForm.pr} onChange={(e) => setEcgForm({ ...ecgForm, pr: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-slate-400">QRS (/s)</label>
                  <input value={ecgForm.qrs} onChange={(e) => setEcgForm({ ...ecgForm, qrs: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-slate-400">QT (/s)</label>
                  <input value={ecgForm.qt} onChange={(e) => setEcgForm({ ...ecgForm, qt: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Onda P</label>
                  <input value={ecgForm.ondaP} onChange={(e) => setEcgForm({ ...ecgForm, ondaP: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Eje QRS</label>
                  <input value={ecgForm.ejeQrs} onChange={(e) => setEcgForm({ ...ecgForm, ejeQrs: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-sm" />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400">Observaciones</label>
                <textarea rows={2} value={ecgForm.observaciones} onChange={(e) => setEcgForm({ ...ecgForm, observaciones: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm" />
              </div>

              <div>
                <label className="text-xs text-slate-400">Conclusión</label>
                <textarea rows={2} value={ecgForm.conclusion} onChange={(e) => setEcgForm({ ...ecgForm, conclusion: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm" />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={emitirEcgYRegistrarCardio}
                  className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-lg text-sm font-bold"
                >
                  <CheckCircle2 className="w-4 h-4" /> Guardar y Cargar en Cardiología
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white px-4 py-2.5 rounded-lg text-sm font-bold"
                >
                  <Printer className="w-4 h-4" /> Imprimir / PDF
                </button>
              </div>
            </div>

            <div className="xl:col-span-7">
              <DocumentECG ingreso={findIngreso(ecgSiniestro)} medico={findMedico(ecgMedicoId)} form={ecgForm} logoUrl={logoUrl} />
            </div>
          </div>
        )}

        {/* ==================== CONTROL ESPECIALISTAS ==================== */}
        {activeTab === 'especialistas' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold text-white">Control con Especialistas</h1>
                <p className="text-xs text-slate-400">Cardiología (vinculada a ECG), Infectología, Clínica Médica, Traumatología y más — todo unido por N° de Siniestro.</p>
              </div>
              <button onClick={() => setShowEspModal(true)} className="flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 rounded-lg text-sm font-semibold">
                <Plus className="w-4 h-4" /> Cargar Control
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {['TODAS', ...ESPECIALIDADES_LIST].map((esp) => (
                <button
                  key={esp}
                  onClick={() => setEspFilter(esp)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    espFilter === esp ? 'bg-sky-600 text-white' : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  {esp}
                </button>
              ))}
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-800/80 text-slate-300 uppercase">
                  <tr>
                    <th className="p-3">Especialidad</th>
                    <th className="p-3">Siniestro</th>
                    <th className="p-3">Apellido y Nombre</th>
                    <th className="p-3">ART / Seguro</th>
                    <th className="p-3">Fecha Atención</th>
                    <th className="p-3">DNI</th>
                    <th className="p-3">Profesional</th>
                    <th className="p-3">Estado</th>
                    <th className="p-3">Observaciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredEspecialistas.map((e) => {
                    const ing = findIngreso(e.nroSiniestro);
                    return (
                      <tr key={e.id} className="hover:bg-slate-800/40">
                        <td className="p-3 font-bold text-violet-300">{e.especialidad}</td>
                        <td className="p-3 font-mono font-bold text-sky-400">{e.nroSiniestro}</td>
                        <td className="p-3 font-semibold text-white">{ing?.apellidoNombre || '—'}</td>
                        <td className="p-3">{ing?.art || '—'}</td>
                        <td className="p-3">{formatFechaAR(e.fechaAtencion)}</td>
                        <td className="p-3">{ing?.dni || '—'}</td>
                        <td className="p-3 font-semibold">{e.profesional}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full font-bold ${e.estado === 'REALIZADO' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>
                            {e.estado}
                          </span>
                        </td>
                        <td className="p-3 text-slate-400">{e.observaciones}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== RP + VADEMÉCUM + WHATSAPP ==================== */}
        {activeTab === 'rp' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="no-print xl:col-span-5 space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                <h2 className="text-lg font-bold text-white">Generador de RP / Receta Médica</h2>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-400">Paciente (Siniestro)</label>
                    <select value={rpSiniestro} onChange={(e) => setRpSiniestro(e.target.value)} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-sm">
                      <option value="">Seleccionar...</option>
                      {ingresos.map((i) => <option key={i.id} value={i.nroSiniestro}>{i.nroSiniestro} — {i.apellidoNombre}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Profesional Firmante</label>
                    <select value={rpMedicoId} onChange={(e) => setRpMedicoId(e.target.value)} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-sm">
                      {medicos.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-400">Fecha</label>
                  <input type="date" value={rpForm.fecha} onChange={(e) => setRpForm({ ...rpForm, fecha: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm" />
                </div>

                <div>
                  <label className="text-xs text-slate-400">RP / Solicito (hacé clic en el Vademécum abajo para sumar rápido)</label>
                  <textarea rows={5} value={rpForm.solicito} onChange={(e) => setRpForm({ ...rpForm, solicito: e.target.value })} placeholder="Escribí la medicación, estudio o insumo..." className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm" />
                </div>

                <div>
                  <label className="text-xs text-slate-400">Diagnóstico</label>
                  <input value={rpForm.diagnostico} onChange={(e) => setRpForm({ ...rpForm, diagnostico: e.target.value })} placeholder="Ej: FX LE FORT III / Esguince de tobillo" className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm" />
                </div>

                <div className="flex gap-2 pt-2">
                  <button onClick={sendRpWhatsApp} className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-lg text-sm font-bold">
                    <Send className="w-4 h-4" /> Enviar por WhatsApp
                  </button>
                  <button onClick={() => window.print()} className="flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white px-4 py-2.5 rounded-lg text-sm font-bold">
                    <Printer className="w-4 h-4" /> Imprimir / PDF
                  </button>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-sky-400" /> Vademécum Rápido
                  </h3>
                  <input value={vadQuery} onChange={(e) => setVadQuery(e.target.value)} placeholder="Filtrar medicamento..." className="bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-xs" />
                </div>
                <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                  {filteredVad.map((med) => (
                    <button key={med.id} onClick={() => addMedToRp(med)} className="w-full text-left p-2 rounded-lg bg-slate-800/70 hover:bg-sky-900/40 border border-slate-700/60 transition">
                      <div className="flex justify-between text-xs font-bold text-white">
                        <span>{med.nombre}</span>
                        <span className="text-sky-400">+ Agregar</span>
                      </div>
                      <div className="text-[11px] text-slate-400">{med.presentacion} · {med.posologia}</div>
                    </button>
                  ))}
                </div>
                <div className="border-t border-slate-800 pt-2 grid grid-cols-3 gap-1.5">
                  <input placeholder="Nuevo medicamento" value={newMedVad.nombre} onChange={(e) => setNewMedVad({ ...newMedVad, nombre: e.target.value })} className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs" />
                  <input placeholder="Presentación" value={newMedVad.presentacion} onChange={(e) => setNewMedVad({ ...newMedVad, presentacion: e.target.value })} className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs" />
                  <button
                    onClick={() => {
                      if (!newMedVad.nombre) return;
                      setVademecum((prev) => [{ ...newMedVad, id: 'v_' + Date.now() }, ...prev]);
                      setNewMedVad({ nombre: '', presentacion: '', posologia: '', categoria: 'Analgésico' });
                      showToast('Agregado al Vademécum');
                    }}
                    className="bg-slate-700 hover:bg-slate-600 text-white rounded text-xs font-bold"
                  >
                    + Guardar
                  </button>
                </div>
              </div>
            </div>

            <div className="xl:col-span-7">
              <DocumentRP ingreso={findIngreso(rpSiniestro)} medico={findMedico(rpMedicoId)} form={rpForm} logoUrl={logoUrl} />
            </div>
          </div>
        )}

        {/* ==================== PROTOCOLO QUIRÚRGICO ==================== */}
        {activeTab === 'pq' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="no-print xl:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
              <h2 className="text-lg font-bold text-white">Protocolo Quirúrgico</h2>
              <div className="flex flex-wrap gap-1.5">
                {PLANTILLAS_PQ.map((pl) => (
                  <button
                    key={pl.id}
                    onClick={() => setPqForm((prev) => ({ ...prev, diagPre: pl.diagPre, diagPost: pl.diagPost, procedimiento: pl.procedimiento }))}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-sky-700 text-[11px] font-semibold border border-slate-700"
                  >
                    Plantilla: {pl.nombre}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-slate-400">Paciente (Siniestro)</label>
                  <select value={pqSiniestro} onChange={(e) => setPqSiniestro(e.target.value)} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-sm">
                    <option value="">Seleccionar...</option>
                    {ingresos.map((i) => <option key={i.id} value={i.nroSiniestro}>{i.nroSiniestro} — {i.apellidoNombre}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400">Cirujano</label>
                  <select value={pqMedicoId} onChange={(e) => setPqMedicoId(e.target.value)} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-sm">
                    {medicos.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400">1er Ayudante</label>
                  <input value={pqForm.ayudante1} onChange={(e) => setPqForm({ ...pqForm, ayudante1: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Anestesista</label>
                  <input value={pqForm.anestesista} onChange={(e) => setPqForm({ ...pqForm, anestesista: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Tipo Anestesia</label>
                  <input value={pqForm.tipoAnestesia} onChange={(e) => setPqForm({ ...pqForm, tipoAnestesia: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Fecha</label>
                  <input type="date" value={pqForm.fecha} onChange={(e) => setPqForm({ ...pqForm, fecha: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-400">Diagnóstico Preoperatorio</label>
                <input value={pqForm.diagPre} onChange={(e) => setPqForm({ ...pqForm, diagPre: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-xs text-slate-400">Diagnóstico Postoperatorio</label>
                <input value={pqForm.diagPost} onChange={(e) => setPqForm({ ...pqForm, diagPost: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-xs text-slate-400">Procedimiento Quirúrgico</label>
                <textarea rows={8} value={pqForm.procedimiento} onChange={(e) => setPqForm({ ...pqForm, procedimiento: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-xs font-mono" />
              </div>
              <button onClick={() => window.print()} className="w-full flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 text-white py-2.5 rounded-lg text-sm font-bold">
                <Printer className="w-4 h-4" /> Imprimir / Guardar Protocolo PDF
              </button>
            </div>
            <div className="xl:col-span-7">
              <DocumentPQ ingreso={findIngreso(pqSiniestro)} medico={findMedico(pqMedicoId)} form={pqForm} logoUrl={logoUrl} />
            </div>
          </div>
        )}

        {/* ==================== ALTA MÉDICA SRT ==================== */}
        {activeTab === 'alta' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="no-print xl:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
              <h2 className="text-lg font-bold text-white">Constancia de Alta Médica SRT</h2>
              <div>
                <label className="text-xs text-slate-400">N° de Siniestro</label>
                <select value={altaSiniestro} onChange={(e) => setAltaSiniestro(e.target.value)} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-sm">
                  <option value="">Seleccionar...</option>
                  {ingresos.map((i) => <option key={i.id} value={i.nroSiniestro}>{i.nroSiniestro} — {i.apellidoNombre}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-400">Médico Firmante</label>
                <select value={altaMedicoId} onChange={(e) => setAltaMedicoId(e.target.value)} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-sm">
                  {medicos.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-slate-400">Fecha de Alta</label>
                  <input type="date" value={altaForm.fechaAlta} onChange={(e) => setAltaForm({ ...altaForm, fechaAlta: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Retorno al Trabajo</label>
                  <input type="date" value={altaForm.fechaRetorno} onChange={(e) => setAltaForm({ ...altaForm, fechaRetorno: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-400">Secuelas Incapacitantes</label>
                <select value={altaForm.secuelas} onChange={(e) => setAltaForm({ ...altaForm, secuelas: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm">
                  <option value="NO">NO</option>
                  <option value="SI">SI</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-400">Diagnóstico / Resumen</label>
                <textarea rows={4} value={altaForm.resumen} onChange={(e) => setAltaForm({ ...altaForm, resumen: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <button onClick={() => window.print()} className="w-full flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 text-white py-2.5 rounded-lg text-sm font-bold">
                <Printer className="w-4 h-4" /> Imprimir / Guardar Alta SRT PDF
              </button>
            </div>
            <div className="xl:col-span-8">
              <DocumentSRT tipo="ALTA" ingreso={findIngreso(altaSiniestro)} medico={findMedico(altaMedicoId)} form={altaForm} />
            </div>
          </div>
        )}

        {/* ==================== PMI ==================== */}
        {activeTab === 'pmi' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="no-print xl:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
              <h2 className="text-lg font-bold text-white">Parte Médico de Ingreso (PMI)</h2>
              <div>
                <label className="text-xs text-slate-400">N° de Siniestro</label>
                <select value={pmiSiniestro} onChange={(e) => setPmiSiniestro(e.target.value)} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-sm">
                  <option value="">Seleccionar...</option>
                  {ingresos.map((i) => <option key={i.id} value={i.nroSiniestro}>{i.nroSiniestro} — {i.apellidoNombre}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-400">Médico Firmante</label>
                <select value={pmiMedicoId} onChange={(e) => setPmiMedicoId(e.target.value)} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-sm">
                  {medicos.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-400">Tipo de Contingencia</label>
                <select value={pmiForm.tipoContingencia} onChange={(e) => setPmiForm({ ...pmiForm, tipoContingencia: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm">
                  <option>Accidente de trabajo</option>
                  <option>Accidente in itinere</option>
                  <option>Enfermedad profesional</option>
                  <option>Intercurrencia</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-400">Motivo de Consulta</label>
                <textarea rows={3} value={pmiForm.motivoConsulta} onChange={(e) => setPmiForm({ ...pmiForm, motivoConsulta: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-xs text-slate-400">Diagnóstico</label>
                <input value={pmiForm.diagnostico} onChange={(e) => setPmiForm({ ...pmiForm, diagnostico: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-xs text-slate-400">Indicaciones / Tratamiento</label>
                <textarea rows={2} value={pmiForm.indicaciones} onChange={(e) => setPmiForm({ ...pmiForm, indicaciones: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-slate-400">Baja Laboral</label>
                  <select value={pmiForm.bajaLaboral} onChange={(e) => setPmiForm({ ...pmiForm, bajaLaboral: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm">
                    <option value="SI">SI</option>
                    <option value="NO">NO</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400">Próxima Revisión</label>
                  <input type="date" value={pmiForm.proximaRevision} onChange={(e) => setPmiForm({ ...pmiForm, proximaRevision: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
                </div>
              </div>
              <button onClick={() => window.print()} className="w-full flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 text-white py-2.5 rounded-lg text-sm font-bold">
                <Printer className="w-4 h-4" /> Imprimir / Guardar PMI PDF
              </button>
            </div>
            <div className="xl:col-span-8">
              <DocumentSRT tipo="PMI" ingreso={findIngreso(pmiSiniestro)} medico={findMedico(pmiMedicoId)} form={pmiForm} />
            </div>
          </div>
        )}

        {/* ==================== LOGO Y FIRMAS DIGITALES ==================== */}
        {activeTab === 'firmas' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-xl font-bold text-white">Logo Institucional y Firmas Digitales</h1>
              <p className="text-xs text-slate-400">Se guardan en Supabase y se comparten automáticamente en todas las PCs del equipo.</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-bold text-white">Logo de la Clínica</h2>
                <p className="text-xs text-slate-400">Aparece en el encabezado de RP, ECG y Protocolos Quirúrgicos.</p>
              </div>
              <div className="flex items-center gap-4">
                {logoUrl && (
                  <div className="bg-white p-2 rounded-lg">
                    <img src={logoUrl} alt="Logo" className="h-12 w-auto object-contain" />
                  </div>
                )}
                <label className="cursor-pointer flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 rounded-lg text-xs font-bold">
                  <Upload className="w-4 h-4" /> Subir Logo PNG
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileToDataUrl(e.target.files?.[0], saveLogo)}
                  />
                </label>
              </div>
            </div>

            <form onSubmit={addMedico} className="bg-slate-900 border border-slate-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
              <input placeholder="Nombre completo (ej: DR. PEREZ JUAN)" value={newDoc.nombre} onChange={(e) => setNewDoc({ ...newDoc, nombre: e.target.value })} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm" />
              <input placeholder="Especialidad" value={newDoc.especialidad} onChange={(e) => setNewDoc({ ...newDoc, especialidad: e.target.value })} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm" />
              <input placeholder="Matrícula (ej: M.P. 12345)" value={newDoc.matricula} onChange={(e) => setNewDoc({ ...newDoc, matricula: e.target.value })} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm" />
              <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-bold">+ Agregar Médico</button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {medicos.map((m) => (
                <div key={m.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-white">{m.nombre}</div>
                    <div className="text-xs text-slate-400">{m.especialidad} · {m.matricula}</div>
                  </div>
                  <div className="bg-white rounded-lg h-24 flex items-center justify-center p-2 border border-slate-700">
                    {m.firmaUrl ? (
                      <img src={m.firmaUrl} alt={m.nombre} className="max-h-20 w-auto object-contain signature-blend" />
                    ) : (
                      <span className="text-xs text-slate-400">Sin firma cargada</span>
                    )}
                  </div>
                  <label className="cursor-pointer text-center bg-slate-800 hover:bg-slate-700 text-sky-300 py-2 rounded-lg text-xs font-bold border border-slate-700">
                    Subir Firma PNG / JPG
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileToDataUrl(e.target.files?.[0], (url) => saveFirmaMedico(m.id, url))}
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* ==================== MODAL INGRESO ==================== */}
      {showIngModal && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={saveIngreso} className="bg-slate-900 border border-slate-700 rounded-xl max-w-4xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-white">{editingIng ? 'Editar Ingreso' : 'Nuevo Ingreso ART'}</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="text-slate-400">N° Siniestro *</label>
                <input required value={ingForm.nroSiniestro} onChange={(e) => setIngForm({ ...ingForm, nroSiniestro: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-slate-400">HC</label>
                <input value={ingForm.hc} onChange={(e) => setIngForm({ ...ingForm, hc: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-slate-400">DNI *</label>
                <input required value={ingForm.dni} onChange={(e) => setIngForm({ ...ingForm, dni: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-slate-400">Sexo</label>
                <select value={ingForm.sexo} onChange={(e) => setIngForm({ ...ingForm, sexo: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm">
                  <option value="M">M</option>
                  <option value="F">F</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="text-slate-400">Apellido y Nombre *</label>
                <input required value={ingForm.apellidoNombre} onChange={(e) => setIngForm({ ...ingForm, apellidoNombre: e.target.value.toUpperCase() })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-slate-400">ART</label>
                <select value={ingForm.art} onChange={(e) => setIngForm({ ...ingForm, art: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm">
                  {ARTS_LIST.map((a) => <option key={a}>{a}</option>)}
                </select>
              </div>
              <div>
                <label className="text-slate-400">Teléfono Móvil</label>
                <input value={ingForm.telefono} onChange={(e) => setIngForm({ ...ingForm, telefono: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-slate-400">Fecha Siniestro</label>
                <input type="date" value={ingForm.fechaSiniestro} onChange={(e) => setIngForm({ ...ingForm, fechaSiniestro: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-slate-400">Fecha Atención</label>
                <input type="date" value={ingForm.fechaAtencion} onChange={(e) => setIngForm({ ...ingForm, fechaAtencion: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-slate-400">Fecha Nacimiento</label>
                <input type="date" value={ingForm.fechaNac} onChange={(e) => setIngForm({ ...ingForm, fechaNac: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-slate-400">Externa / Interna</label>
                <select value={ingForm.externaInterna} onChange={(e) => setIngForm({ ...ingForm, externaInterna: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm">
                  <option value="INTERNA">INTERNA</option>
                  <option value="EXTERNA">EXTERNA</option>
                </select>
              </div>
              <div>
                <label className="text-slate-400">Profesional 1ra Atención</label>
                <input value={ingForm.profesional1ra} onChange={(e) => setIngForm({ ...ingForm, profesional1ra: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-slate-400">Derivación</label>
                <input value={ingForm.derivacion} onChange={(e) => setIngForm({ ...ingForm, derivacion: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-slate-400">Profesional Tratante</label>
                <input value={ingForm.profesional} onChange={(e) => setIngForm({ ...ingForm, profesional: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-slate-400">Estado</label>
                <select value={ingForm.estado} onChange={(e) => setIngForm({ ...ingForm, estado: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm">
                  <option>ACTIVO</option>
                  <option>EN TRATAMIENTO</option>
                  <option>CIRUGIA</option>
                  <option>ALTA</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="text-slate-400">Empresa</label>
                <input value={ingForm.empresa} onChange={(e) => setIngForm({ ...ingForm, empresa: e.target.value.toUpperCase() })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-slate-400">CUIT Empresa</label>
                <input value={ingForm.cuit} onChange={(e) => setIngForm({ ...ingForm, cuit: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-slate-400">Domicilio (Calle)</label>
                <input value={ingForm.domicilio} onChange={(e) => setIngForm({ ...ingForm, domicilio: e.target.value.toUpperCase() })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-slate-400">N°</label>
                <input value={ingForm.nro} onChange={(e) => setIngForm({ ...ingForm, nro: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-slate-400">Piso / Dpto</label>
                <div className="flex gap-1 mt-1">
                  <input placeholder="Piso" value={ingForm.piso} onChange={(e) => setIngForm({ ...ingForm, piso: e.target.value })} className="w-1/2 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
                  <input placeholder="Dpto" value={ingForm.dpto} onChange={(e) => setIngForm({ ...ingForm, dpto: e.target.value })} className="w-1/2 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
                </div>
              </div>
              <div>
                <label className="text-slate-400">Localidad</label>
                <input value={ingForm.localidad} onChange={(e) => setIngForm({ ...ingForm, localidad: e.target.value.toUpperCase() })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-slate-400">Provincia</label>
                <input value={ingForm.provincia} onChange={(e) => setIngForm({ ...ingForm, provincia: e.target.value.toUpperCase() })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div className="md:col-span-4">
                <label className="text-slate-400">Observación</label>
                <input value={ingForm.observacion} onChange={(e) => setIngForm({ ...ingForm, observacion: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button type="button" onClick={() => setShowIngModal(false)} className="px-4 py-2 rounded-lg bg-slate-800 text-sm">Cancelar</button>
              <button type="submit" className="px-5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold">Guardar</button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== MODAL CIRUGÍA ==================== */}
      {showCxModal && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <form onSubmit={saveCirugia} className="bg-slate-900 border border-slate-700 rounded-xl max-w-2xl w-full p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">Nueva Cirugía (Conectada a Nomenclador OYT)</h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-slate-400">Paciente (Siniestro) *</label>
                <select required value={cxForm.nroSiniestro} onChange={(e) => setCxForm({ ...cxForm, nroSiniestro: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-2 text-sm">
                  <option value="">Seleccionar...</option>
                  {ingresos.map((i) => <option key={i.id} value={i.nroSiniestro}>{i.nroSiniestro} — {i.apellidoNombre}</option>)}
                </select>
              </div>
              <div>
                <label className="text-slate-400">Profesional</label>
                <select value={cxForm.profesional} onChange={(e) => setCxForm({ ...cxForm, profesional: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-2 text-sm">
                  {medicos.map((m) => <option key={m.id} value={m.nombre}>{m.nombre}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400">Buscar en Nomenclador OYT 6ta Ed.</label>
              <input value={oytQuery} onChange={(e) => setOytQuery(e.target.value)} placeholder="Escribí código (ej: RO0703) o palabra (ej: rodilla, manguito)..." className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm" />
              {oytQuery && (
                <div className="mt-1 bg-slate-950 border border-slate-700 rounded max-h-36 overflow-y-auto divide-y divide-slate-800">
                  {filteredOyt.map((n) => (
                    <button
                      type="button"
                      key={n.codigo}
                      onClick={() => {
                        setCxForm({ ...cxForm, tipoCirugia: n.descripcion, codigo: n.codigo, codigoSist: n.codigoSist, complejidad: n.complejidad });
                        setOytQuery('');
                      }}
                      className="w-full text-left p-2 hover:bg-slate-800 text-xs"
                    >
                      <span className="font-mono font-bold text-sky-400">{n.codigo}</span> ({n.complejidad}) — {n.descripcion}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="text-xs text-slate-400">Práctica Seleccionada</label>
              <input required value={cxForm.tipoCirugia} onChange={(e) => setCxForm({ ...cxForm, tipoCirugia: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <label className="text-slate-400">Fecha CX</label>
                <input type="date" value={cxForm.fechaCx} onChange={(e) => setCxForm({ ...cxForm, fechaCx: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-slate-400">Hora</label>
                <input value={cxForm.hora} onChange={(e) => setCxForm({ ...cxForm, hora: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-slate-400">Arco en C</label>
                <select value={cxForm.arcoC} onChange={(e) => setCxForm({ ...cxForm, arcoC: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm">
                  <option value="NO">NO</option>
                  <option value="SI">SI</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button type="button" onClick={() => setShowCxModal(false)} className="px-4 py-2 rounded-lg bg-slate-800 text-sm">Cancelar</button>
              <button type="submit" className="px-5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold">Guardar Cirugía</button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== MODAL ESPECIALISTA ==================== */}
      {showEspModal && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <form onSubmit={saveEspecialista} className="bg-slate-900 border border-slate-700 rounded-xl max-w-lg w-full p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">Nuevo Control con Especialista</h2>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400">Paciente (Siniestro)</label>
                <select required value={espForm.nroSiniestro} onChange={(e) => setEspForm({ ...espForm, nroSiniestro: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-2 text-sm">
                  <option value="">Seleccionar...</option>
                  {ingresos.map((i) => <option key={i.id} value={i.nroSiniestro}>{i.nroSiniestro} — {i.apellidoNombre}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400">Especialidad</label>
                  <select value={espForm.especialidad} onChange={(e) => setEspForm({ ...espForm, especialidad: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-2 text-sm">
                    {ESPECIALIDADES_LIST.map((e) => <option key={e}>{e}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-slate-400">Fecha Atención</label>
                  <input type="date" value={espForm.fechaAtencion} onChange={(e) => setEspForm({ ...espForm, fechaAtencion: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="text-slate-400">Profesional</label>
                <select value={espForm.profesional} onChange={(e) => setEspForm({ ...espForm, profesional: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-2 text-sm">
                  {medicos.map((m) => <option key={m.id} value={m.nombre}>{m.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="text-slate-400">Observaciones</label>
                <input value={espForm.observaciones} onChange={(e) => setEspForm({ ...espForm, observaciones: e.target.value })} className="w-full mt-1 bg-slate-800 border border-slate-700 rounded px-2 py-2 text-sm" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button type="button" onClick={() => setShowEspModal(false)} className="px-4 py-2 rounded-lg bg-slate-800 text-sm">Cancelar</button>
              <button type="submit" className="px-5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold">Guardar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
