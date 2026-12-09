import React, { useState } from 'react';
import { Printer, X, RotateCw, CheckCircle2, MapPin, Clock, Scissors, User, Building2, ArrowRight } from 'lucide-react';
import { PRESTADOR_INFO } from '../data/initialData';
import { calcularEdad, formatFechaAR, formatDniPuntos } from '../utils/helpers';

export default function SobreCirugiaModal({
  cirugia,
  ingreso,
  logoUrl,
  defaultLogoB64,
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
  const [rotate180, setRotate180] = useState(true);
  const [saving, setSaving] = useState(false);

  if (!cirugia) return null;

  const edad = calcularEdad(ingreso?.fechaNac);
  const activeLogo = logoUrl || defaultLogoB64 || '';
  const codigosArr = String(cirugia.codigo || '')
    .split('+')
    .map((s) => s.trim())
    .filter(Boolean);
  const descLines = String(cirugia.tipoCirugia || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  const handleGuardarOrt = async () => {
    if (!onSaveOrtopedia) return;
    setSaving(true);
    try {
      await onSaveOrtopedia(cirugia.id, ortopediaVal.trim().toUpperCase());
    } finally {
      setSaving(false);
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
              Sobre de Trazabilidad y Preparación Quirúrgica (A4 · Rotado 180°)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setRotate180((r) => !r)}
              className={`${btnSecondary} inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold`}
            >
              <RotateCw className="w-3.5 h-3.5 text-[#0071E3]" />
              {rotate180 ? 'Rotación 180° Activa (Solapa al revés)' : 'Vista Normal 0°'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className={`${btnPrimary} inline-flex items-center gap-1.5 px-4 py-2 text-xs`}
            >
              <Printer className="w-4 h-4" /> Imprimir Sobre (A4)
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

        {/* Controles rápidos de Ortopedia y datos del sobre (no se imprimen) */}
        <div className={`no-print grid grid-cols-1 md:grid-cols-4 gap-3 p-3.5 rounded-2xl border text-xs ${
          darkMode ? 'bg-white/[0.03] border-white/10' : 'bg-[#F5F5F7] border-black/[0.06]'
        }`}>
          <div className="md:col-span-2">
            <label className="text-[11px] font-bold text-[#0071E3] uppercase block mb-1">
              Ortopedia Proveedora del Material Quirúrgico
            </label>
            <div className="flex gap-1.5">
              <input
                value={ortopediaVal}
                onChange={(e) => setOrtopediaVal(e.target.value.toUpperCase())}
                placeholder="Ej: ORTOPEDIA CUYO / PROVEEDOR MATERIAL..."
                className={`${inputCls} flex-1 px-3 py-1.5 text-xs font-semibold`}
              />
              {onSaveOrtopedia && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleGuardarOrt}
                  className="bg-[#34C759] hover:bg-[#2DB84D] text-white px-3 py-1.5 rounded-xl text-xs font-bold shrink-0"
                >
                  {saving ? '...' : 'Guardar'}
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-zinc-500 block mb-1">
              Anestesia — Dirección / Turno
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

        {/* ==================== HOJA A4 DEL SOBRE (ROTADA 180° PARA IMPRESIÓN CON SOLAPA AL REVÉS) ==================== */}
        <div className="overflow-x-auto pb-2">
          <div
            className="print-only-container sobre-a4-sheet bg-white text-slate-900 mx-auto border border-slate-300 shadow-xl relative"
            style={{
              width: '210mm',
              minHeight: '297mm',
              padding: '7mm',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                transform: rotate180 ? 'rotate(180deg)' : 'none',
                transformOrigin: 'center center',
                transition: 'transform 0.25s ease',
              }}
              className="h-full flex flex-col justify-between border-[2px] border-slate-900 rounded-xl overflow-hidden"
            >
              {/* 1. GRÁFICA DE RUTA / TRAZABILIDAD QUE DEBE RECORRER EL PACIENTE */}
              <div className="bg-gradient-to-r from-sky-900 via-sky-800 to-cyan-800 text-white px-4 py-3 border-b-2 border-slate-900">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-cyan-200">
                    Ruta de Trazabilidad del Paciente · Preparación Quirúrgica
                  </span>
                  <span className="text-[10px] font-bold bg-white/15 px-2.5 py-0.5 rounded-full">
                    {rotate180 ? 'ROTADO 180° — SOLAPA INVERTIDA' : 'VISTA 0°'}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-[10px]">
                  <div className="bg-white/10 rounded-lg p-2 border border-white/15">
                    <div className="font-black text-cyan-200">PASO 1 · ESTUDIOS</div>
                    <div className="font-semibold leading-tight mt-0.5">Análisis + ECG Informado en este sobre</div>
                  </div>
                  <div className="bg-white/10 rounded-lg p-2 border border-white/15">
                    <div className="font-black text-amber-300">PASO 2 · ANESTESIA</div>
                    <div className="font-semibold leading-tight mt-0.5">Visita pre-anestésica ({anestesistaHora})</div>
                  </div>
                  <div className="bg-white/10 rounded-lg p-2 border border-white/15">
                    <div className="font-black text-emerald-300">PASO 3 · AYUNO Y ROPA</div>
                    <div className="font-semibold leading-tight mt-0.5">Ayuno estricto y sin objetos metálicos</div>
                  </div>
                  <div className="bg-white/10 rounded-lg p-2 border border-white/15">
                    <div className="font-black text-sky-200">PASO 4 · ADMISIÓN</div>
                    <div className="font-semibold leading-tight mt-0.5">Internación {formatFechaAR(cirugia.fechaCx) || 'A confirmar'} {cirugia.hora || ''}</div>
                  </div>
                </div>
              </div>

              {/* 2. CUERPO PRINCIPAL EN 2 COLUMNAS (IZQUIERDA: PACIENTE + ANESTESIOLOGÍA | DERECHA: INTERNACIÓN/AYUNO + CIRUGÍA) */}
              <div className="grid grid-cols-12 flex-1 divide-x-2 divide-slate-900">
                {/* COLUMNA IZQUIERDA */}
                <div className="col-span-5 flex flex-col justify-between divide-y-2 divide-slate-900">
                  {/* Esquina superior izquierda: DATOS DEL PACIENTE (para Admisión) */}
                  <div className="p-3.5 space-y-2 bg-sky-50/40">
                    <div className="flex items-center justify-between border-b-2 border-slate-900 pb-1">
                      <span className="text-xs font-black uppercase tracking-wide text-slate-900">
                        Datos del Paciente
                      </span>
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-900 text-white">
                        Admisión
                      </span>
                    </div>

                    <div className="space-y-1 text-[11px] leading-snug">
                      <div><span className="font-extrabold">PACIENTE:</span> <span className="font-black text-slate-950">{ingreso?.apellidoNombre || '—'}</span></div>
                      <div><span className="font-extrabold">HISTORIA CLÍNICA:</span> <span className="font-mono font-bold">{ingreso?.hc || '—'}</span></div>
                      <div><span className="font-extrabold">DNI:</span> <span className="font-mono font-bold">{formatDniPuntos(ingreso?.dni) || '—'}</span></div>
                      <div><span className="font-extrabold">N° SINIESTRO:</span> <span className="font-mono font-extrabold text-sky-900">{cirugia.nroSiniestro || '—'}</span></div>
                      <div><span className="font-extrabold">ART:</span> <span className="font-bold">{ingreso?.art || '—'}</span></div>
                      <div><span className="font-extrabold">EMPRESA:</span> <span className="font-semibold">{ingreso?.empresa || '—'}</span></div>
                      <div><span className="font-extrabold">CEL.:</span> <span className="font-mono font-bold">{ingreso?.telefono || '—'}</span></div>
                      <div><span className="font-extrabold">EDAD:</span> <span className="font-bold">{edad !== '' ? `${edad} AÑOS` : '—'}</span></div>
                    </div>
                  </div>

                  {/* Debajo: DATOS Y DIRECCIÓN DE ANESTESIOLOGÍA */}
                  <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between bg-amber-50/35">
                    <div className="space-y-2">
                      <div className="border-b-2 border-slate-900 pb-1">
                        <span className="text-xs font-black uppercase tracking-wide text-slate-900">
                          Datos Anestesistas · Visita Pre-Anestésica
                        </span>
                      </div>
                      <p className="text-[10px] font-semibold text-slate-700 leading-tight">
                        Siempre que entregamos este sobre con <strong>análisis y electro informado</strong>, debe realizar la visita pre-anestésica:
                      </p>
                      <div className="bg-white border border-slate-800 rounded-lg p-2.5 text-center space-y-1">
                        <div className="text-xs font-black text-slate-950">{anestesistaDir}</div>
                        <div className="text-sm font-black text-sky-800">{anestesistaHora}</div>
                        <div className="text-[10px] font-black uppercase text-rose-700">
                          LLEVAR COPIA DE LA DENUNCIA + ESTUDIOS
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-2">
                      <div className="text-[9.5px] font-bold uppercase text-slate-600">
                        Constancia / Notas Pre-Anestésicas:
                      </div>
                      <div className="border-b border-slate-700 h-4" />
                      <div className="border-b border-slate-700 h-4" />
                      <div className="border-b border-slate-700 h-4" />
                    </div>
                  </div>
                </div>

                {/* COLUMNA DERECHA */}
                <div className="col-span-7 flex flex-col justify-between divide-y-2 divide-slate-900">
                  {/* Superior derecha: INTERNACIÓN, HORARIO Y AYUNO */}
                  <div className="p-3.5 space-y-2.5">
                    <div className="border-b-2 border-slate-900 pb-1 flex items-center justify-between">
                      <span className="text-xs font-black uppercase tracking-wide text-slate-900">
                        Internación Quirúrgica, Horario y Ayuno
                      </span>
                      <span className="text-[10px] font-mono font-bold text-slate-600">
                        {PRESTADOR_INFO.nombre}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 bg-slate-100 border border-slate-300 rounded-lg p-2.5 text-[11px]">
                      <div>
                        <span className="font-extrabold">FECHA CX:</span>{' '}
                        <span className="font-black text-sm text-slate-950">
                          {formatFechaAR(cirugia.fechaCx) || 'A CONFIRMAR'}
                        </span>
                      </div>
                      <div>
                        <span className="font-extrabold">HORA:</span>{' '}
                        <span className="font-black text-sm text-sky-900">
                          {cirugia.hora || '07:00'} HS
                        </span>
                      </div>
                      <div className="col-span-2">
                        <span className="font-extrabold">LUGAR:</span>{' '}
                        <span className="font-bold">{internacionLugar}</span>
                      </div>
                      <div className="col-span-2 text-[10px] leading-tight">
                        <span className="font-extrabold">DIRECCIÓN:</span> {internacionDir}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-[11px] font-black uppercase tracking-wide text-slate-950 bg-sky-100 px-2 py-1 rounded border border-sky-300">
                        Preparación para Cirugía con Anestesia — Ayuno
                      </div>
                      <ul className="text-[10px] leading-snug space-y-1 pt-1 text-slate-900 font-medium">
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

                  {/* Inferior derecha: DETALLES DE CIRUGÍA, CIRUJANO Y ORTOPEDIA */}
                  <div className="p-3.5 space-y-2 bg-slate-50/60">
                    <div className="border-b-2 border-slate-900 pb-1">
                      <span className="text-xs font-black uppercase tracking-wide text-slate-900">
                        Detalles de Cirugía · Quién Opera y Material
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10.5px]">
                      <div className="col-span-2">
                        <span className="font-extrabold">PROFESIONAL QUE OPERA (TRATANTE):</span>{' '}
                        <span className="font-black text-slate-950">{cirugia.profesional || '—'}</span>
                      </div>
                      <div>
                        <span className="font-extrabold">RADIOSCOPIA / ARCO EN C:</span>{' '}
                        <span className="font-bold">{cirugia.arcoC || 'NO'}</span>
                      </div>
                      <div>
                        <span className="font-extrabold">COMPLEJIDAD:</span>{' '}
                        <span className="font-bold">{cirugia.complejidad || '—'}</span>
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <div className="text-[10px] font-extrabold uppercase text-slate-700">
                        Código NUN / OYT y Cirugía Indicada:
                      </div>
                      <div className="border border-slate-800 rounded-lg p-2 bg-white space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold text-sky-900">
                          <span>CÓDIGO: {cirugia.codigo || '—'}</span>
                          <span>ESTADO: {cirugia.estado || 'AUTORIZADA'}</span>
                        </div>
                        <div className="text-[10.5px] font-semibold text-slate-950 whitespace-pre-line leading-snug">
                          {descLines.length > 0 ? descLines.join('\n') : cirugia.tipoCirugia || '—'}
                        </div>
                      </div>
                    </div>

                    <div className="pt-1 text-[10.5px] flex items-center justify-between bg-white border border-slate-800 rounded-lg px-2.5 py-1.5">
                      <span className="font-extrabold uppercase text-slate-800">Ortopedia Proveedora:</span>
                      <span className="font-black text-sky-900">
                        {ortopediaVal || cirugia.ortopedia || 'A CONFIRMAR / SIN ASIGNAR'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. PIE DEL SOBRE CON LOGO INSTITUCIONAL */}
              <div className="bg-slate-900 text-white px-4 py-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {activeLogo && (
                    <span className="bg-white px-2 py-1 rounded-md inline-flex items-center">
                      <img src={activeLogo} alt="Policlínica San Rafael" className="h-6 w-auto object-contain" />
                    </span>
                  )}
                  <span className="text-[11px] font-black tracking-wider uppercase">
                    DPTO DE GESTIÓN DE ART - POLICLINICA SAN RAFAEL
                  </span>
                </div>
                <span className="text-[9.5px] text-slate-300 font-medium">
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
