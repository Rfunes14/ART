import React, { useState, useRef } from 'react';
import { FileUp, X, Trash2, CheckCircle2, AlertCircle, Sparkles, Loader2 } from 'lucide-react';
import { normalizeArtKey } from '../data/artLogos';

const MAX_FILES = 10;

function parseDateARToISO(raw) {
  if (!raw) return '';
  const m = String(raw).match(/(\d{1,2})\s*[\/\-]\s*(\d{1,2})\s*[\/\-]\s*(\d{4})/);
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
  const partial = artCatalog.find(
    (a) => normalizeArtKey(a.nombre).includes(norm) || norm.includes(normalizeArtKey(a.nombre))
  );
  return partial ? partial.nombre : cleaned;
}

/**
 * Extrae campos de un PMI a partir de texto OCR o nombre/texto disponible en memoria.
 * No guarda ningún PDF ni imagen en disco ni base de datos.
 */
function extractPmiFieldsFromText(text, fileName, artCatalog) {
  const normText = String(text || '').replace(/\r/g, '\n');
  const lines = normText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const hcMatch =
    normText.match(/\bH\.?\s*C\.?\s*[:\-]?\s*(\d{5,9})\b/i) ||
    lines[0]?.match(/\b(\d{5,8})\b/) ||
    normText.match(/\b(3\d{5})\b/);
  const hc = hcMatch ? hcMatch[1] : '';

  const sinMatch =
    normText.match(/(?:N[°ºo]?\s*(?:DE\s*)?SINIESTRO|SINIESTRO)\s*[:\-]?\s*([A-Z0-9\-\/\.]{4,20})/i);
  const nroSiniestro = sinMatch ? sinMatch[1].replace(/\.+$/, '').trim() : '';

  const artMatch =
    normText.match(/(?:ART\s*(?:PROVINCIA|PREVENCION|LA\s*SEGUNDA|ANDINA|COLONIA\s*SUIZA)?|ASOCIART|SANCOR\s*SEGUROS|SAN\s*CRISTOBAL)/i);
  const art = matchArtCatalog(artMatch ? artMatch[0] : '', artCatalog);

  const nameMatch =
    normText.match(/Apellido\s*y\s*Nombre\s*[:\-]?\s*([A-ZÁÉÍÓÚÑ\s]{4,60})/i);
  const apellidoNombre = nameMatch
    ? nameMatch[1].split(/CUIT|DNI|Sexo|Fecha/i)[0].trim().toUpperCase()
    : '';

  const dniMatch =
    normText.match(/(?:CUIT\s*\/?\s*DNI|DNI)\s*(?:N[°ºo]?)?\s*[:\-]?\s*([\d\.]{7,13})/i) ||
    normText.match(/\b(\d{2}\.\d{3}\.\d{3})\b/);
  const dni = dniMatch ? dniMatch[1].replace(/\D/g, '') : '';

  const nacMatch =
    normText.match(/Fecha\s*de\s*Nacimiento\s*[:\-]?\s*(\d{1,2}\/\d{1,2}\/\d{4})/i);
  const fechaNac = nacMatch ? parseDateARToISO(nacMatch[1]) : '';

  const calleMatch = normText.match(/\bCalle\s*[:\-]?\s*([A-ZÁÉÍÓÚÑ0-9\s\.]{2,40})/i);
  const nroMatch = normText.match(/\bNro\.?\s*[:\-]?\s*(\d{1,6})/i);
  const domicilio = calleMatch ? calleMatch[1].split(/Nro|Piso|Dpto|Localidad/i)[0].trim().toUpperCase() : '';
  const nro = nroMatch ? nroMatch[1].trim() : '';

  const locMatch = normText.match(/\bLocalidad\s*[:\-]?\s*([A-ZÁÉÍÓÚÑ\s]{2,30})/i);
  let localidad = locMatch ? locMatch[1].split(/Provincia|CP/i)[0].trim().toUpperCase() : 'SAN RAFAEL';
  if (localidad === 'SR' || localidad === 'S.R.') localidad = 'SAN RAFAEL';

  const telMatch =
    normText.match(/Tel\.?\s*M[óo]vil\s*[:\-]?\s*([\d\s\-]{8,16})/i) ||
    normText.match(/\b(260\d{7})\b/);
  const telefono = telMatch ? telMatch[1].replace(/\D/g, '') : '';

  const empMatch = normText.match(/Nombre\s*de\s*la\s*Empresa\s*[:\-]?\s*([^\n]{2,60})/i);
  const empresa = empMatch ? empMatch[1].split(/CUIT|Domicilio/i)[0].trim().toUpperCase() : '';

  const allDates = [...normText.matchAll(/\b(\d{1,2}\/\d{1,2}\/\d{4})\b/g)].map((m) => parseDateARToISO(m[1]));
  const nonBirthDates = allDates.filter((d) => d && d !== fechaNac);
  const fechaSiniestro = nonBirthDates[0] || '';
  const fechaAtencion = nonBirthDates[1] || nonBirthDates[0] || new Date().toISOString().slice(0, 10);

  const medMatch = normText.match(/(?:DR\.?|DRA\.?)\s+[A-ZÁÉÍÓÚÑ\.\s]{3,40}/i);
  const profesional = medMatch ? medMatch[0].trim().toUpperCase() : '';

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
    observacion: `Extraído de PMI (${fileName})`,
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
 * Renderiza páginas de un PDF a dataURLs de imagen en memoria (sin subir ni guardar en disco/BD)
 * usando pdfjs-dist si está disponible o lector de texto/canvas.
 */
async function renderPdfPagesToImagesInMemory(file) {
  const arrayBuffer = await file.arrayBuffer();
  let extractedText = '';
  const images = [];

  try {
    const pdfjsLib = await import('pdfjs-dist');
    if (pdfjsLib?.getDocument) {
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      const numPages = Math.min(pdf.numPages || 1, 3);
      for (let p = 1; p <= numPages; p++) {
        const page = await pdf.getPage(p);
        try {
          const textContent = await page.getTextContent();
          const pageTxt = (textContent?.items || []).map((it) => it.str || '').join(' ');
          if (pageTxt.trim()) extractedText += `\n${pageTxt}`;
        } catch {
          // PDF escaneado sin capa de texto
        }
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const ctx = canvas.getContext('2d');
        await page.render({ canvasContext: ctx, viewport }).promise;
        images.push(canvas.toDataURL('image/jpeg', 0.85));
        canvas.width = 0;
        canvas.height = 0;
      }
    }
  } catch {
    // Si pdfjs-dist no está instalado, se procesa con extractor de texto/OCR opcional
  }

  if (images.length > 0 && extractedText.trim().length < 25) {
    try {
      const Tesseract = await import('tesseract.js');
      for (const imgUrl of images) {
        const res = await Tesseract.recognize(imgUrl, 'spa');
        if (res?.data?.text) extractedText += `\n${res.data.text}`;
      }
    } catch {
      // Sin tesseract.js instalado: deja el registro listo para completar manualmente
    }
  }

  return extractedText;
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
  const [dragging, setDragging] = useState(false);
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
    try {
      const created = [];
      for (let i = 0; i < selected.length; i++) {
        const f = selected[i];
        const rawText = await renderPdfPagesToImagesInMemory(f);
        const draft = extractPmiFieldsFromText(rawText, f.name, artCatalog);
        created.push({
          uid: `${Date.now()}_${i}_${Math.random().toString(36).slice(2, 7)}`,
          fileName: f.name,
          hasExtractedData: Boolean(draft.nroSiniestro || draft.dni || draft.apellidoNombre || draft.hc),
          draft,
        });
      }
      setItems((prev) => [...prev, ...created]);
      showToast(`Se procesaron ${created.length} PDF(s) en memoria (no se guardan archivos PDF)`);
    } catch {
      showToast('Error al leer los PDFs en memoria', 'error');
    } finally {
      setProcessing(false);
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
      <div className={`${cardCls} max-w-5xl w-full p-5 space-y-4 max-h-[92vh] overflow-y-auto shadow-2xl`}>
        <div className="flex items-start justify-between gap-3 border-b border-black/10 dark:border-white/10 pb-3">
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#0071E3]/15 text-[#0071E3]">
              <Sparkles className="w-3 h-3" /> Extracción Temporal · Sin Guardar PDF
            </span>
            <h2 className={`text-lg font-bold mt-1 ${darkMode ? 'text-white' : 'text-[#1D1D1F]'}`}>
              Cargar PMI Escaneados (Hasta {MAX_FILES} PDFs)
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Arrastrá hasta {MAX_FILES} PDFs de PMI para extraer datos y crear ingresos. Los PDFs no se guardan en ningún lado; los campos faltantes los completás luego.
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
          onClick={() => fileInputRef.current?.click()}
          className={`cursor-pointer border-2 border-dashed rounded-2xl p-6 text-center transition ${
            dragging
              ? 'border-[#0071E3] bg-[#0071E3]/10'
              : darkMode
              ? 'border-white/15 hover:border-[#0071E3]/60 bg-white/[0.02]'
              : 'border-slate-300 hover:border-[#0071E3] bg-slate-50'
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
            <div className="flex flex-col items-center gap-2 text-[#0071E3]">
              <Loader2 className="w-7 h-7 animate-spin" />
              <div className="text-xs font-bold">Extrayendo datos de los PMI en memoria...</div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5">
              <FileUp className="w-7 h-7 text-[#0071E3]" />
              <div className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-[#1D1D1F]'}`}>
                Arrastrá acá hasta {MAX_FILES} PDFs escaneados o tocá para elegirlos
              </div>
              <div className="text-xs text-zinc-500">
                Cargados: <strong>{items.length} / {MAX_FILES}</strong> · Uso temporal para generar ingresos (no se almacena el PDF)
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
                    <span className="font-mono font-bold text-[#0071E3]">#{idx + 1}</span>
                    <span className="font-bold truncate max-w-[260px]">{it.fileName}</span>
                    {it.hasExtractedData ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#34C759]/15 text-[#248A3D]">
                        <CheckCircle2 className="w-3 h-3" /> Datos detectados
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FF9500]/15 text-[#C93400]">
                        <AlertCircle className="w-3 h-3" /> Completar datos manualmente
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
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
                        Revisar en formulario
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

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="text-[10px] text-zinc-500 block">N° Siniestro</label>
                    <input
                      value={it.draft.nroSiniestro}
                      onChange={(e) => updateDraftField(it.uid, 'nroSiniestro', e.target.value)}
                      className={`${inputCls} w-full px-2 py-1 text-xs`}
                      placeholder="Ej: 193479"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-500 block">DNI</label>
                    <input
                      value={it.draft.dni}
                      onChange={(e) => updateDraftField(it.uid, 'dni', e.target.value)}
                      className={`${inputCls} w-full px-2 py-1 text-xs`}
                      placeholder="Ej: 41285252"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] text-zinc-500 block">Apellido y Nombre</label>
                    <input
                      value={it.draft.apellidoNombre}
                      onChange={(e) => updateDraftField(it.uid, 'apellidoNombre', e.target.value.toUpperCase())}
                      className={`${inputCls} w-full px-2 py-1 text-xs`}
                      placeholder="APELLIDO Y NOMBRE"
                    />
                  </div>
                  <div>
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
                    <label className="text-[10px] text-zinc-500 block">HC</label>
                    <input
                      value={it.draft.hc}
                      onChange={(e) => updateDraftField(it.uid, 'hc', e.target.value)}
                      className={`${inputCls} w-full px-2 py-1 text-xs`}
                      placeholder="Ej: 350914"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-500 block">Celular</label>
                    <input
                      value={it.draft.telefono}
                      onChange={(e) => updateDraftField(it.uid, 'telefono', e.target.value)}
                      className={`${inputCls} w-full px-2 py-1 text-xs`}
                      placeholder="Ej: 2604646269"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-500 block">Empresa</label>
                    <input
                      value={it.draft.empresa}
                      onChange={(e) => updateDraftField(it.uid, 'empresa', e.target.value.toUpperCase())}
                      className={`${inputCls} w-full px-2 py-1 text-xs`}
                      placeholder="Empresa"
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
