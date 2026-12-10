import React, { useState, useMemo } from 'react';
import { Printer, X } from 'lucide-react';
import { PRESTADOR_INFO } from '../data/initialData';
import { calcularEdad, formatFechaAR, formatDniPuntos } from '../utils/helpers';

export default function SobreCirugiaModal({
  cirugia,
  ingreso,
  logoUrl,
  defaultLogoB64,
  ortopediasMemoria = [],
  onClose,
  onSaveOrtopedia,
  darkMode,
  cardCls,
  inputCls,
  btnPrimary,
  btnSecondary,
}) {
  const [ortopediaVal, setOrtopediaVal] = useState(cirugia?.ortopedia || '');
  const [anestesistaDir, setAnestesistaDir] = useState('AV. 9 DE JULIO 134');
  const [anestesistaHora, setAnestesistaHora] = useState('16:00 HS');
  const [internacionLugar, setInternacionLugar] = useState('POLICLÍNICA SAN RAFAEL');
  const [internacionDir, setInternacionDir] = useState('AV. HIPÓLITO YRIGOYEN 985 (SE INGRESA POR GUARDIA Y ANUNCIARSE EN ADMISIÓN)');
  const [saving, setSaving] = useState(false);

  if (!cirugia) return null;

  const edad = calcularEdad(ingreso?.fechaNac);
  const activeLogo = logoUrl || defaultLogoB64 || '';
  const descLines = String(cirugia.tipoCirugia || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  const ortopediaOptions = useMemo(() => {
    const set = new Set(
      [...(ortopediasMemoria || []), cirugia?.ortopedia || '']
        .map((x) => String(x || '').trim().toUpperCase())
        .filter(Boolean)
    );
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [ortopediasMemoria, cirugia?.ortopedia]);

  const handleSelectOrtopedia = async (nextVal) => {
    const clean = String(nextVal || '').trim().toUpperCase();
    setOrtopediaVal(clean);
    if (onSaveOrtopedia) {
      setSaving(true);
      try {
        await onSaveOrtopedia(cirugia.id, clean);
      } finally {
        setSaving(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-sm z-[70] flex items-center justify-center p-3 overflow-y-auto">
      <div className={`${cardCls} max-w-6xl w-full p-5 space-y-4 max-h-[95vh] overflow-y-auto shadow-2xl`}>
        {/* Barra superior de control (no se imprime) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-black/10 dark:border-white/10 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]">
                Cirugía Autorizada
              </span>
              <span className="font-mono text-xs font-bold text-[#0071E3]">
                Siniestro {cirugia.nroSiniestro}
              </span>
            </div>
            <h2 className={`text-lg font-bold mt-1 ${darkMode ? 'text-white' : 'text-[#1D1D1F]'}`}>
              SOBRE DE TRAZABILIDAD QUIRURGICA
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className={`${btnPrimary} inline-flex items-center gap-1.5 px-4 py-2 text-xs`}
            >
              <Printer className="w-4 h-4" /> IMPRIMIR SOBRE
            </button>
            <button
              type="button"
              onClick={onClose}
              className={`${btnSecondary} p-2`}
              title="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Controles de Ortopedia con memoria y datos de anestesia/internación (no se imprimen) */}
        <div className={`no-print grid grid-cols-1 md:grid-cols-4 gap-3 p-3.5 rounded-2xl border text-xs ${
          darkMode ? 'bg-white/[0.03] border-white/10' : 'bg-[#F5F5F7] border-black/[0.06]'
        }`}>
          <div className="md:col-span-2">
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-bold text-[#0071E3] uppercase">
                Ortopedia (Memoria de Proveedores)
              </label>
              <span className="text-[10px] text-zinc-500">
                {saving ? 'Guardando...' : `${ortopediaOptions.length} en memoria`}
              </span>
            </div>
            <div className="flex gap-1.5">
              <input
                list="lista-ortopedias-memoria"
                value={ortopediaVal}
                onChange={(e) => setOrtopediaVal(e.target.value.toUpperCase())}
                onBlur={(e) => handleSelectOrtopedia(e.target.value)}
                placeholder="Elegí o escribí el nombre estándar de la ortopedia..."
                className={`${inputCls} flex-1 px-3 py-1.5 text-xs font-semibold`}
              />
              <datalist id="lista-ortopedias-memoria">
                {ortopediaOptions.map((ort) => (
                  <option key={ort} value={ort} />
                ))}
              </datalist>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSelectOrtopedia(ortopediaVal)}
                className="bg-[#34C759] hover:bg-[#2DB84D] text-white px-3 py-1.5 rounded-xl text-xs font-bold shrink-0"
              >
                {saving ? '...' : 'Guardar'}
              </button>
            </div>
            {ortopediaOptions.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {ortopediaOptions.slice(0, 6).map((ort) => (
                  <button
                    key={ort}
                    type="button"
                    onClick={() => handleSelectOrtopedia(ort)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition ${
                      ortopediaVal === ort
                        ? 'bg-[#0071E3] text-white border-[#0071E3]'
                        : darkMode
                        ? 'bg-white/[0.05] text-zinc-300 border-white/10 hover:border-[#0071E3]'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-[#0071E3]'
                    }`}
                  >
                    {ort}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="text-[11px] font-semibold text-zinc-500 block mb-1">
              Anestesia — Dirección
            </label>
            <input
              value={anestesistaDir}
              onChange={(e) => setAnestesistaDir(e.target.value.toUpperCase())}
              className={`${inputCls} w-full px-2.5 py-1.5 text-xs`}
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-zinc-500 block mb-1">
              Horario Pre-Anestésica
            </label>
            <input
              value={anestesistaHora}
              onChange={(e) => setAnestesistaHora(e.target.value.toUpperCase())}
              className={`${inputCls} w-full px-2.5 py-1.5 text-xs`}
            />
          </div>
        </div>

        {/* ==================== SOBRE (VISUAL NORMAL 0° EN PANTALLA · IMPRESIÓN A 90° EN HOJA VERTICAL) ==================== */}
        <div className="overflow-x-auto pb-2">
          <div
            className="print-only-container sobre-a4-vertical-sheet bg-white text-slate-900 mx-auto border border-slate-300 shadow-xl"
            style={{
              width: '293mm',
              height: '206mm',
              padding: '0',
              boxSizing: 'border-box',
            }}
          >
            <div className="sobre-90-on-print h-full flex flex-col justify-between border-[1.5px] border-slate-900 rounded-md overflow-hidden">
              {/* 1. GRÁFICA DE RUTA / TRAZABILIDAD QUE DEBE RECORRER EL PACIENTE */}
              <div className="bg-gradient-to-r from-sky-900 via-sky-800 to-cyan-800 text-white px-3 py-1.5 border-b border-slate-900">
                <div className="text-[11px] font-black uppercase tracking-wider text-cyan-200 mb-1">
                  Ruta de Trazabilidad del Paciente · Pasos a Cumplir
                </div>

                <div className="grid grid-cols-4 gap-1.5 text-[11px]">
                  <div className="bg-white/10 rounded px-2 py-1 border border-white/15">
                    <div className="font-black text-cyan-200 text-[10.5px]">1. ESTUDIOS EN SOBRE</div>
                    <div className="font-semibold leading-tight">Análisis + ECG informado</div>
                  </div>
                  <div className="bg-white/10 rounded px-2 py-1 border border-white/15">
                    <div className="font-black text-amber-300 text-[10.5px]">2. VISITA PRE-ANESTÉSICA</div>
                    <div className="font-semibold leading-tight">{anestesistaDir} · {anestesistaHora}</div>
                  </div>
                  <div className="bg-white/10 rounded px-2 py-1 border border-white/15">
                    <div className="font-black text-emerald-300 text-[10.5px]">3. AYUNO Y PREPARACIÓN</div>
                    <div className="font-semibold leading-tight">Cena 00:00 hs · Líquidos 04:00 am</div>
                  </div>
                  <div className="bg-white/10 rounded px-2 py-1 border border-white/15">
                    <div className="font-black text-sky-200 text-[10.5px]">4. INTERNACIÓN ADMISIÓN</div>
                    <div className="font-semibold leading-tight">{formatFechaAR(cirugia.fechaCx) || 'A confirmar'} · {cirugia.hora || '07:00'} HS</div>
                  </div>
                </div>
              </div>

              {/* 2. CUERPO PRINCIPAL EN 2 COLUMNAS */}
              <div className="grid grid-cols-12 flex-1 divide-x divide-slate-900 min-h-0">
                {/* COLUMNA IZQUIERDA: PACIENTE + ANESTESIOLOGÍA */}
                <div className="col-span-5 min-w-0 flex flex-col justify-between divide-y divide-slate-900">
                  {/* Esquina superior izquierda: DATOS DEL PACIENTE */}
                  <div className="p-2 space-y-1 bg-sky-50/40 min-w-0">
                    <div className="flex items-center justify-between border-b border-slate-900 pb-0.5">
                      <span className="text-xs font-black uppercase tracking-wide text-slate-900">
                        Datos del Paciente
                      </span>
                      <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-900 text-white">
                        Admisión
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[11.5px] leading-tight">
                      <div className="col-span-2 truncate"><span className="font-extrabold">PACIENTE:</span> <span className="font-black text-slate-950">{ingreso?.apellidoNombre || '—'}</span></div>
                      <div><span className="font-extrabold">H.C.:</span> <span className="font-mono font-bold">{ingreso?.hc || '—'}</span></div>
                      <div><span className="font-extrabold">DNI:</span> <span className="font-mono font-bold">{formatDniPuntos(ingreso?.dni) || '—'}</span></div>
                      <div className="col-span-2 truncate"><span className="font-extrabold">N° SINIESTRO:</span> <span className="font-mono font-extrabold text-sky-900">{cirugia.nroSiniestro || '—'}</span></div>
                      <div className="truncate"><span className="font-extrabold">ART:</span> <span className="font-bold">{ingreso?.art || '—'}</span></div>
                      <div><span className="font-extrabold">CEL.:</span> <span className="font-mono font-bold">{ingreso?.telefono || '—'}</span></div>
                      <div className="col-span-2 truncate"><span className="font-extrabold">EMPRESA:</span> <span className="font-semibold">{ingreso?.empresa || '—'}</span></div>
                      <div><span className="font-extrabold">EDAD:</span> <span className="font-bold">{edad !== '' ? `${edad} AÑOS` : '—'}</span></div>
                    </div>
                  </div>

                  {/* Debajo: DATOS Y DIRECCIÓN DE ANESTESIOLOGÍA */}
                  <div className="p-2 space-y-1 flex-1 flex flex-col justify-between bg-amber-50/35 min-w-0">
                    <div className="space-y-1">
                      <div className="border-b border-slate-900 pb-0.5">
                        <span className="text-xs font-black uppercase tracking-wide text-slate-900">
                          Anestesiología · Visita Pre-Anestésica
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-slate-700 leading-tight">
                        Siempre que entregamos este sobre con <strong>análisis y electro informado</strong>, debe realizar la visita pre-anestésica:
                      </p>
                      <div className="bg-white border border-slate-800 rounded p-1.5 text-center space-y-0.5">
                        <div className="text-sm font-black text-slate-950">{anestesistaDir}</div>
                        <div className="text-xs font-black text-sky-800">{anestesistaHora}</div>
                        <div className="text-[10px] font-black uppercase text-rose-800 leading-tight pt-0.5">
                          ANEXAR AL SOBRE UNA COPIA DE LA DENUNCIA DE SINIESTRO PROVISTO POR SU EMPLEADOR U ART
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <div className="border-b border-slate-700 h-2.5" />
                      <div className="border-b border-slate-700 h-2.5" />
                    </div>
                  </div>
                </div>

                {/* COLUMNA DERECHA: INTERNACIÓN / HORARIO / AYUNO + CIRUGÍA CON ORTOPEDIA */}
                <div className="col-span-7 min-w-0 flex flex-col justify-between divide-y divide-slate-900">
                  {/* Superior derecha: INTERNACIÓN, HORARIO Y AYUNO */}
                  <div className="p-2 space-y-1 min-w-0">
                    <div className="border-b border-slate-900 pb-0.5 flex items-center justify-between">
                      <span className="text-xs font-black uppercase tracking-wide text-slate-900">
                        Internación Quirúrgica, Horario y Ayuno
                      </span>
                      <span className="text-[11px] font-mono font-bold text-slate-600">
                        {PRESTADOR_INFO.nombre}
                      </span>
                    </div>

                    <div className="grid grid-cols-12 gap-1 bg-slate-100 border border-slate-300 rounded p-1.5 text-[11px]">
                      <div className="col-span-4">
                        <span className="font-extrabold">FECHA CX:</span>{' '}
                        <span className="font-black text-xs text-slate-950">
                          {formatFechaAR(cirugia.fechaCx) || 'A CONFIRMAR'}
                        </span>
                      </div>
                      <div className="col-span-3">
                        <span className="font-extrabold">HORA:</span>{' '}
                        <span className="font-black text-xs text-sky-900">
                          {cirugia.hora || '07:00'} HS
                        </span>
                      </div>
                      <div className="col-span-5 truncate">
                        <span className="font-extrabold">LUGAR:</span>{' '}
                        <span className="font-bold">{internacionLugar}</span>
                      </div>
                      <div className="col-span-12 text-[10.5px] leading-tight">
                        <span className="font-extrabold">DIRECCIÓN:</span> {internacionDir}
                      </div>
                    </div>

                    <div className="space-y-0.5">
                      <div className="text-[11px] font-black uppercase tracking-wide text-slate-950 bg-sky-100 px-2 py-0.5 rounded border border-sky-300">
                        Preparación para Cirugía con Anestesia — Ayuno
                      </div>
                      <ul className="text-[10.5px] leading-tight space-y-0.5 text-slate-900 font-medium break-words">
                        <li>
                          <strong>• La noche anterior a la cirugía:</strong> Cena liviana hasta las <strong>00:00 hs</strong>. Líquidos claros hasta las <strong>04:00 am</strong>.
                        </li>
                        <li>
                          <strong>• Ayuno total:</strong> No ingerir agua, caramelos, chicles ni mate desde el horario indicado.
                        </li>
                        <li>
                          <strong>• Objetos y preparación:</strong> No ingresar a quirófano con cadenitas, anillos, aros, piercing, reloj, lentes de contacto ni prótesis dental. Sin pintura en uñas ni rostro.
                        </li>
                        <li>
                          <strong>• Higiene:</strong> Higiene bucal por la mañana sin tragar líquido (tipo enjuague) e higiene corporal general.
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Inferior derecha: ITEM DE CIRUGÍA (QUIÉN OPERA, CIRUGÍA Y ORTOPEDIA) */}
                  <div className="p-2 space-y-1 bg-slate-50/60 min-w-0">
                    <div className="border-b border-slate-900 pb-0.5 flex items-center justify-between">
                      <span className="text-xs font-black uppercase tracking-wide text-slate-900">
                        Cirugía · Quién Opera y Ortopedia
                      </span>
                      <span className="text-[11px] font-mono font-bold text-sky-900">
                        CÓDIGO: {cirugia.codigo || '—'} · {cirugia.complejidad || ''}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div>
                        <span className="font-extrabold">QUIÉN OPERA:</span>{' '}
                        <span className="font-black text-slate-950">{cirugia.profesional || '—'}</span>
                      </div>
                      <div>
                        <span className="font-extrabold">RADIOSCOPIA / ARCO EN C:</span>{' '}
                        <span className="font-bold">{cirugia.arcoC || 'NO'}</span>
                      </div>
                    </div>

                    <div className="border border-slate-800 rounded p-1.5 bg-white space-y-1">
                      <div className="text-[10.5px] font-semibold text-slate-950 whitespace-pre-line break-words leading-tight">
                        {descLines.length > 0 ? descLines.join('\n') : cirugia.tipoCirugia || '—'}
                      </div>
                      <div className="pt-1 border-t border-slate-300 flex items-center justify-between text-[11.5px]">
                        <span className="font-black uppercase text-slate-800">Ortopedia:</span>
                        <span className="font-black text-sky-950">
                          {ortopediaVal || cirugia.ortopedia || 'A CONFIRMAR'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. PIE DEL SOBRE CON LOGO INSTITUCIONAL */}
              <div className="bg-slate-900 text-white px-3 py-1.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {activeLogo && (
                    <span className="bg-white px-1.5 py-0.5 rounded inline-flex items-center">
                      <img src={activeLogo} alt="Policlínica San Rafael" className="h-4 w-auto object-contain" />
                    </span>
                  )}
                  <span className="text-xs font-black tracking-wider uppercase">
                    DPTO DE GESTIÓN DE ART - POLICLINICA SAN RAFAEL
                  </span>
                </div>
                <span className="text-[11px] text-slate-300 font-medium">
                  {PRESTADOR_INFO.calle} {PRESTADOR_INFO.nro} · {PRESTADOR_INFO.localidad}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
