import React, { useState, useRef } from 'react';
import { FileUp, X, Trash2, CheckCircle2, AlertCircle, Sparkles, Loader2, Eye } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { createWorker } from 'tesseract.js';
import { normalizeArtKey } from '../data/artLogos';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const MAX_FILES = 10;

function parseDateARToISO(raw) {
  if (!raw) return '';
  const m = String(raw).match(/(\d{1,2})\s*[\/\-\.]\s*(\d{1,2})\s*[\/\-\.]\s*(20\d{2}|19\d{2})/);
  if (!m) return '';
  const dd = m[1].padStart(2, '0');
  const mm = m[2].padStart(2, '0');
  const yyyy = m[3];
  return `${yyyy}-${mm}-${dd}`;
}

function matchArtCatalog(rawArt, artCatalog = []) {
  const cleaned = String(rawArt || '').trim().toUpperCase();
  if (!cleaned) return artCatalog[0]?.nombre || 'PROVINCIA ART';
  const norm = normalizeArtKey(cleaned);
  const exact = artCatalog.find((a) => normalizeArtKey(a.nombre) === norm);
  if (exact) return exact.nombre;
  if (norm.includes('PROVINCIA')) {
    const p = artCatalog.find((a) => normalizeArtKey(a.nombre).includes('PROVINCIA'));
    if (p) return p.nombre;
  }
  if (norm.includes('PREVENCION')) {
    const p = artCatalog.find((a) => normalizeArtKey(a.nombre).includes('PREVENCION'));
    if (p) return p.nombre;
  }
  if (norm.includes('SEGUNDA')) {
    const p = artCatalog.find((a) => normalizeArtKey(a.nombre).includes('SEGUNDA'));
    if (p) return p.nombre;
  }
  if (norm.includes('ANDINA')) {
    const p = artCatalog.find((a) => normalizeArtKey(a.nombre).includes('ANDINA'));
    if (p) return p.nombre;
  }
  if (norm.includes('COLONIA')) {
    const p = artCatalog.find((a) => normalizeArtKey(a.nombre).includes('COLONIA'));
    if (p) return p.nombre;
  }
  if (norm.includes('ASOCIART')) {
    const p = artCatalog.find((a) => normalizeArtKey(a.nombre).includes('ASOCIART'));
    if (p) return p.nombre;
  }
  if (norm.includes('SANCOR')) {
    const p = artCatalog.find((a) => normalizeArtKey(a.nombre).includes('SANCOR'));
    if (p) return p.nombre;
  }
  if (norm.includes('CRISTOBAL')) {
    const p = artCatalog.find((a) => normalizeArtKey(a.nombre).includes('CRISTOBAL'));
    if (p) return p.nombre;
  }
  const partial = artCatalog.find(
    (a) => normalizeArtKey(a.nombre).includes(norm) || norm.includes(normalizeArtKey(a.nombre))
  );
  return partial ? partial.nombre : cleaned;
}

function cleanFieldLine(str, stopRegex) {
  let out = String(str || '').replace(/[|_]+/g, ' ').trim();
  if (stopRegex) out = out.split(stopRegex)[0];
  return out.replace(/^[:\-\s]+|[:\-\s]+$/g, '').trim();
}

/**
 * Extrae todos los campos del PMI de Policlínica San Rafael A.M.E.G.
 * a partir del texto reconocido por OCR en memoria.
 */
function parsePmiOcrText(rawText, fileName, artCatalog = []) {
  const text = String(rawText || '').replace(/\r/g, '\n');
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  // 1. HC manuscrita en la esquina superior derecha (o etiquetada HC)
  let hc = '';
  const hcLabeled = text.match(/\bH\.?\s*C\.?\s*[:\-]?\s*(\d{4,8})\b/i);
  if (hcLabeled) {
    hc = hcLabeled[1];
  } else {
    // Priorizar primeras líneas (esquina superior derecha) y descartar teléfonos (260...) o años (2024-2026)
    const topLines = [...lines.slice(0, 5), ...lines.slice(-4)];
    for (const ln of topLines) {
      const candidates = ln.match(/\b(\d{4,8})\b/g) || [];
      for (const c of candidates) {
        if (/^(260|201\d|202\d|30708657|4433333|4420523|5600)/.test(c)) continue;
        hc = c;
        break;
      }
      if (hc) break;
    }
  }

  // 2. N° de Siniestro (ubicado debajo del nombre de la ART en el encabezado)
  let nroSiniestro = '';
  const sinMatch = text.match(/(?:N[°ºo\.]?\s*(?:DE\s*)?SINIESTRO|SINIESTRO)\s*[:\-]?\s*([A-Z0-9\-\/\.]{3,24})/i);
  if (sinMatch) {
    nroSiniestro = sinMatch[1].replace(/\.+$/, '').trim();
  } else {
    const artLineIdx = lines.findIndex((l) => /PROVINCIA|PREVENCION|SEGUNDA|ANDINA|COLONIA|ASOCIART|SANCOR|CRISTOBAL|ART/i.test(l));
    if (artLineIdx >= 0 && lines[artLineIdx + 1]) {
      const mBelowArt = lines[artLineIdx + 1].match(/\b([A-Z0-9\-\/]{4,22})\b/i);
      if (mBelowArt && !/CONSTANCIA|PARTE|M[ÉE]DICO|DATOS|TRABAJADOR|INGRESO/i.test(mBelowArt[1])) {
        nroSiniestro = mBelowArt[1];
      }
    }
    if (!nroSiniestro) {
      const sinLineIdx = lines.findIndex((l) => /SINIESTRO/i.test(l));
      if (sinLineIdx >= 0 && lines[sinLineIdx + 1]) {
        const mNext = lines[sinLineIdx + 1].match(/\b(\d{4,12}[A-Z0-9\-\/]*)\b/i);
        if (mNext) nroSiniestro = mNext[1];
      }
    }
  }

  // 3. ART / Compañía de Seguros
  let rawArt = '';
  const artHeaderBlock = lines.slice(0, 10).join(' ');
  const artMatch =
    artHeaderBlock.match(/ART\s+PROVINCIA|PROVINCIA\s+ART|PREVENCION\s+ART|ART\s+PREVENCION|LA\s+SEGUNDA\s+ART|LA\s+SEGUNDA\s+SEGUROS|ANDINA\s+ART|COLONIA\s+SUIZA\s+ART|ASOCIART|SANCOR\s+SEGUROS|SAN\s+CRISTOBAL/i) ||
    text.match(/ART\s+PROVINCIA|PROVINCIA\s+ART|PREVENCION\s+ART|LA\s+SEGUNDA|ANDINA\s+ART|COLONIA\s+SUIZA|ASOCIART|SANCOR|SAN\s+CRISTOBAL/i);
  if (artMatch) rawArt = artMatch[0];
  const art = matchArtCatalog(rawArt, artCatalog);

  // 4. Apellido y Nombre
  let apellidoNombre = '';
  const nameInline = text.match(/Apellido\s*y\s*Nombre\s*[:\-]?\s*([A-ZÁÉÍÓÚÑ\s]{4,60})/i);
  if (nameInline && cleanFieldLine(nameInline[1], /CUIT|DNI|Sexo|Fecha/i).length >= 4) {
    apellidoNombre = cleanFieldLine(nameInline[1], /CUIT|DNI|Sexo|Fecha/i).toUpperCase();
  } else {
    const nameIdx = lines.findIndex((l) => /Apellido\s*y\s*Nombre/i.test(l));
    if (nameIdx >= 0 && lines[nameIdx + 1]) {
      const cand = cleanFieldLine(lines[nameIdx + 1], /CUIT|DNI|Sexo|Fecha/i);
      if (!/CUIT|DNI|Fecha/i.test(cand) && cand.length >= 4) {
        apellidoNombre = cand.toUpperCase();
      }
    }
  }

  // 5. DNI / CUIT del trabajador (excluir el CUIT del prestador 30-70865732-4)
  let dni = '';
  const textWithoutPrestador = text.replace(/30[\-\s]?70865732[\-\s]?4/g, '');
  const dniMatch =
    textWithoutPrestador.match(/(?:CUIT\s*\/?\s*DNI|CUIL\s*\/?\s*DNI|DNI)\s*(?:N[°ºo\.]?)?\s*[:\-]?\s*([\d\.\-]{7,14})/i) ||
    textWithoutPrestador.match(/\b(\d{2}\.\d{3}\.\d{3})\b/);
  if (dniMatch) {
    dni = dniMatch[1].replace(/\D/g, '');
    if (dni.length === 11) dni = dni.slice(2, 10); // Si leyó CUIL, extraer los 8 dígitos del DNI
  }

  // 6. Fecha de Nacimiento
  let fechaNac = '';
  const nacInline = text.match(/Fecha\s*de\s*Nacimiento\s*[:\-]?\s*(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{4})/i);
  if (nacInline) {
    fechaNac = parseDateARToISO(nacInline[1]);
  } else {
    const nacIdx = lines.findIndex((l) => /Fecha\s*de\s*Nacimiento/i.test(l));
    if (nacIdx >= 0 && lines[nacIdx + 1]) {
      fechaNac = parseDateARToISO(lines[nacIdx + 1]);
    }
  }

  // 7. Calle y Nro (en bloque DATOS DEL TRABAJADOR, antes de DATOS DEL EMPLEADOR)
  const workerSection = text.split(/DATOS\s+DEL\s+EMPLEADOR/i)[0] || text;
  let domicilio = '';
  let nro = '';
  const calleMatch = workerSection.match(/\bCalle\s*[:\-]?\s*([A-ZÁÉÍÓÚÑ0-9\s\.]{2,45})/i);
  if (calleMatch) {
    domicilio = cleanFieldLine(calleMatch[1], /Nro|Piso|Dpto|Localidad/i).toUpperCase();
  }
  const nroMatch = workerSection.match(/\bNro\.?\s*[:\-]?\s*(\d{1,6})/i);
  if (nroMatch) nro = nroMatch[1].trim();

  // 8. Localidad
  let localidad = 'SAN RAFAEL';
  const locMatch = workerSection.match(/\bLocalidad\s*[:\-]?\s*([A-ZÁÉÍÓÚÑ\.\s]{2,30})/i);
  if (locMatch) {
    const rawLoc = cleanFieldLine(locMatch[1], /Provincia|CP|Tel/i).toUpperCase();
    if (rawLoc === 'SR' || rawLoc === 'S.R.' || rawLoc === 'S R') {
      localidad = 'SAN RAFAEL';
    } else if (rawLoc.length >= 2) {
      localidad = rawLoc;
    }
  }

  // 9. Teléfono Móvil (excluir el fijo de AMEG 260-4433333)
  let telefono = '';
  const cleanPhoneText = workerSection.replace(/260[\)\-\s]*4433333/g, '');
  const telMatch =
    cleanPhoneText.match(/Tel\.?\s*M[óo]vil\s*[:\-]?\s*([\d\s\-]{8,16})/i) ||
    cleanPhoneText.match(/\b(260\d{7}|262\d{7}|261\d{7})\b/);
  if (telMatch) {
    telefono = telMatch[1].replace(/\D/g, '');
  }

  // 10. Nombre de la Empresa
  let empresa = '';
  const empSection = text.split(/DATOS\s+DEL\s+EMPLEADOR/i)[1]?.split(/DATOS\s+DEL\s+PRESTADOR/i)[0] || text;
  const empInline = empSection.match(/Nombre\s*de\s*la\s*Empresa\s*[:\-]?\s*([^\n]{2,60})/i);
  if (empInline && cleanFieldLine(empInline[1], /CUIT|Domicilio/i).length >= 2) {
    empresa = cleanFieldLine(empInline[1], /CUIT|Domicilio/i).toUpperCase();
  } else {
    const empLines = empSection.split('\n').map((l) => l.trim()).filter(Boolean);
    const empIdx = empLines.findIndex((l) => /Nombre\s*de\s*la\s*Empresa/i.test(l));
    if (empIdx >= 0 && empLines[empIdx + 1] && !/CUIT|Domicilio|Nombre\s*del/i.test(empLines[empIdx + 1])) {
      empresa = cleanFieldLine(empLines[empIdx + 1], /CUIT|Domicilio/i).toUpperCase();
    }
  }

  // 11. Fechas de Siniestro y Atención
  const consultaSection = text.split(/DESCRIPCI[ÓO]N\s+DEL\s+MOTIVO/i)[1] || text;
  const allConsultaDates = [...consultaSection.matchAll(/\b(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]20\d{2})\b/g)].map(
    (m) => parseDateARToISO(m[1])
  );
  const fechaSiniestro = allConsultaDates[0] || '';
  const fechaAtencion = allConsultaDates[1] || allConsultaDates[0] || new Date().toISOString().slice(0, 10);

  // 12. Médico firmante (del sello al final abajo del documento)
  let profesional = '';
  const bottomText = lines.slice(Math.max(0, lines.length - 14)).join('\n');
  const medBottomMatch = bottomText.match(/(?:DR\.?|DRA\.?)\s+[A-ZÁÉÍÓÚÑ]{2,25}(?:\s+[A-ZÁÉÍÓÚÑ\.]{2,25}){1,3}/i);
  const medAnyMatch = text.match(/(?:DR\.?|DRA\.?)\s+[A-ZÁÉÍÓÚÑ]{2,25}(?:\s+[A-ZÁÉÍÓÚÑ\.]{2,25}){1,3}/i);
  const chosenMed = medBottomMatch || medAnyMatch;
  if (chosenMed) {
    profesional = chosenMed[0].replace(/\s+/g, ' ').trim().toUpperCase();
  }

  return {
    sourceFileName: fileName,
    nroSiniestro,
    hc,
    telefono,
    telFijo: '',
    dni,
    apellidoNombre,
    sexo: 'M',
    art,
    fechaSiniestro,
    fechaAtencion,
    profesional1ra: profesional,
    derivacion: 'TRAUMATOLOGIA',
    profesional,
    externaInterna: 'INTERNA',
    observacion: `PMI escaneado (${fileName})`,
    estado: 'ACTIVO',
    empresa,
    cuit: '',
    fechaNac,
    domicilio,
    nro,
    piso: '-',
    dpto: '-',
    localidad,
    provincia: 'MENDOZA',
    cp: '5600',
  };
}

/**
 * Renderiza la página 1 del PDF en un canvas temporal en memoria y ejecuta OCR en español.
 * Luego limpia el canvas y descarta el archivo de memoria (no guarda PDF en ningún lado).
 */
async function ocrPdfFileInMemory(file, ocrWorker) {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  let fullText = '';

  const totalPages = Math.min(pdf.numPages || 1, 2);
  for (let p = 1; p <= totalPages; p++) {
    const page = await pdf.getPage(p);
    // Primero intentar extraer texto nativo si lo tuviera
    try {
      const txtContent = await page.getTextContent();
      const nativeStr = (txtContent?.items || []).map((it) => it.str || '').join(' ');
      if (nativeStr.trim().length > 40) {
        fullText += `\n${nativeStr}`;
        continue;
      }
    } catch {
      // PDF escaneado como imagen: continuar con renderizado + OCR
    }

    // Renderizar a alta resolución (escala 2.2) para leer bien DNI, HC y letra manuscrita
    const viewport = page.getViewport({ scale: 2.2 });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport }).promise;
    const { data } = await ocrWorker.recognize(canvas);
    if (data?.text) {
      fullText += `\n${data.text}`;
    }

    // Liberar memoria del canvas inmediatamente
    canvas.width = 0;
    canvas.height = 0;
  }

  return fullText;
}

export default function PmiScannerModal({
  onClose,
  onCreateIngresos,
  onOpenFormWithDraft,
  artCatalog = [],
  darkMode,
  cardCls,
  inputCls,
  btnPrimary,
  btnSecondary,
  showToast,
}) {
  const [items, setItems] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [progressLabel, setProgressLabel] = useState('');
  const [dragging, setDragging] = useState(false);
  const [expandedRawId, setExpandedRawId] = useState(null);
  const fileInputRef = useRef(null);

  const processFiles = async (incomingFiles) => {
    const pdfs = Array.from(incomingFiles || []).filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    );
    if (pdfs.length === 0) {
      showToast('Seleccioná o arrastrá archivos PDF (.pdf) de PMI', 'error');
      return;
    }

    const availableSlots = MAX_FILES - items.length;
    if (availableSlots <= 0) {
      showToast(`Máximo ${MAX_FILES} PDFs por tanda`, 'error');
      return;
    }

    const selected = pdfs.slice(0, availableSlots);
    if (pdfs.length > availableSlots) {
      showToast(`Solo se tomaron ${availableSlots} PDFs para no superar el límite de ${MAX_FILES}`, 'error');
    }

    setProcessing(true);
    setProgressLabel('Iniciando motor OCR en español...');
    let worker = null;

    try {
      worker = await createWorker('spa');
      const created = [];

      for (let i = 0; i < selected.length; i++) {
        const f = selected[i];
        setProgressLabel(`Leyendo PDF ${i + 1} de ${selected.length}: ${f.name}...`);
        const rawText = await ocrPdfFileInMemory(f, worker);
        const draft = parsePmiOcrText(rawText, f.name, artCatalog);
        created.push({
          uid: `${Date.now()}_${i}_${Math.random().toString(36).slice(2, 7)}`,
          fileName: f.name,
          rawText,
          hasExtractedData: Boolean(draft.nroSiniestro || draft.dni || draft.apellidoNombre),
          draft,
        });
      }

      setItems((prev) => [...prev, ...created]);
      showToast(`Se extrajeron datos de ${created.length} PMI en memoria (sin guardar PDFs)`);
    } catch (err) {
      console.error('Error OCR PMI:', err);
      showToast('Error al procesar el OCR del PDF. Revisá la conexión para descargar el idioma OCR.', 'error');
    } finally {
      if (worker) {
        try {
          await worker.terminate();
        } catch {}
      }
      setProcessing(false);
      setProgressLabel('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    processFiles(e.dataTransfer?.files);
  };

  const updateDraftField = (uid, field, value) => {
    setItems((prev) =>
      prev.map((it) =>
        it.uid === uid
          ? {
              ...it,
              draft: {
                ...it.draft,
                [field]: value,
              },
            }
          : it
      )
    );
  };

  const removeItem = (uid) => {
    setItems((prev) => prev.filter((it) => it.uid !== uid));
  };

  const handleConfirmAll = async () => {
    if (items.length === 0) return;
    const drafts = items.map((it) => {
      const { sourceFileName, ...cleanDraft } = it.draft;
      return cleanDraft;
    });
    if (onCreateIngresos) {
      await onCreateIngresos(drafts);
    }
    setItems([]);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-sm z-[75] flex items-center justify-center p-3 overflow-y-auto">
      <div className={`${cardCls} max-w-6xl w-full p-5 space-y-4 max-h-[92vh] overflow-y-auto shadow-2xl`}>
        <div className="flex items-start justify-between gap-3 border-b border-black/10 dark:border-white/10 pb-3">
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#3D5AFE]/15 text-[#3D5AFE]">
              <Sparkles className="w-3 h-3" /> OCR Inteligente PMI · Sin Guardar PDF
            </span>
            <h2 className={`text-lg font-bold mt-1 ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
              Cargar PMI Escaneados (Hasta {MAX_FILES} PDFs)
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Arrastrá hasta {MAX_FILES} PDFs escaneados de PMI. El sistema lee los datos en memoria, crea los ingresos y descarta los PDFs.
            </p>
          </div>
          <button type="button" onClick={onClose} className={`${btnSecondary} p-2`} title="Cerrar">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Zona Drag & Drop */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => !processing && fileInputRef.current?.click()}
          className={`cursor-pointer border-2 border-dashed rounded-2xl p-6 text-center transition ${
            dragging
              ? 'border-[#3D5AFE] bg-[#3D5AFE]/10'
              : darkMode
              ? 'border-white/15 hover:border-[#3D5AFE]/60 bg-white/[0.02]'
              : 'border-slate-300 hover:border-[#3D5AFE] bg-slate-50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            multiple
            className="hidden"
            onChange={(e) => processFiles(e.target.files)}
          />
          {processing ? (
            <div className="flex flex-col items-center gap-2 text-[#3D5AFE]">
              <Loader2 className="w-7 h-7 animate-spin" />
              <div className="text-xs font-bold">{progressLabel || 'Reconociendo texto del PMI...'}</div>
              <div className="text-[11px] text-zinc-500">Procesamiento local en tu navegador · No se guarda el archivo</div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5">
              <FileUp className="w-7 h-7 text-[#3D5AFE]" />
              <div className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                Arrastrá acá hasta {MAX_FILES} PDFs escaneados o tocá para elegirlos
              </div>
              <div className="text-xs text-zinc-500">
                Cargados: <strong>{items.length} / {MAX_FILES}</strong> · Extrae Siniestro, HC, ART, Paciente, DNI, Domicilio, Teléfono y Empresa
              </div>
            </div>
          )}
        </div>

        {/* Listado de borradores extraídos */}
        {items.length > 0 && (
          <div className="space-y-3">
            {items.map((it, idx) => (
              <div
                key={it.uid}
                className={`p-3.5 rounded-2xl border space-y-2.5 text-xs ${
                  darkMode ? 'bg-white/[0.03] border-white/10' : 'bg-slate-50/80 border-black/[0.08]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#3D5AFE]">#{idx + 1}</span>
                    <span className="font-bold truncate max-w-[260px]">{it.fileName}</span>
                    {it.hasExtractedData ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#34C759]/15 text-[#248A3D]">
                        <CheckCircle2 className="w-3 h-3" /> Datos extraídos
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FF9500]/15 text-[#C93400]">
                        <AlertCircle className="w-3 h-3" /> Revisar datos
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setExpandedRawId(expandedRawId === it.uid ? null : it.uid)}
                      className={`${btnSecondary} px-2.5 py-1 text-[11px] font-semibold inline-flex items-center gap-1`}
                      title="Ver texto leído por OCR"
                    >
                      <Eye className="w-3 h-3" /> Texto leído
                    </button>
                    {onOpenFormWithDraft && (
                      <button
                        type="button"
                        onClick={() => {
                          const { sourceFileName, ...cleanDraft } = it.draft;
                          onOpenFormWithDraft(cleanDraft);
                          removeItem(it.uid);
                        }}
                        className={`${btnSecondary} px-2.5 py-1 text-[11px] font-semibold`}
                      >
                        Abrir en ficha completa
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeItem(it.uid)}
                      className="p-1.5 rounded-lg text-[#FF3B30] hover:bg-[#FF3B30]/10"
                      title="Quitar de la tanda"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {expandedRawId === it.uid && (
                  <pre className={`p-2.5 rounded-xl text-[10px] max-h-32 overflow-y-auto whitespace-pre-wrap border ${
                    darkMode ? 'bg-black/50 border-white/10 text-zinc-300' : 'bg-white border-black/10 text-slate-700'
                  }`}>
                    {it.rawText || '(Sin texto detectado)'}
                  </pre>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                  <div>
                    <label className="text-[10px] text-zinc-500 block">N° Siniestro</label>
                    <input
                      value={it.draft.nroSiniestro}
                      onChange={(e) => updateDraftField(it.uid, 'nroSiniestro', e.target.value)}
                      className={`${inputCls} w-full px-2 py-1 text-xs font-mono`}
                      placeholder="Ej: 193479"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-500 block">HC</label>
                    <input
                      value={it.draft.hc}
                      onChange={(e) => updateDraftField(it.uid, 'hc', e.target.value)}
                      className={`${inputCls} w-full px-2 py-1 text-xs font-mono`}
                      placeholder="Ej: 350914"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-500 block">DNI</label>
                    <input
                      value={it.draft.dni}
                      onChange={(e) => updateDraftField(it.uid, 'dni', e.target.value)}
                      className={`${inputCls} w-full px-2 py-1 text-xs font-mono`}
                      placeholder="Ej: 41285252"
                    />
                  </div>
                  <div className="col-span-2 lg:col-span-3">
                    <label className="text-[10px] text-zinc-500 block">Apellido y Nombre</label>
                    <input
                      value={it.draft.apellidoNombre}
                      onChange={(e) => updateDraftField(it.uid, 'apellidoNombre', e.target.value.toUpperCase())}
                      className={`${inputCls} w-full px-2 py-1 text-xs font-semibold`}
                      placeholder="APELLIDO Y NOMBRE"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="text-[10px] text-zinc-500 block">ART / Seguro</label>
                    <select
                      value={it.draft.art}
                      onChange={(e) => updateDraftField(it.uid, 'art', e.target.value)}
                      className={`${inputCls} w-full px-2 py-1 text-xs`}
                    >
                      {artCatalog.map((a) => (
                        <option key={a.id || a.nombre} value={a.nombre}>
                          {a.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-500 block">Celular</label>
                    <input
                      value={it.draft.telefono}
                      onChange={(e) => updateDraftField(it.uid, 'telefono', e.target.value)}
                      className={`${inputCls} w-full px-2 py-1 text-xs font-mono`}
                      placeholder="Ej: 2604646269"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-500 block">Fecha Siniestro</label>
                    <input
                      type="date"
                      value={it.draft.fechaSiniestro}
                      onChange={(e) => updateDraftField(it.uid, 'fechaSiniestro', e.target.value)}
                      className={`${inputCls} w-full px-2 py-1 text-xs`}
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] text-zinc-500 block">Empresa</label>
                    <input
                      value={it.draft.empresa}
                      onChange={(e) => updateDraftField(it.uid, 'empresa', e.target.value.toUpperCase())}
                      className={`${inputCls} w-full px-2 py-1 text-xs`}
                      placeholder="Empresa"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="text-[10px] text-zinc-500 block">Calle</label>
                    <input
                      value={it.draft.domicilio}
                      onChange={(e) => updateDraftField(it.uid, 'domicilio', e.target.value.toUpperCase())}
                      className={`${inputCls} w-full px-2 py-1 text-xs`}
                      placeholder="Calle"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-500 block">Nro.</label>
                    <input
                      value={it.draft.nro}
                      onChange={(e) => updateDraftField(it.uid, 'nro', e.target.value)}
                      className={`${inputCls} w-full px-2 py-1 text-xs`}
                      placeholder="Nro"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-500 block">Localidad</label>
                    <input
                      value={it.draft.localidad}
                      onChange={(e) => updateDraftField(it.uid, 'localidad', e.target.value.toUpperCase())}
                      className={`${inputCls} w-full px-2 py-1 text-xs`}
                      placeholder="SAN RAFAEL"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] text-zinc-500 block">Médico 1ra Atención</label>
                    <input
                      value={it.draft.profesional}
                      onChange={(e) =>
                        updateDraftField(it.uid, 'profesional', e.target.value.toUpperCase())
                      }
                      className={`${inputCls} w-full px-2 py-1 text-xs`}
                      placeholder="DR..."
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/10 dark:border-white/10">
          <span className="text-[11px] text-zinc-500">
            Al confirmar se crean los ingresos y se descartan los PDFs de memoria.
          </span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className={`${btnSecondary} px-4 py-2 text-xs`}>
              Cancelar
            </button>
            <button
              type="button"
              disabled={items.length === 0 || processing}
              onClick={handleConfirmAll}
              className={`${btnPrimary} px-4 py-2 text-xs disabled:opacity-40`}
            >
              Crear {items.length} Ingreso(s)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
