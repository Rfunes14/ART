import React, { useState, useEffect, useMemo, useRef } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  Upload, Search, FileSpreadsheet, Edit3, Save, CheckCircle,
  AlertTriangle, RefreshCw, Layers, Database, X, Plus
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { NBU_2012_CATALOG as initialNbuCatalog } from '../data/nbu2012Catalog';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

const ARANCELES_DEFAULT = [
  { art: 'ANDINA ART', valorNbu: 1530.0, reqAut: false },
  { art: 'PROVINCIA ART', valorNbu: 1502.4, reqAut: true },
  { art: 'LA SEGUNDA ART', valorNbu: 1950.0, reqAut: false },
  { art: 'LA SEGUNDA SEGUROS', valorNbu: 1950.0, reqAut: false },
  { art: 'PREVENCIÓN ART', valorNbu: 1166.45, reqAut: false },
  { art: 'SANCOR SEGUROS', valorNbu: 1166.45, reqAut: false },
  { art: 'ASOCIART', valorNbu: 1718.95, reqAut: false },
];

export default function LaboratorioNBU({ darkMode = false, showToast = null }) {
  const [activeTab, setActiveTab] = useState('procesamiento');
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

  const [extractedRecords, setExtractedRecords] = useState([]);
  const [searchFilter, setSearchFilter] = useState('');
  const fileInputRef = useRef(null);

  const [catalog, setCatalog] = useState(() => {
    try {
      const saved = localStorage.getItem('artpro_nbu_catalog_v420');
      return saved ? JSON.parse(saved) : initialNbuCatalog;
    } catch {
      return initialNbuCatalog;
    }
  });
  const [catalogSearch, setCatalogSearch] = useState('');
  const [editingCode, setEditingCode] = useState(null);
  const [editFormData, setEditFormData] = useState({ codigo: '', descripcion: '', ub: 0 });

  useEffect(() => {
    try {
      localStorage.setItem('artpro_nbu_catalog_v420', JSON.stringify(catalog));
    } catch {}
  }, [catalog]);

  const notify = (type, text) => {
    if (typeof showToast === 'function') {
      showToast(text, type === 'error' ? 'error' : 'info');
    }
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage({ type: '', text: '' }), 6000);
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      notify('error', 'El archivo cargado debe ser un documento PDF válido.');
      return;
    }

    try {
      setLoading(true);
      setLoadingMessage('Leyendo capas de texto del reporte PDF COYA...');
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const fullTextLines = [];

      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        const rawItems = (textContent.items || []).filter((it) => it && String(it.str || '').trim().length > 0);
        // Agrupar por coordenada Y (tolerancia 4px) y ordenar de izquierda a derecha (X)
        const rowsMap = new Map();
        rawItems.forEach((it) => {
          const tr = it.transform || [1, 0, 0, 1, 0, 0];
          const x = tr[4] || 0;
          const y = Math.round((tr[5] || 0) / 4) * 4;
          if (!rowsMap.has(y)) rowsMap.set(y, []);
          rowsMap.get(y).push({ x, str: String(it.str || '').trim() });
        });
        const sortedYs = Array.from(rowsMap.keys()).sort((a, b) => b - a);
        sortedYs.forEach((y) => {
          const rowItems = rowsMap.get(y).sort((a, b) => a.x - b.x);
          const joined = rowItems.map((r) => r.str).join(' ').replace(/\s+/g, ' ').trim();
          if (joined) fullTextLines.push(joined);
        });
      }

      setLoadingMessage('Extrayendo DNIs, fechas y prácticas NBU...');
      const parsedData = parseCoyaText(fullTextLines);

      if (parsedData.length === 0) {
        notify('error', 'No se pudieron identificar registros compatibles con el formato COYA. Verificá que el PDF tenga texto seleccionable (no escaneado como imagen) o revisá el encabezado Paciente / Nro. Afil/Doc.');
        return;
      }

      setLoadingMessage('Cruzando registros con la tabla ingresos de ART PRO...');
      const enrichedData = await matchWithSupabaseIngresos(parsedData);
      setExtractedRecords(enrichedData);
      notify('success', `Se procesaron ${enrichedData.length} órdenes del PDF.`);
    } catch (error) {
      console.error('Error al procesar PDF:', error);
      notify('error', `Error durante la lectura del PDF: ${error.message}`);
    } finally {
      setLoading(false);
      setLoadingMessage('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const parseCoyaText = (lines) => {
    const records = [];
    const dateRegex = /^\b(\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4})\b$/;
    const code6Regex = /^\b(66\d{4})\b$/;
    const dni78Regex = /^\b(\d{7,8})\b$/;
    const noiseRegex = /^(paciente:?|nro\.?\s*afil\s*\/?\s*doc:?|nro\.?\s*aut\.?\s*:?|subtotal|total\s*os|precio\s*os|an[aá]lisis|c[oó]digo|fecha|planilla\s*detalle\s*\(montos\)|laboratorios?\s*coya\s*sistemas|profesional\s*responsable:?|bioqu[ií]mico\s*laboratorio\s*-\s*c[oó]digo:?|per[ií]odo:?|art\s*ameg|otros|usuario:\s*admin|licencia:.*|p[aá]gina\s*\d+\s*de\s*\d+|lunes,.*|\$|[\d\s]+,\d{2}|\/)$/i;

    let current = null;
    let expectPatientName = false;
    let expectDni = false;
    let expectAut = false;

    const flushCurrent = () => {
      if (!current) return;
      if (!current.dni && current.estudiosRaw.length === 0) {
        current = null;
        return;
      }
      if (!current.dni) current.dni = '00000000';
      records.push(finalizeRecord(current));
      current = null;
    };

    const cleanName = (s) =>
      String(s || '')
        .replace(/^paciente\s*[:\-]?\s*/i, '')
        .replace(/[^A-ZÁÉÍÓÚÜÑ\s,.-]/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .toUpperCase();

    for (let i = 0; i < lines.length; i++) {
      const rawLine = String(lines[i] || '').trim();
      if (!rawLine) continue;

      // 1. Detectar "Paciente:" (con o sin nombre pegado, incluso si viene Nro. Afil/Doc en la misma línea)
      if (/paciente\s*[:\-]?/i.test(rawLine)) {
        flushCurrent();
        const inlineDniMatch = rawLine.match(/(?:nro\.?\s*afil\s*\/?\s*doc|dni)[:.\s]*(\d{7,8})/i);
        const inlineAutMatch = rawLine.match(/nro\.?\s*aut\.?[:.\s]*([A-Z0-9\-]+)/i);
        const inlineName = cleanName(rawLine.replace(/nro\.?\s*afil.*$/i, ''));
        current = {
          id: `coya-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          dni: inlineDniMatch ? inlineDniMatch[1] : '',
          paciente: inlineName && !noiseRegex.test(inlineName) ? inlineName : '',
          fecha: new Date().toLocaleDateString('es-AR'),
          protocolo: 'COYA',
          estudiosRaw: [],
          art: 'PROVINCIA ART',
          siniestro: '',
          autorizacion: inlineAutMatch ? inlineAutMatch[1] : '',
          matched: false,
        };
        expectPatientName = !current.paciente;
        expectDni = false;
        expectAut = false;
        continue;
      }

      if (!current) {
        // Fallback si el PDF trae "Nro. Afil/Doc" sin "Paciente:"
        const inlineDoc = rawLine.match(/(?:Nro\.?\s*Afil\s*\/?\s*Doc|DNI)[:.\s]*([0-9]{7,8})\b/i);
        if (inlineDoc && !rawLine.toLowerCase().includes('cuit')) {
          current = {
            id: `coya-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
            dni: inlineDoc[1],
            paciente: 'PACIENTE S/D',
            fecha: new Date().toLocaleDateString('es-AR'),
            protocolo: 'COYA',
            estudiosRaw: [],
            art: 'PROVINCIA ART',
            siniestro: '',
            autorizacion: '',
            matched: false,
          };
        }
        continue;
      }

      // 2. Etiquetas de DNI / Autorización
      if (/nro\.?\s*afil\s*\/?\s*doc/i.test(rawLine)) {
        const m = rawLine.match(/(\d{7,8})/);
        if (m) {
          current.dni = m[1];
          expectDni = false;
        } else {
          expectDni = true;
        }
        expectPatientName = false;
        continue;
      }

      if (/nro\.?\s*aut/i.test(rawLine)) {
        const m = rawLine.match(/([A-Z0-9\-]+)\s*$/i);
        if (m && m[1].toLowerCase() !== 'aut.' && m[1].toLowerCase() !== 'aut') {
          current.autorizacion = m[1];
          expectAut = false;
        } else {
          expectAut = true;
        }
        continue;
      }

      if (expectDni) {
        const m = rawLine.match(dni78Regex);
        if (m) {
          current.dni = m[1];
          expectDni = false;
          continue;
        }
      }

      if (expectAut) {
        if (/^[A-Z0-9\-]+$/i.test(rawLine)) {
          current.autorizacion = rawLine;
        }
        expectAut = false;
        continue;
      }

      // 3. Capturar nombre del paciente (puede venir en 1 o 2 líneas, ej "Conejo Mabel" / "Mairela")
      if (expectPatientName) {
        if (/nro\.?\s*afil/i.test(rawLine)) {
          expectPatientName = false;
          expectDni = true;
          continue;
        }
        const cand = cleanName(rawLine);
        if (cand && !noiseRegex.test(cand) && !code6Regex.test(cand) && !dateRegex.test(cand)) {
          current.paciente = current.paciente ? `${current.paciente} ${cand}` : cand;
          continue;
        }
        expectPatientName = false;
      }

      // 4. Fecha
      const dMatch = rawLine.match(dateRegex);
      if (dMatch) {
        current.fecha = dMatch[1];
        continue;
      }

      // 5. Código NBU (66xxxx)
      const cMatch = rawLine.match(code6Regex);
      if (cMatch) {
        const code = cMatch[1];
        const foundInCatalog = catalog.find((item) => String(item.codigo) === String(code));
        current.estudiosRaw.push(foundInCatalog || { codigo: code, descripcion: `PRÁCTICA ${code}`, ub: 1.0 });
        continue;
      }

      // 6. Ignorar ruido y montos
      if (noiseRegex.test(rawLine)) continue;
    }

    flushCurrent();
    return records;
  };

  const finalizeRecord = (rec) => {
    const uniqueEstudios = Array.from(new Set(rec.estudiosRaw.map((e) => e.codigo)))
      .map((c) => rec.estudiosRaw.find((e) => e.codigo === c));
    return {
      ...rec,
      estudios: uniqueEstudios.length > 0 ? uniqueEstudios : [{ codigo: '660001', descripcion: 'ACTO BIOQUÍMICO', ub: 3.0 }],
    };
  };

  const matchWithSupabaseIngresos = async (records) => {
    if (!isSupabaseConfigured || !supabase) return records;
    const dnis = records.map((r) => r.dni).filter(Boolean);
    if (dnis.length === 0) return records;

    try {
      const { data: ingresosData, error } = await supabase
        .from('ingresos')
        .select('id, dni, apellido_nombre, art, nro_siniestro')
        .in('dni', dnis);

      if (error) throw error;

      return records.map((record) => {
        const normDni = (v) => String(v || '').replace(/\D/g, '').replace(/^0+/, '');
          const match = ingresosData?.find((ing) => normDni(ing.dni) === normDni(record.dni));
        if (match) {
          return {
            ...record,
            matched: true,
            paciente: match.apellido_nombre || record.paciente,
            art: match.art ? String(match.art).toUpperCase() : record.art,
            siniestro: match.nro_siniestro || record.siniestro,
          };
        }
        return record;
      });
    } catch (err) {
      console.warn('Cruce Supabase con advertencia:', err.message);
      return records;
    }
  };

  const handleRecordChange = (id, field, value) => {
    setExtractedRecords((prev) => prev.map((rec) => (rec.id === id ? { ...rec, [field]: value } : rec)));
  };

  const removeStudyFromRecord = (recordId, codeIndex) => {
    setExtractedRecords((prev) =>
      prev.map((rec) => {
        if (rec.id === recordId) {
          const nextEstudios = [...rec.estudios];
          nextEstudios.splice(codeIndex, 1);
          return { ...rec, estudios: nextEstudios };
        }
        return rec;
      })
    );
  };

  const addStudyToRecord = (recordId, codeToAdd) => {
    const item = catalog.find((c) => String(c.codigo) === String(codeToAdd));
    if (!item) return;

    setExtractedRecords((prev) =>
      prev.map((rec) => {
        if (rec.id === recordId) {
          if (rec.estudios.some((e) => String(e.codigo) === String(item.codigo))) return rec;
          return { ...rec, estudios: [...rec.estudios, item] };
        }
        return rec;
      })
    );
  };

  const exportToCSV = () => {
    if (extractedRecords.length === 0) {
      notify('error', 'No hay registros cargados para exportar.');
      return;
    }

    const headers = [
      'Nro. Siniestro',
      'DNI',
      'Apellido y Nombre',
      'ART',
      'Fecha',
      'Nro. Autorizacion Provincia ART',
      'Codigo NBU',
      'Determinacion',
      'Unidades NBU',
      'Match Ingresos',
    ];

    const rows = [];
    extractedRecords.forEach((rec) => {
      rec.estudios.forEach((est) => {
        rows.push([
          `"${rec.siniestro || ''}"`,
          `"${rec.dni}"`,
          `"${rec.paciente}"`,
          `"${rec.art || 'PROVINCIA ART'}"`,
          `"${rec.fecha}"`,
          `"${rec.autorizacion || ''}"`,
          `"${est.codigo}"`,
          `"${est.descripcion}"`,
          `"${est.ub}"`,
          `"${rec.matched ? 'SI' : 'NO'}"`,
        ]);
      });
    });

    const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `ART_PRO_v4.20_Laboratorio_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify('success', 'Planilla CSV exportada correctamente.');
  };

  const handleEditCatalogItem = (item) => {
    setEditingCode(item.codigo);
    setEditFormData({ ...item });
  };

  const handleSaveCatalogItem = () => {
    setCatalog((prev) =>
      prev.map((c) => (c.codigo === editingCode ? { ...editFormData, ub: parseFloat(editFormData.ub) || 0 } : c))
    );
    setEditingCode(null);
    notify('success', `Código NBU ${editingCode} actualizado.`);
  };

  const handleAddNewCatalogItem = () => {
    if (!editFormData.codigo || !editFormData.descripcion) {
      notify('error', 'Código y descripción son obligatorios.');
      return;
    }
    if (catalog.some((c) => String(c.codigo) === String(editFormData.codigo))) {
      notify('error', 'El código ya existe en el catálogo.');
      return;
    }
    setCatalog((prev) => [...prev, { ...editFormData, ub: parseFloat(editFormData.ub) || 0 }]);
    setEditFormData({ codigo: '', descripcion: '', ub: 0 });
    notify('success', 'Práctica agregada al catálogo NBU 2012.');
  };

  const filteredRecords = useMemo(() => {
    const q = searchFilter.toLowerCase();
    return extractedRecords.filter(
      (r) =>
        r.dni.toLowerCase().includes(q) ||
        r.paciente.toLowerCase().includes(q) ||
        r.siniestro.toLowerCase().includes(q) ||
        r.autorizacion.toLowerCase().includes(q)
    );
  }, [extractedRecords, searchFilter]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.toLowerCase();
    return catalog.filter((c) => String(c.codigo).includes(q) || c.descripcion.toLowerCase().includes(q));
  }, [catalog, catalogSearch]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
            Laboratorio NBU (Super Usuario)
          </h1>
          <p className="text-xs text-zinc-500">
            Carga de PDF COYA Sistemas, cruce por DNI con Ingresos, N° de Siniestro, autorización Provincia ART y catálogo NBU 2012.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTab(activeTab === 'procesamiento' ? 'catalogo' : 'procesamiento')}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border border-black/10 bg-white text-[#0E1424] hover:bg-slate-50"
          >
            <Database className="w-4 h-4 text-[#3D5AFE]" />
            {activeTab === 'procesamiento' ? 'Catálogo NBU 2012' : 'Volver a Liquidación'}
          </button>

          <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".pdf" className="hidden" />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-[#3D5AFE] text-white hover:bg-[#324be0] disabled:opacity-50"
          >
            <Upload className="w-4 h-4" />
            {loading ? 'Procesando...' : 'Subir PDF Laboratorio'}
          </button>

          <button
            type="button"
            onClick={exportToCSV}
            disabled={extractedRecords.length === 0}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-[#0E1424] text-white hover:bg-zinc-800 disabled:opacity-40"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            Exportar CSV
          </button>
        </div>
      </div>

      {statusMessage.text && (
        <div
          className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between ${
            statusMessage.type === 'error'
              ? 'bg-rose-500/10 text-rose-600 border border-rose-500/20'
              : 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
          }`}
        >
          <span>{statusMessage.text}</span>
          <button type="button" onClick={() => setStatusMessage({ type: '', text: '' })}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {loading && (
        <div className="p-3 rounded-xl bg-[#3D5AFE]/10 text-xs font-semibold flex items-center gap-2 text-[#3D5AFE]">
          <RefreshCw className="w-4 h-4 animate-spin" />
          <span>{loadingMessage}</span>
        </div>
      )}

      {activeTab === 'procesamiento' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl border border-black/[0.06] bg-white">
            <div className="relative flex-1 min-w-[260px]">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Buscar por DNI, paciente, siniestro o autorización..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-black/10 bg-[#F1F4FA]"
              />
            </div>
            <div className="flex items-center gap-4 text-xs text-zinc-600">
              <span>Órdenes: <strong>{extractedRecords.length}</strong></span>
              <span>Vinculados: <strong className="text-emerald-600">{extractedRecords.filter((r) => r.matched).length}</strong></span>
            </div>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="p-12 text-center rounded-2xl border border-dashed border-black/15 bg-white">
              <Layers className="w-9 h-9 text-zinc-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-zinc-700">Sin órdenes de laboratorio cargadas</p>
              <p className="text-xs text-zinc-400 mt-1">Subí el PDF del laboratorio para cruzar DNIs, asignar ART, siniestros y autorizaciones.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-black/[0.06] bg-white">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F1F4FA] text-[11px] uppercase text-zinc-600">
                  <tr>
                    <th className="p-3">Estado</th>
                    <th className="p-3">DNI / Fecha</th>
                    <th className="p-3">Apellido y Nombre</th>
                    <th className="p-3">ART</th>
                    <th className="p-3">N° Siniestro</th>
                    <th className="p-3">N° Aut. Provincia</th>
                    <th className="p-3">Prácticas NBU</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.05]">
                  {filteredRecords.map((rec) => (
                    <tr key={rec.id} className="hover:bg-black/[0.02]">
                      <td className="p-3">
                        {rec.matched ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-700">
                            <CheckCircle className="w-3 h-3" /> Ingresos
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-700">
                            <AlertTriangle className="w-3 h-3" /> Cargar
                          </span>
                        )}
                      </td>
                      <td className="p-3 font-mono">
                        <div>{rec.dni}</div>
                        <div className="text-[10px] text-zinc-400">{rec.fecha}</div>
                      </td>
                      <td className="p-3">
                        <input
                          type="text"
                          value={rec.paciente}
                          onChange={(e) => handleRecordChange(rec.id, 'paciente', e.target.value)}
                          className="w-full px-2 py-1 text-xs font-semibold rounded border border-black/10 bg-transparent"
                        />
                      </td>
                      <td className="p-3">
                        <select
                          value={rec.art}
                          onChange={(e) => handleRecordChange(rec.id, 'art', e.target.value)}
                          className="px-2 py-1 text-xs rounded border border-black/10 bg-[#F1F4FA]"
                        >
                          {ARANCELES_DEFAULT.map((a) => (
                            <option key={a.art} value={a.art}>
                              {a.art} (${a.valorNbu})
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3">
                        <input
                          type="text"
                          value={rec.siniestro}
                          onChange={(e) => handleRecordChange(rec.id, 'siniestro', e.target.value)}
                          placeholder="N° Siniestro"
                          className="w-28 px-2 py-1 text-xs font-mono rounded border border-black/10 bg-[#F1F4FA]"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="text"
                          value={rec.autorizacion}
                          onChange={(e) => handleRecordChange(rec.id, 'autorizacion', e.target.value)}
                          placeholder="Aut. Provincia"
                          className="w-28 px-2 py-1 text-xs font-mono rounded border border-black/10 bg-[#F1F4FA]"
                        />
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1 items-center">
                          {rec.estudios.map((est, idx) => (
                            <span
                              key={`${est.codigo}-${idx}`}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F1F4FA] text-[10px] font-medium"
                              title={`${est.descripcion} (${est.ub} UB)`}
                            >
                              <strong>{est.codigo}</strong> ({est.ub} UB)
                              <button type="button" onClick={() => removeStudyFromRecord(rec.id, idx)} className="text-rose-500">
                                ×
                              </button>
                            </span>
                          ))}
                          <select
                            onChange={(e) => {
                              if (e.target.value) {
                                addStudyToRecord(rec.id, e.target.value);
                                e.target.value = '';
                              }
                            }}
                            className="text-[10px] px-1.5 py-0.5 rounded border border-dashed border-black/20 bg-white"
                          >
                            <option value="">+ Código</option>
                            {catalog.slice(0, 60).map((c) => (
                              <option key={c.codigo} value={c.codigo}>
                                {c.codigo} - {c.descripcion.slice(0, 24)}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4 rounded-2xl border border-black/[0.06] bg-white p-5">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Código NBU"
              value={editFormData.codigo}
              onChange={(e) => setEditFormData({ ...editFormData, codigo: e.target.value })}
              className="px-3 py-1.5 text-xs rounded-xl border border-black/10 bg-[#F1F4FA]"
            />
            <input
              type="text"
              placeholder="Descripción"
              value={editFormData.descripcion}
              onChange={(e) => setEditFormData({ ...editFormData, descripcion: e.target.value })}
              className="px-3 py-1.5 text-xs rounded-xl border border-black/10 bg-[#F1F4FA]"
            />
            <input
              type="number"
              step="0.5"
              placeholder="Unidades UB"
              value={editFormData.ub}
              onChange={(e) => setEditFormData({ ...editFormData, ub: e.target.value })}
              className="px-3 py-1.5 text-xs rounded-xl border border-black/10 bg-[#F1F4FA]"
            />
            <button
              type="button"
              onClick={handleAddNewCatalogItem}
              className="flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#3D5AFE] text-white"
            >
              <Plus className="w-4 h-4" /> Agregar Práctica
            </button>
          </div>

          <input
            type="text"
            placeholder="Filtrar catálogo NBU 2012 por código o nombre..."
            value={catalogSearch}
            onChange={(e) => setCatalogSearch(e.target.value)}
            className="w-full max-w-md px-3 py-1.5 text-xs rounded-xl border border-black/10 bg-[#F1F4FA]"
          />

          <div className="overflow-x-auto max-h-[480px]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F1F4FA] text-[11px] uppercase text-zinc-600 sticky top-0">
                <tr>
                  <th className="p-2.5">Código</th>
                  <th className="p-2.5">Descripción</th>
                  <th className="p-2.5">Unidades (UB)</th>
                  <th className="p-2.5 text-right">Editar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05]">
                {filteredCatalog.map((item) => (
                  <tr key={item.codigo}>
                    {editingCode === item.codigo ? (
                      <>
                        <td className="p-2 font-mono font-semibold">{item.codigo}</td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={editFormData.descripcion}
                            onChange={(e) => setEditFormData({ ...editFormData, descripcion: e.target.value })}
                            className="w-full px-2 py-1 text-xs rounded border border-black/15"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            step="0.5"
                            value={editFormData.ub}
                            onChange={(e) => setEditFormData({ ...editFormData, ub: e.target.value })}
                            className="w-20 px-2 py-1 text-xs rounded border border-black/15"
                          />
                        </td>
                        <td className="p-2 text-right">
                          <button type="button" onClick={handleSaveCatalogItem} className="text-emerald-600 p-1">
                            <Save className="w-4 h-4" />
                          </button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="p-2 font-mono font-semibold">{item.codigo}</td>
                        <td className="p-2">{item.descripcion}</td>
                        <td className="p-2 font-mono">{item.ub} UB</td>
                        <td className="p-2 text-right">
                          <button type="button" onClick={() => handleEditCatalogItem(item)} className="text-zinc-500 hover:text-[#3D5AFE] p-1">
                            <Edit3 className="w-4 h-4" />
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
