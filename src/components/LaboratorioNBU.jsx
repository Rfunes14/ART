import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { NBU_2012_CATALOG as initialNbuCatalog } from '../data/nbu2012Catalog';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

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

const normalizeCoyaDate = (rawDate) => {
  if (!rawDate) return new Date().toLocaleDateString('es-AR');
  const match = rawDate.trim().match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
  if (!match) return rawDate.trim();
  const day = match[1].padStart(2, '0');
  const month = match[2].padStart(2, '0');
  let year = match[3];
  if (year.length === 2) {
    year = Number(year) >= 70 ? `19${year}` : `20${year}`;
  }
  return `${day}/${month}/${year}`;
};

const cleanPatientName = (rawName) => {
  return rawName
    .replace(/\bNro\.?\s*Afil\/?Doc\b.*$/i, '')
    .replace(/\bNro\.?\s*Aut\.?\b.*$/i, '')
    .replace(/[^a-zA-ZÁÉÍÓÚÜÑáéíóúüñ\s.,'-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

const extractOrderedPageLines = (textItems) => {
  const validItems = textItems
    .filter((item) => item && typeof item.str === 'string' && item.str.trim().length > 0)
    .map((item) => ({
      str: item.str.trim(),
      x: item.transform ? item.transform[4] : 0,
      y: item.transform ? item.transform[5] : 0,
    }));

  const rows = [];
  const yTolerance = 3;

  for (const item of validItems) {
    let targetRow = rows.find((r) => Math.abs(r.y - item.y) <= yTolerance);
    if (!targetRow) {
      targetRow = { y: item.y, items: [] };
      rows.push(targetRow);
    }
    targetRow.items.push(item);
  }

  rows.sort((a, b) => b.y - a.y);

  return rows.map((row) => {
    const sorted = [...row.items].sort((a, b) => a.x - b.x);
    return sorted
      .map((it) => it.str)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
  });
};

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

  const finalizeRecord = (rec) => {
    const uniqueEstudios = Array.from(new Set(rec.estudiosRaw.map((e) => e.codigo)))
      .map((c) => rec.estudiosRaw.find((e) => e.codigo === c))
      .filter(Boolean);

    return {
      ...rec,
      estudios:
        uniqueEstudios.length > 0
          ? uniqueEstudios
          : [{ codigo: '660001', descripcion: 'ACTO BIOQUÍMICO', ub: 3.0 }],
    };
  };

  const parseCoyaText = (lines) => {
    const records = [];
    const pacienteLineRegex = /Paciente:\s*(.+?)\s+Nro\.?\s*Afil\/?Doc\s*[:.]?\s*([0-9]{7,8})/i;
    const fallbackDniRegex = /\b([0-9]{7,8})\b/;
    const dateRegex = /\b(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\b/;

    let currentRecord = null;
    let expectingDateOnNextLine = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      if (/^Subtotal\b/i.test(line) || /^Per[ií]odo\b/i.test(line)) {
        if (currentRecord && currentRecord.dni) {
          records.push(finalizeRecord(currentRecord));
          currentRecord = null;
        }
        expectingDateOnNextLine = false;
        continue;
      }

      const pacMatch = line.match(pacienteLineRegex);
      if (pacMatch) {
        if (currentRecord && currentRecord.dni) {
          records.push(finalizeRecord(currentRecord));
        }

        const detectedPaciente = cleanPatientName(pacMatch[1]) || 'PACIENTE S/D';
        const detectedDni = pacMatch[2].trim();

        const sameLineDate = line.match(dateRegex);
        const nextLineDate = !sameLineDate && i + 1 < lines.length ? lines[i + 1].match(dateRegex) : null;
        const nextTwoLineDate =
          !sameLineDate && !nextLineDate && i + 2 < lines.length ? lines[i + 2].match(dateRegex) : null;

        const rawDate = (sameLineDate || nextLineDate || nextTwoLineDate)?.[1] || '';

        currentRecord = {
          id: `${detectedDni}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          dni: detectedDni,
          paciente: detectedPaciente,
          fecha: normalizeCoyaDate(rawDate),
          protocolo: 'S/N',
          estudiosRaw: [],
          art: 'PROVINCIA ART',
          siniestro: '',
          autorizacion: '',
          matched: false,
        };
        expectingDateOnNextLine = !sameLineDate;
        continue;
      }

      if (currentRecord) {
        if (expectingDateOnNextLine) {
          const dtMatch = line.match(dateRegex);
          if (dtMatch) {
            currentRecord.fecha = normalizeCoyaDate(dtMatch[1]);
            expectingDateOnNextLine = false;
          }
        }

        const codeMatches = line.match(/\b(66[0-9]{4}|[0-9]{3,5})\b/g);
        if (codeMatches) {
          codeMatches.forEach((code) => {
            if (String(code) === String(currentRecord.dni)) return;
            const foundInCatalog = catalog.find((item) => String(item.codigo) === String(code));
            if (foundInCatalog) {
              currentRecord.estudiosRaw.push(foundInCatalog);
            }
          });
        }
      } else {
        const dniMatch = line.match(fallbackDniRegex);
        if (
          dniMatch &&
          !/cuit/i.test(line) &&
          !/bioqu[ií]mico/i.test(line) &&
          !/per[ií]odo/i.test(line)
        ) {
          const detectedDni = dniMatch[1];
          const prevLine = i > 0 ? cleanPatientName(lines[i - 1]) : '';
          const nextLine = i + 1 < lines.length ? lines[i + 1].match(dateRegex) : null;

          currentRecord = {
            id: `${detectedDni}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            dni: detectedDni,
            paciente: prevLine || 'PACIENTE S/D',
            fecha: normalizeCoyaDate(nextLine ? nextLine[1] : ''),
            protocolo: 'S/N',
            estudiosRaw: [],
            art: 'PROVINCIA ART',
            siniestro: '',
            autorizacion: '',
            matched: false,
          };
        }
      }
    }

    if (currentRecord && currentRecord.dni) {
      records.push(finalizeRecord(currentRecord));
    }

    return records;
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
        const match = ingresosData?.find(
          (ing) => String(ing.dni || '').trim() === String(record.dni).trim()
        );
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

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      notify('error', 'El archivo cargado debe ser un documento PDF válido.');
      return;
    }

    try {
      setLoading(true);
      setLoadingMessage('Leyendo capas de texto y posiciones del reporte PDF COYA...');
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const allOrderedLines = [];

      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        const pageLines = extractOrderedPageLines(textContent.items);
        allOrderedLines.push(...pageLines);
      }

      setLoadingMessage('Extrayendo pacientes, DNIs, fechas y prácticas NBU...');
      const parsedData = parseCoyaText(allOrderedLines);
      if (parsedData.length === 0) {
        notify('error', 'No se pudieron identificar registros compatibles con el formato COYA.');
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

  const handleRecordChange = (id, field, value) => {
    setExtractedRecords((prev) =>
      prev.map((rec) => (rec.id === id ? { ...rec, [field]: value } : rec))
    );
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

    const csvContent =
      '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `ART_PRO_v4.20_Laboratorio_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    notify('success', 'Planilla CSV exportada correctamente.');
  };

  const handleEditCatalogItem = (item) => {
    setEditingCode(item.codigo);
    setEditFormData({ ...item });
  };

  const handleSaveCatalogItem = () => {
    setCatalog((prev) =>
      prev.map((c) =>
        c.codigo === editingCode
          ? { ...editFormData, ub: parseFloat(editFormData.ub) || 0 }
          : c
      )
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
    setCatalog((prev) => [
      ...prev,
      { ...editFormData, ub: parseFloat(editFormData.ub) || 0 },
    ]);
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
    return catalog.filter(
      (c) => String(c.codigo).includes(q) || c.descripcion.toLowerCase().includes(q)
    );
  }, [catalog, catalogSearch]);

  return (
    <div
      className={`space-y-5 ${
        darkMode ? 'text-slate-100' : 'text-[#0E1424]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight">
            Laboratorio NBU (Super Usuario)
          </h1>
          <p className="text-xs opacity-75">
            Carga de PDF COYA Sistemas, cruce por DNI con Ingresos, N° de Siniestro, autorización Provincia ART y catálogo NBU 2012.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setActiveTab(activeTab === 'procesamiento' ? 'catalogo' : 'procesamiento')
            }
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border border-black/10 bg-white text-[#0E1424] hover:bg-slate-50"
          >
            <Database className="w-3.5 h-3.5" />
            {activeTab === 'procesamiento' ? 'Catálogo NBU 2012' : 'Volver a Liquidación'}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleFileUpload}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-[#3D5AFE] text-white hover:bg-[#324be0] disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            {loading ? 'Procesando...' : 'Subir PDF Laboratorio'}
          </button>

          <button
            type="button"
            onClick={exportToCSV}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border border-black/10 bg-white text-[#0E1424] hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar CSV
          </button>
        </div>
      </div>

      {statusMessage.text && (
        <div
          className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-medium border ${
            statusMessage.type === 'error'
              ? 'bg-rose-50 text-rose-700 border-rose-200'
              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMessage.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusMessage({ type: '', text: '' })}
            aria-label="Cerrar aviso"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {loading && (
        <div className="px-4 py-3 rounded-xl text-xs font-medium bg-indigo-50 text-indigo-800 border border-indigo-200">
          {loadingMessage}
        </div>
      )}

      {activeTab === 'procesamiento' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[240px] max-w-md">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Buscar por DNI, paciente, siniestro o autorización..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-black/10 bg-[#F1F4FA] text-[#0E1424]"
              />
            </div>

            <div className="flex items-center gap-4 text-xs">
              <span>
                Órdenes: <strong>{extractedRecords.length}</strong>
              </span>
              <span>
                Vinculados:{' '}
                <strong>{extractedRecords.filter((r) => r.matched).length}</strong>
              </span>
            </div>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="p-10 text-center rounded-2xl border border-dashed border-black/15">
              <FileSpreadsheet className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm font-semibold">Sin órdenes de laboratorio cargadas</p>
              <p className="text-xs opacity-70 mt-1">
                Subí el PDF del laboratorio para cruzar DNIs, asignar ART, siniestros y autorizaciones.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-black/10 bg-white text-[#0E1424]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-black/10 bg-slate-50">
                    <th className="py-2.5 px-3 font-semibold text-center">Estado</th>
                    <th className="py-2.5 px-3 font-semibold">DNI / Fecha</th>
                    <th className="py-2.5 px-3 font-semibold">Apellido y Nombre</th>
                    <th className="py-2.5 px-3 font-semibold">ART</th>
                    <th className="py-2.5 px-3 font-semibold">N° Siniestro</th>
                    <th className="py-2.5 px-3 font-semibold">N° Aut. Provincia</th>
                    <th className="py-2.5 px-3 font-semibold">Prácticas NBU</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/10">
                  {filteredRecords.map((rec) => (
                    <tr key={rec.id} className="align-top hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 text-center">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            rec.matched
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {rec.matched ? 'Ingresos' : 'Cargar'}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="font-mono font-semibold">{rec.dni}</div>
                        <div className="text-[11px] opacity-70">{rec.fecha}</div>
                      </td>

                      <td className="py-2.5 px-3 min-w-[180px]">
                        <input
                          type="text"
                          value={rec.paciente}
                          onChange={(e) =>
                            handleRecordChange(rec.id, 'paciente', e.target.value)
                          }
                          placeholder="Apellido y Nombre"
                          className="w-full px-2 py-1 text-xs font-semibold rounded border border-black/10 bg-transparent"
                        />
                      </td>

                      <td className="py-2.5 px-3">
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

                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={rec.siniestro}
                          onChange={(e) =>
                            handleRecordChange(rec.id, 'siniestro', e.target.value)
                          }
                          placeholder="N° Siniestro"
                          className="w-28 px-2 py-1 text-xs font-mono rounded border border-black/10 bg-[#F1F4FA]"
                        />
                      </td>

                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={rec.autorizacion}
                          onChange={(e) =>
                            handleRecordChange(rec.id, 'autorizacion', e.target.value)
                          }
                          placeholder="Aut. Provincia"
                          className="w-28 px-2 py-1 text-xs font-mono rounded border border-black/10 bg-[#F1F4FA]"
                        />
                      </td>

                      <td className="py-2.5 px-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {rec.estudios.map((est, idx) => (
                            <span
                              key={`${rec.id}-${est.codigo}-${idx}`}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 border border-black/10 text-[11px]"
                              title={est.descripcion}
                            >
                              <strong>{est.codigo}</strong> ({est.ub} UB)
                              <button
                                type="button"
                                onClick={() => removeStudyFromRecord(rec.id, idx)}
                                className="text-rose-500 hover:text-rose-700"
                                aria-label={`Quitar código ${est.codigo}`}
                              >
                                ×
                              </button>
                            </span>
                          ))}

                          <select
                            defaultValue=""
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
        <div className="space-y-4 rounded-2xl border border-black/10 bg-white text-[#0E1424] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              value={catalogSearch}
              onChange={(e) => setCatalogSearch(e.target.value)}
              placeholder="Buscar código o determinación en catálogo NBU 2012..."
              className="w-full max-w-md px-3 py-1.5 text-xs rounded-xl border border-black/10 bg-[#F1F4FA]"
            />

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={editFormData.codigo}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, codigo: e.target.value })
                }
                placeholder="Código"
                className="w-24 px-2.5 py-1.5 text-xs rounded-xl border border-black/10 bg-[#F1F4FA]"
              />
              <input
                type="text"
                value={editFormData.descripcion}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, descripcion: e.target.value })
                }
                placeholder="Descripción"
                className="w-56 px-2.5 py-1.5 text-xs rounded-xl border border-black/10 bg-[#F1F4FA]"
              />
              <input
                type="number"
                step="0.05"
                value={editFormData.ub}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, ub: e.target.value })
                }
                placeholder="UB"
                className="w-20 px-2.5 py-1.5 text-xs rounded-xl border border-black/10 bg-[#F1F4FA]"
              />
              {editingCode ? (
                <button
                  type="button"
                  onClick={handleSaveCatalogItem}
                  className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-emerald-600 text-white"
                >
                  Guardar
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleAddNewCatalogItem}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#3D5AFE] text-white"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Agregar
                </button>
              )}
            </div>
          </div>

          <div className="max-h-[420px] overflow-y-auto border border-black/10 rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-slate-50 border-b border-black/10">
                <tr>
                  <th className="py-2 px-3">Código</th>
                  <th className="py-2 px-3">Determinación</th>
                  <th className="py-2 px-3">UB</th>
                  <th className="py-2 px-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {filteredCatalog.map((item) => (
                  <tr key={item.codigo}>
                    <td className="py-2 px-3 font-mono font-semibold">{item.codigo}</td>
                    <td className="py-2 px-3">{item.descripcion}</td>
                    <td className="py-2 px-3">{item.ub}</td>
                    <td className="py-2 px-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => handleEditCatalogItem(item)}
                        className="text-indigo-600 hover:underline"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setCatalog((prev) =>
                            prev.filter((c) => c.codigo !== item.codigo)
                          )
                        }
                        className="text-rose-600 hover:text-rose-800 inline-flex items-center"
                        aria-label={`Eliminar código ${item.codigo}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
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
