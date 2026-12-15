import React from 'react';
import { PRESTADOR_INFO } from '../data/initialData';
import { calcularEdad, formatFechaAR, fechaLargaHoy, formatDniPuntos } from '../utils/helpers';

function ClinicLogoHeader({ logoUrl, subtitle }) {
  return (
    <div className="flex items-center justify-between border-b-2 border-slate-900 pb-3 mb-4">
      <div className="flex items-center gap-3">
        {logoUrl ? (
          <img src={logoUrl} alt="Logo Policlínica" className="h-14 w-auto object-contain" />
        ) : (
          <div className="border-2 border-sky-600 px-3 py-1.5 rounded">
            <div className="text-lg font-black tracking-tight text-sky-700 leading-none">POLICLÍNICA</div>
            <div className="text-[11px] font-bold tracking-widest text-slate-600">SAN RAFAEL · A.M.E.G.</div>
          </div>
        )}
      </div>
      <div className="text-right text-xs text-slate-700 leading-tight">
        <div className="font-bold text-slate-900 uppercase">{subtitle}</div>
        <div>{PRESTADOR_INFO.calle} {PRESTADOR_INFO.nro} - {PRESTADOR_INFO.localidad}, {PRESTADOR_INFO.provincia}</div>
        <div>Tel. {PRESTADOR_INFO.telConsultorios} / {PRESTADOR_INFO.telFijoPlain}</div>
      </div>
    </div>
  );
}

function DoctorSignatureBlock({ medico, compact = false }) {
  if (!medico) {
    return (
      <div className="text-center pt-6 w-56">
        <div className="border-t border-black pt-1 text-[10px] font-semibold">Firma y Sello Médico c/N° de Matrícula</div>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center justify-end w-56 text-center">
      {medico.firmaUrl ? (
        <img
          src={medico.firmaUrl}
          alt={medico.nombre}
          className={`${compact ? 'h-16' : 'h-24'} w-auto object-contain signature-blend mb-0.5`}
        />
      ) : (
        <div className={`${compact ? 'h-10' : 'h-14'} flex items-end justify-center pb-1`}>
          <div className="w-44 border-t border-black" />
        </div>
      )}
      <div className="text-[10px] font-bold text-black leading-tight">{medico.nombre}</div>
      <div className="text-[9px] text-slate-700 leading-tight">{medico.especialidad}</div>
      <div className="text-[9px] font-semibold text-black leading-tight">{medico.matricula}</div>
    </div>
  );
}

function BoxCheck({ checked }) {
  return (
    <span className="inline-flex items-center justify-center w-3.5 h-3.5 border border-black text-[10px] font-black leading-none mr-1 align-middle">
      {checked ? '✓' : ''}
    </span>
  );
}

function AmegStampBox() {
  return (
    <div className="border border-slate-700 px-2.5 py-1.5 text-center leading-tight text-[9px] font-bold text-slate-900 w-44">
      <div>Asociación Mutual de</div>
      <div>Emprendimientos Generales</div>
      <div className="text-[11px] font-black tracking-widest mt-0.5">AMEG</div>
      <div>CUIT-{PRESTADOR_INFO.cuit}</div>
    </div>
  );
}

/* ==================== RP / PEDIDO MÉDICO (RECETARIO EXACTO 11 × 17 CM, LETRA +1PT Y FIRMA GRANDE) ==================== */
export function DocumentRP({ ingreso, medico, form, logoUrl, prestador }) {
  const activeLogo = prestador?.logoUrl || logoUrl;
  const activeNombre = prestador?.nombre || 'POLICLÍNICA SAN RAFAEL · A.M.E.G.';
  const activeDireccion = prestador?.direccion || `${PRESTADOR_INFO.calle} ${PRESTADOR_INFO.nro} - ${PRESTADOR_INFO.localidad}`;
  const activeTelefono = prestador?.telefono || `Tel. ${PRESTADOR_INFO.telConsultorios} / ${PRESTADOR_INFO.telFijoPlain}`;

  return (
    <div
      className="print-only-container print-a5 bg-white text-black rounded-2xl shadow-lg mx-auto border border-black/10 flex flex-col justify-between"
      style={{ width: '110mm', height: '170mm', padding: '3mm 4mm', boxSizing: 'border-box' }}
    >
      <div>
        {/* Encabezado 11x17 con tipografía +1pt */}
        <div className="flex items-center justify-between gap-2 border-b-[1.5px] border-slate-900 pb-1.5 mb-2">
          <div className="flex items-center gap-1.5 min-w-0">
            {activeLogo ? (
              <img src={activeLogo} alt={activeNombre} className="h-10 max-w-[38mm] w-auto object-contain" />
            ) : (
              <div className="border border-sky-600 px-1.5 py-0.5 rounded">
                <div className="text-[11px] font-black tracking-tight text-sky-700 leading-none truncate max-w-[36mm]">
                  {prestador?.nombre ? prestador.nombre : 'POLICLÍNICA'}
                </div>
                {!prestador?.nombre && (
                  <div className="text-[8px] font-bold tracking-wider text-slate-600">SAN RAFAEL · A.M.E.G.</div>
                )}
              </div>
            )}
          </div>
          <div className="text-right text-[9.5px] text-slate-800 leading-tight shrink-0 max-w-[58mm]">
            <div className="font-bold text-slate-900 uppercase truncate">{form.subtitulo || 'CONSULTORIOS EXTERNOS · RP'}</div>
            <div className="truncate">{activeDireccion}</div>
            <div className="truncate">{activeTelefono}</div>
          </div>
        </div>

        {/* Datos del paciente (+1pt) */}
        <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[10px] border border-slate-900 px-2 py-1.5 mb-2 bg-slate-50 leading-tight">
          <div className="truncate"><span className="font-bold">SINIESTRO:</span> {ingreso?.nroSiniestro || '—'}</div>
          <div className="truncate"><span className="font-bold">HC:</span> {ingreso?.hc || '—'}</div>
          <div className="truncate"><span className="font-bold">ART:</span> {ingreso?.art || '—'}</div>
          <div className="truncate"><span className="font-bold">DNI:</span> {formatDniPuntos(ingreso?.dni) || '—'}</div>
          <div className="col-span-2 truncate"><span className="font-bold">PACIENTE:</span> {ingreso?.apellidoNombre || '—'}</div>
        </div>

        {/* Cuerpo RP (+1pt) */}
        <div className="mb-1.5">
          <div className="text-[10.5px] font-black uppercase tracking-wide border-b border-slate-400 pb-0.5 mb-1">
            {form.etiquetaCuerpo || 'RP / SOLICITO:'}
          </div>
          <div className="h-[59mm] overflow-hidden whitespace-pre-wrap text-[11px] leading-snug p-1.5 border border-slate-200 rounded">
            {form.solicito || '—'}
          </div>
        </div>

        {/* Diagnóstico (+1pt) */}
        <div className="mb-1">
          <div className="text-[10.5px] font-black uppercase tracking-wide border-b border-slate-400 pb-0.5 mb-1">DIAGNÓSTICO:</div>
          <div className="min-h-[11mm] max-h-[15mm] overflow-hidden whitespace-pre-wrap text-[10.5px] leading-tight p-1.5 border border-slate-200 rounded">
            {form.diagnostico || '—'}
          </div>
        </div>
      </div>

      {/* Pie: Fecha (+1pt) + Firma más grande */}
      <div className="flex items-end justify-between pt-0.5">
        <div className="text-[10.5px]">
          <span className="font-bold">FECHA:</span> {formatFechaAR(form.fecha)}
          <div className="no-print text-[8px] text-slate-400 mt-0.5">Recetario 11 × 17 cm (100% real)</div>
        </div>
        <div className="flex flex-col items-center justify-end w-52 text-center">
          {medico?.firmaUrl ? (
            <img src={medico.firmaUrl} alt={medico.nombre} className="h-20 max-w-[50mm] w-auto object-contain signature-blend mb-0.5" />
          ) : (
            <div className="h-12 flex items-end justify-center pb-0.5">
              <div className="w-40 border-t border-black" />
            </div>
          )}
          <div className="text-[9.5px] font-bold text-black leading-tight">{medico?.nombre || 'Firma y Sello Médico'}</div>
          {medico?.especialidad && <div className="text-[8.5px] text-slate-700 leading-tight">{medico.especialidad}</div>}
          {medico?.matricula && <div className="text-[8.5px] font-semibold text-black leading-tight">{medico.matricula}</div>}
        </div>
      </div>
    </div>
  );
}

/* ==================== INFORME ECG ==================== */
export function DocumentECG({ ingreso, medico, form, logoUrl }) {
  const edad = calcularEdad(ingreso?.fechaNac);
  return (
    <div className="print-only-container bg-white text-black p-8 rounded-2xl shadow-lg max-w-[794px] mx-auto border border-black/10">
      <div className="flex items-center justify-between border-b-2 border-slate-900 pb-3 mb-3">
        {logoUrl ? (
          <img src={logoUrl} alt="Logo Policlínica" className="h-14 w-auto object-contain" />
        ) : (
          <div>
            <div className="text-xl font-black text-sky-700 leading-none">POLICLÍNICA</div>
            <div className="text-xs font-bold text-slate-600">SAN RAFAEL A.M.E.G.</div>
          </div>
        )}
        <div className="text-right text-xs text-slate-700">
          <div className="capitalize font-semibold">{fechaLargaHoy(form.fecha)}</div>
        </div>
      </div>

      <h1 className="text-center text-lg font-black uppercase tracking-wider bg-slate-900 text-white py-1.5 mb-4">
        INFORME DE ELECTROCARDIOGRAMA
      </h1>

      <div className="text-xs font-black uppercase bg-slate-200 px-2 py-1 border border-slate-800 border-b-0">
        DATOS DEL PACIENTE
      </div>
      <div className="grid grid-cols-3 gap-y-2 gap-x-3 text-xs border border-slate-800 p-3 mb-4">
        <div className="col-span-2"><span className="font-bold">APELLIDO Y NOMBRE:</span> {ingreso?.apellidoNombre || '—'}</div>
        <div><span className="font-bold">EDAD:</span> {edad !== '' ? `${edad} años` : '—'}</div>
        <div><span className="font-bold">ART/SEGURO:</span> {ingreso?.art || '—'}</div>
        <div><span className="font-bold">DNI:</span> {formatDniPuntos(ingreso?.dni) || '—'}</div>
        <div><span className="font-bold">HISTORIA CLÍNICA:</span> {ingreso?.hc || '—'}</div>
        <div><span className="font-bold">N° DE SINIESTRO:</span> {ingreso?.nroSiniestro || '—'}</div>
        <div><span className="font-bold">TELÉFONO:</span> {ingreso?.telefono || '—'}</div>
        <div><span className="font-bold">MÉDICO TRATANTE:</span> {form.medicoTratante || '—'}</div>
        <div className="col-span-3 pt-1 border-t border-slate-300">
          <span className="font-bold">PRÁCTICA A REALIZAR / CIRUGÍA INDICADA:</span> {form.practicaIndicada || '—'}
        </div>
      </div>

      <div className="border border-slate-800 p-4 space-y-3 text-xs mb-6">
        <div className="flex items-center gap-6">
          <span className="font-bold">ASPECTOS TÉCNICOS SATISFACTORIOS:</span>
          <span><BoxCheck checked={form.tecnicosSatisfactorios} /> SI</span>
          <span><BoxCheck checked={!form.tecnicosSatisfactorios} /> NO</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div><span className="font-bold">FRECUENCIA:</span> {form.frecuencia || '____'} /min</div>
          <div><span className="font-bold">RITMO:</span> <BoxCheck checked={form.ritmoSinusal} /> Sinusal</div>
          <div><span className="font-bold">OTRO:</span> {form.ritmoOtro || '________'}</div>
        </div>
        <div className="grid grid-cols-5 gap-2 pt-1">
          <div><span className="font-bold">PR:</span> {form.pr || '___'} /s</div>
          <div><span className="font-bold">P:</span> {form.ondaP || '___'}</div>
          <div><span className="font-bold">QRS:</span> {form.qrs || '___'} /s</div>
          <div><span className="font-bold">QT:</span> {form.qt || '___'} /s</div>
          <div><span className="font-bold">Eje QRS:</span> {form.ejeQrs || '___'}</div>
        </div>
        <div className="pt-2">
          <div className="font-bold mb-1">OBSERVACIONES:</div>
          <div className="min-h-[60px] border border-slate-300 p-2 rounded whitespace-pre-wrap">{form.observaciones || ''}</div>
        </div>
        <div>
          <div className="font-bold mb-1">CONCLUSIÓN:</div>
          <div className="min-h-[60px] border border-slate-300 p-2 rounded whitespace-pre-wrap font-semibold">{form.conclusion || ''}</div>
        </div>
      </div>

      <div className="flex justify-end mt-8 mb-6">
        <DoctorSignatureBlock medico={medico} />
      </div>

      <div className="text-[10px] text-center border-t border-slate-400 pt-2 text-slate-600 font-semibold">
        DPTO DE GESTIÓN DE SEGUROS Y ART - CNEL SUÁREZ 1000 - CONSULTORIOS EXTERNOS - POLICLÍNICA SAN RAFAEL
      </div>
    </div>
  );
}

/* ==================== PROTOCOLO QUIRÚRGICO ==================== */
export function DocumentPQ({ ingreso, medico, form, logoUrl }) {
  return (
    <div className="print-only-container bg-white text-black p-7 rounded-2xl shadow-lg max-w-[794px] mx-auto border border-black/10 text-xs">
      <ClinicLogoHeader logoUrl={logoUrl} subtitle="PROTOCOLO QUIRÚRGICO" />

      <div className="grid grid-cols-3 gap-2 border border-slate-900 p-2.5 mb-3">
        <div className="col-span-2"><span className="font-bold">PACIENTE:</span> {ingreso?.apellidoNombre || '—'}</div>
        <div><span className="font-bold">N° AFILIADO / DNI:</span> {formatDniPuntos(ingreso?.dni) || '—'}</div>
        <div><span className="font-bold">SERVICIO:</span> {form.servicio || 'TRAUMATOLOGÍA'}</div>
        <div><span className="font-bold">HC:</span> {ingreso?.hc || '—'}</div>
        <div><span className="font-bold">FECHA:</span> {formatFechaAR(form.fecha)}</div>
        <div className="col-span-2"><span className="font-bold">COBERTURA MÉDICA:</span> {ingreso?.art || '—'}</div>
        <div><span className="font-bold">SINIESTRO:</span> {ingreso?.nroSiniestro || '—'}</div>
      </div>

      <div className="grid grid-cols-2 gap-2 border border-slate-900 p-2.5 mb-3">
        <div><span className="font-bold">CIRUJANO:</span> {medico?.nombre || '—'}</div>
        <div><span className="font-bold">1ER AYUDANTE:</span> {form.ayudante1 || '—'}</div>
        <div><span className="font-bold">2DO AYUDANTE:</span> {form.ayudante2 || '—'}</div>
        <div><span className="font-bold">ANESTESISTA:</span> {form.anestesista || '—'}</div>
        <div><span className="font-bold">TIPO DE ANESTESIA:</span> {form.tipoAnestesia || '—'}</div>
        <div>
          <span className="font-bold">MODALIDAD:</span> <BoxCheck checked={form.modalidad === 'PROGRAMADA'} /> PROGRAMADA &nbsp; <BoxCheck checked={form.modalidad === 'GUARDIA'} /> GUARDIA
        </div>
        <div><span className="font-bold">HORARIO INICIO:</span> {form.horaInicio || '—'} &nbsp;|&nbsp; <span className="font-bold">FIN:</span> {form.horaFin || '—'}</div>
        <div><span className="font-bold">ANATOMÍA PATOLÓGICA:</span> {form.anatomiaPatologica || 'NO'}</div>
        <div className="col-span-2"><span className="font-bold">ESTUDIOS INTRAOPERATORIOS:</span> {form.estudiosIntra || '—'}</div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="border border-slate-900">
          <div className="bg-slate-200 font-bold px-2 py-1 border-b border-slate-900">DIAGNÓSTICO PREOPERATORIO</div>
          <div className="p-2 min-h-[30px]">{form.diagPre || '—'}</div>
        </div>
        <div className="border border-slate-900">
          <div className="bg-slate-200 font-bold px-2 py-1 border-b border-slate-900">DIAGNÓSTICO POSTOPERATORIO</div>
          <div className="p-2 min-h-[30px]">{form.diagPost || '—'}</div>
        </div>
        <div className="border border-slate-900">
          <div className="bg-slate-200 font-bold px-2 py-1 border-b border-slate-900">HALLAZGOS INTRAOPERATORIOS</div>
          <div className="p-2 min-h-[30px] whitespace-pre-wrap">{form.hallazgos || '—'}</div>
        </div>
        <div className="border border-slate-900">
          <div className="bg-slate-200 font-bold px-2 py-1 border-b border-slate-900">PROCEDIMIENTO QUIRÚRGICO</div>
          <div className="p-2.5 min-h-[210px] whitespace-pre-wrap leading-relaxed">{form.procedimiento || '—'}</div>
        </div>
      </div>

      <div className="flex justify-end mt-6">
        <DoctorSignatureBlock medico={medico} />
      </div>
    </div>
  );
}

/* ==================== PMI REAL (EXACTO SRT) ==================== */
export function DocumentPMIReal({ ingreso, medico, form }) {
  const contingencias = ['Accidente de trabajo', 'Accidente en itinere', 'Enfermedad profesional', 'Intercurrencia'];
  return (
    <div className="print-only-container bg-white text-black p-6 rounded-2xl shadow-lg max-w-[794px] mx-auto border border-black/10 text-[10.5px] leading-snug">
      {/* Encabezado Oficial */}
      <div className="grid grid-cols-12 gap-2 items-center mb-2">
        <div className="col-span-6 space-y-1">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-black">ART:</span>
            <span className="flex-1 border-b border-black font-bold italic text-sm px-2 text-center">{ingreso?.art || ''}</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-bold">N° DE SINIESTRO:</span>
            <span className="flex-1 border-b border-black font-semibold px-2 text-center">{ingreso?.nroSiniestro || ''}</span>
          </div>
        </div>
        <div className="col-span-6 border-2 border-black p-2 text-center font-black text-sm leading-tight uppercase">
          <div>CONSTANCIA DE</div>
          <div>PARTE MÉDICO DE INGRESO</div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-2 text-[10px]">
        <span className="font-bold">Tipo de contingencia:</span>
        {contingencias.map((c) => (
          <span key={c}><BoxCheck checked={form.tipoContingencia === c} />{c}</span>
        ))}
      </div>

      {/* DATOS DEL TRABAJADOR */}
      <div className="bg-black text-white font-bold px-2 py-0.5 uppercase tracking-wide text-[10px]">DATOS DEL TRABAJADOR</div>
      <div className="border border-black border-t-0 p-2 space-y-1.5 mb-2">
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-7 flex gap-1"><span className="font-semibold">Apellido y Nombre:</span><span className="flex-1 border-b border-black italic font-bold px-1">{ingreso?.apellidoNombre || ''}</span></div>
          <div className="col-span-5 flex gap-1"><span className="font-semibold">CUIT/DNI N°:</span><span className="flex-1 border-b border-black italic font-bold px-1 text-center">{formatDniPuntos(ingreso?.dni) || ''}</span></div>
        </div>
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-6 flex gap-1"><span className="font-semibold">Fecha de Nacimiento:</span><span className="flex-1 border-b border-black px-1 text-center">{formatFechaAR(ingreso?.fechaNac)}</span></div>
          <div className="col-span-6 flex items-center gap-2"><span className="font-semibold">Sexo:</span><BoxCheck checked={ingreso?.sexo === 'M'} />M &nbsp; <BoxCheck checked={ingreso?.sexo === 'F'} />F</div>
        </div>
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-5 flex gap-1"><span className="font-semibold">Calle:</span><span className="flex-1 border-b border-black italic px-1">{ingreso?.domicilio || ''}</span></div>
          <div className="col-span-2 flex gap-1"><span className="font-semibold">Nro.:</span><span className="flex-1 border-b border-black text-center">{ingreso?.nro || ''}</span></div>
          <div className="col-span-1 flex gap-1"><span className="font-semibold">Piso:</span><span className="flex-1 border-b border-black text-center">{ingreso?.piso || ''}</span></div>
          <div className="col-span-1 flex gap-1"><span className="font-semibold">Dpto.:</span><span className="flex-1 border-b border-black text-center">{ingreso?.dpto || ''}</span></div>
          <div className="col-span-3 flex gap-1"><span className="font-semibold">Localidad:</span><span className="flex-1 border-b border-black italic px-1">{ingreso?.localidad || ''}</span></div>
        </div>
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-3 flex gap-1"><span className="font-semibold">Provincia:</span><span className="flex-1 border-b border-black italic px-1">{ingreso?.provincia || 'MENDOZA'}</span></div>
          <div className="col-span-2 flex gap-1"><span className="font-semibold">CP:</span><span className="flex-1 border-b border-black text-center">{ingreso?.cp || '5600'}</span></div>
          <div className="col-span-3 flex gap-1"><span className="font-semibold">Tel. Fijo: DDN</span><span className="flex-1 border-b border-black px-1">{ingreso?.telFijo || ''}</span></div>
          <div className="col-span-4 flex gap-1"><span className="font-semibold">Tel. Móvil:</span><span className="flex-1 border-b border-black italic px-1">{ingreso?.telefono || ''}</span></div>
        </div>
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-6 flex gap-1"><span className="font-semibold">Tel. Alternativo:</span><span className="flex-1 border-b border-black px-1">{form.telAlternativo || ''}</span></div>
          <div className="col-span-6 flex gap-1"><span className="font-semibold">E-mail:</span><span className="flex-1 border-b border-black px-1">{form.emailTrabajador || ''}</span></div>
        </div>
      </div>

      {/* DATOS DEL EMPLEADOR */}
      <div className="bg-black text-white font-bold px-2 py-0.5 uppercase tracking-wide text-[10px]">DATOS DEL EMPLEADOR</div>
      <div className="border border-black border-t-0 p-2 space-y-1.5 mb-2">
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-7 flex gap-1"><span className="font-semibold">Nombre de la Empresa:</span><span className="flex-1 border-b border-black italic font-bold px-1">{ingreso?.empresa || ''}</span></div>
          <div className="col-span-5 flex gap-1"><span className="font-semibold">CUIT:</span><span className="flex-1 border-b border-black italic font-bold px-1 text-center">{ingreso?.cuit || ''}</span></div>
        </div>
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-8 flex gap-1"><span className="font-semibold">Domicilio Completo:</span><span className="flex-1 border-b border-black px-1">{form.domicilioEmpleador || ''}</span></div>
          <div className="col-span-4 flex gap-1"><span className="font-semibold">Tel.:</span><span className="flex-1 border-b border-black px-1">{form.telEmpleador || ''}</span></div>
        </div>
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-4 flex gap-1"><span className="font-semibold">Nombre del contacto:</span><span className="flex-1 border-b border-black px-1">{form.contactoEmpleador || ''}</span></div>
          <div className="col-span-4 flex gap-1"><span className="font-semibold">Celular:</span><span className="flex-1 border-b border-black px-1">{form.celEmpleador || ''}</span></div>
          <div className="col-span-4 flex gap-1"><span className="font-semibold">E-mail:</span><span className="flex-1 border-b border-black px-1">{form.emailEmpleador || ''}</span></div>
        </div>
        <div className="grid grid-cols-12 gap-2 pt-1 border-t border-slate-200">
          <div className="col-span-12 flex gap-1"><span className="font-semibold">Nombre del establecimiento donde ocurrió el accidente:</span><span className="flex-1 border-b border-black px-1">{form.establecimientoAccidente || ''}</span></div>
          <div className="col-span-8 flex gap-1"><span className="font-semibold">Domicilio Completo:</span><span className="flex-1 border-b border-black px-1">{form.domicilioAccidente || ''}</span></div>
          <div className="col-span-4 flex gap-1"><span className="font-semibold">Tel.:</span><span className="flex-1 border-b border-black px-1"></span></div>
        </div>
      </div>

      {/* DATOS DEL PRESTADOR */}
      <div className="bg-black text-white font-bold px-2 py-0.5 uppercase tracking-wide text-[10px]">DATOS DEL PRESTADOR</div>
      <div className="border border-black border-t-0 p-2 space-y-1.5 mb-2">
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-7 flex gap-1"><span className="font-semibold">Nombre del Establecimiento Asistencial:</span><span className="flex-1 border-b border-black italic font-bold text-center">{PRESTADOR_INFO.nombre}</span></div>
          <div className="col-span-5 flex gap-1"><span className="font-semibold">CUIT:</span><span className="flex-1 border-b border-black italic font-bold text-center">{PRESTADOR_INFO.cuit}</span></div>
        </div>
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-5 flex gap-1"><span className="font-semibold">Calle:</span><span className="flex-1 border-b border-black italic font-bold px-1">{PRESTADOR_INFO.calle}</span></div>
          <div className="col-span-2 flex gap-1"><span className="font-semibold">Nro.:</span><span className="flex-1 border-b border-black italic font-bold text-center">{PRESTADOR_INFO.nro}</span></div>
          <div className="col-span-1 flex gap-1"><span className="font-semibold">Piso:</span><span className="flex-1 border-b border-black"></span></div>
          <div className="col-span-1 flex gap-1"><span className="font-semibold">Dpto.:</span><span className="flex-1 border-b border-black"></span></div>
          <div className="col-span-3 flex gap-1"><span className="font-semibold">Localidad:</span><span className="flex-1 border-b border-black italic font-bold text-center">{PRESTADOR_INFO.localidad}</span></div>
        </div>
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-3 flex gap-1"><span className="font-semibold">Provincia:</span><span className="flex-1 border-b border-black italic font-bold text-center">{PRESTADOR_INFO.provincia}</span></div>
          <div className="col-span-2 flex gap-1"><span className="font-semibold">CP:</span><span className="flex-1 border-b border-black italic font-bold text-center">{PRESTADOR_INFO.cp}</span></div>
          <div className="col-span-4 flex gap-1"><span className="font-semibold">Tel. Fijo: DDN</span><span className="flex-1 border-b border-black italic font-bold text-center">{PRESTADOR_INFO.telFijo}</span></div>
          <div className="col-span-3 flex gap-1"><span className="font-semibold">Fax / E-mail:</span><span className="flex-1 border-b border-black"></span></div>
        </div>
      </div>

      {/* DESCRIPCIÓN DEL MOTIVO DE CONSULTA */}
      <div className="bg-black text-white font-bold px-2 py-0.5 uppercase tracking-wide text-[10px]">DESCRIPCIÓN DEL MOTIVO DE CONSULTA</div>
      <div className="border border-black border-t-0 p-2 space-y-1.5 mb-3">
        <div className="flex flex-wrap gap-4 text-[10px]">
          {contingencias.map((c) => (
            <span key={c}><BoxCheck checked={form.tipoContingencia === c} />{c}</span>
          ))}
        </div>
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-9 flex gap-1"><span className="font-semibold">Fecha del Accidente / Primera manifestación Invalidante:</span><span className="flex-1 border-b border-black text-center font-semibold">{formatFechaAR(form.fechaAccidente || ingreso?.fechaSiniestro)}</span></div>
          <div className="col-span-3 flex gap-1"><span className="font-semibold">Hora:</span><span className="flex-1 border-b border-black text-center">{form.horaAccidente || ''}</span></div>
        </div>
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-9 flex gap-1"><span className="font-semibold">Fecha de Inicio de la inasistencia laboral:</span><span className="flex-1 border-b border-black text-center font-semibold">{formatFechaAR(form.fechaInasistencia || form.fechaAtencion)}</span></div>
          <div className="col-span-3 flex gap-1"><span className="font-semibold">Hora:</span><span className="flex-1 border-b border-black text-center">{form.horaInasistencia || ''}</span></div>
        </div>
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-9 flex gap-1"><span className="font-semibold">Fecha de primera atención médica:</span><span className="flex-1 border-b border-black text-center font-semibold">{formatFechaAR(form.fechaAtencion || ingreso?.fechaAtencion)}</span></div>
          <div className="col-span-3 flex gap-1"><span className="font-semibold">Hora:</span><span className="flex-1 border-b border-black text-center">{form.horaAtencion || ''}</span></div>
        </div>
        <div>
          <div className="font-semibold">Descripción del motivo de consulta:</div>
          <div className="min-h-[42px] border border-slate-300 p-1.5 mt-0.5 uppercase whitespace-pre-wrap">{form.motivoConsulta || ''}</div>
        </div>
        <div>
          <div className="font-semibold">Diagnóstico:</div>
          <div className="min-h-[30px] border border-slate-300 p-1.5 mt-0.5 uppercase whitespace-pre-wrap">{form.diagnostico || ''}</div>
        </div>
        <div>
          <div className="font-semibold">Indicaciones / Tratamiento:</div>
          <div className="min-h-[30px] border border-slate-300 p-1.5 mt-0.5 uppercase whitespace-pre-wrap">{form.indicaciones || ''}</div>
        </div>
        <div className="grid grid-cols-12 gap-2 pt-1">
          <div className="col-span-5"><span className="font-semibold">Corresponde baja laboral:</span> SI: <BoxCheck checked={form.bajaLaboral === 'SI'} /> NO: <BoxCheck checked={form.bajaLaboral === 'NO'} /></div>
          <div className="col-span-4 flex gap-1"><span className="font-semibold">Fecha de próxima revisión:</span><span className="flex-1 border-b border-black text-center">{formatFechaAR(form.proximaRevision)}</span></div>
          <div className="col-span-3 flex gap-1"><span className="font-semibold">Hora:</span><span className="flex-1 border-b border-black text-center">{form.horaProximaRevision || ''}</span></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex gap-1"><span className="font-semibold">Fecha probable de alta (en caso de ser posible):</span><span className="flex-1 border-b border-black text-center">{formatFechaAR(form.fechaProbableAlta)}</span></div>
          <div className="flex gap-1"><span className="font-semibold">Fecha de retorno al trabajo:</span><span className="flex-1 border-b border-black text-center">{formatFechaAR(form.fechaRetorno)}</span></div>
        </div>
      </div>

      {/* Pie con sello AMEG y firmas */}
      <div className="grid grid-cols-12 gap-3 items-end pt-2">
        <div className="col-span-4 space-y-2">
          <AmegStampBox />
          <div className="text-[9.5px]">
            <div className="font-semibold">Lugar y Fecha de la Asistencia Médica:</div>
            <div className="border-b border-black capitalize italic font-semibold">San Rafael, {fechaLargaHoy(form.fechaAsistencia || form.fechaAtencion)}</div>
          </div>
        </div>
        <div className="col-span-4 text-center">
          <div className="h-14" />
          <div className="border-t border-black pt-1 text-[9.5px] font-semibold">Firma y Aclaración del Trabajador</div>
        </div>
        <div className="col-span-4 flex justify-center">
          <DoctorSignatureBlock medico={medico} compact />
        </div>
      </div>
    </div>
  );
}

/* ==================== ALTA MÉDICA / FIN DE TRATAMIENTO REAL (EXACTO SRT) ==================== */
export function DocumentAltaReal({ ingreso, medico, form }) {
  const contingencias = ['Accidente de trabajo', 'Accidente In Itinere', 'Enfermedad Profesional', 'Intercurrencia'];
  return (
    <div className="print-only-container bg-white text-black p-5 rounded-2xl shadow-lg max-w-[794px] mx-auto border border-black/10 text-[9.5px] leading-tight">
      {/* Encabezado Oficial */}
      <div className="grid grid-cols-12 gap-2 items-center mb-2">
        <div className="col-span-6 space-y-1">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-black">ART:</span>
            <span className="flex-1 border-b border-black font-bold italic text-sm px-2 text-center">{ingreso?.art || ''}</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-bold">N° DE SINIESTRO:</span>
            <span className="flex-1 border-b border-black font-semibold px-2 text-center">{ingreso?.nroSiniestro || ''}</span>
          </div>
        </div>
        <div className="col-span-6 border-2 border-black p-2 text-center font-black text-xs leading-tight uppercase">
          <div>CONSTANCIA DE</div>
          <div>ALTA MÉDICA / FIN DE TRATAMIENTO</div>
        </div>
      </div>

      {/* DATOS DEL TRABAJADOR */}
      <div className="bg-black text-white font-bold px-2 py-0.5 uppercase tracking-wide text-[9.5px]">DATOS DEL TRABAJADOR</div>
      <div className="border border-black border-t-0 p-1.5 space-y-1 mb-1.5">
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-7 flex gap-1"><span className="font-semibold">Apellido y Nombre:</span><span className="flex-1 border-b border-black italic font-bold px-1">{ingreso?.apellidoNombre || ''}</span></div>
          <div className="col-span-5 flex gap-1"><span className="font-semibold">CUIL/DNI N°:</span><span className="flex-1 border-b border-black italic font-bold px-1 text-center">{formatDniPuntos(ingreso?.dni) || ''}</span></div>
        </div>
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-5 flex gap-1"><span className="font-semibold">Fecha de Nacimiento:</span><span className="flex-1 border-b border-black text-center">{formatFechaAR(ingreso?.fechaNac)}</span></div>
          <div className="col-span-7 flex items-center gap-2"><span className="font-semibold">Sexo:</span> M <BoxCheck checked={ingreso?.sexo === 'M'} /> &nbsp; F <BoxCheck checked={ingreso?.sexo === 'F'} /></div>
        </div>
        <div className="grid grid-cols-12 gap-1.5">
          <div className="col-span-5 flex gap-1"><span className="font-semibold">Calle:</span><span className="flex-1 border-b border-black italic px-1">{ingreso?.domicilio || ''}</span></div>
          <div className="col-span-2 flex gap-1"><span className="font-semibold">Nro.:</span><span className="flex-1 border-b border-black text-center">{ingreso?.nro || ''}</span></div>
          <div className="col-span-1 flex gap-1"><span className="font-semibold">Piso:</span><span className="flex-1 border-b border-black text-center">{ingreso?.piso || ''}</span></div>
          <div className="col-span-1 flex gap-1"><span className="font-semibold">Dpto.:</span><span className="flex-1 border-b border-black text-center">{ingreso?.dpto || ''}</span></div>
          <div className="col-span-3 flex gap-1"><span className="font-semibold">Localidad:</span><span className="flex-1 border-b border-black italic px-1">{ingreso?.localidad || ''}</span></div>
        </div>
        <div className="grid grid-cols-12 gap-1.5">
          <div className="col-span-3 flex gap-1"><span className="font-semibold">Provincia:</span><span className="flex-1 border-b border-black italic px-1">{ingreso?.provincia || 'MENDOZA'}</span></div>
          <div className="col-span-2 flex gap-1"><span className="font-semibold">CP:</span><span className="flex-1 border-b border-black text-center">{ingreso?.cp || '5600'}</span></div>
          <div className="col-span-3 flex gap-1"><span className="font-semibold">Tel. Fijo: DDN</span><span className="flex-1 border-b border-black px-1">{ingreso?.telFijo || ''}</span></div>
          <div className="col-span-4 flex gap-1"><span className="font-semibold">Tel. Móvil:</span><span className="flex-1 border-b border-black italic px-1">{ingreso?.telefono || ''}</span></div>
        </div>
      </div>

      {/* DATOS DEL EMPLEADOR */}
      <div className="bg-black text-white font-bold px-2 py-0.5 uppercase tracking-wide text-[9.5px]">DATOS DEL EMPLEADOR</div>
      <div className="border border-black border-t-0 p-1.5 grid grid-cols-12 gap-2 mb-1.5">
        <div className="col-span-7 flex gap-1"><span className="font-semibold">Nombre de la Empresa:</span><span className="flex-1 border-b border-black italic font-bold px-1">{ingreso?.empresa || ''}</span></div>
        <div className="col-span-5 flex gap-1"><span className="font-semibold">CUIT:</span><span className="flex-1 border-b border-black italic font-bold text-center">{ingreso?.cuit || ''}</span></div>
      </div>

      {/* DATOS DEL PRESTADOR */}
      <div className="bg-black text-white font-bold px-2 py-0.5 uppercase tracking-wide text-[9.5px]">DATOS DEL PRESTADOR</div>
      <div className="border border-black border-t-0 p-1.5 space-y-1 mb-1.5">
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-7 flex gap-1"><span className="font-semibold">Nombre del Establecimiento Asistencial:</span><span className="flex-1 border-b border-black italic font-bold text-center">{PRESTADOR_INFO.nombre}</span></div>
          <div className="col-span-5 flex gap-1"><span className="font-semibold">CUIT:</span><span className="flex-1 border-b border-black italic font-bold text-center">{PRESTADOR_INFO.cuit}</span></div>
        </div>
        <div className="grid grid-cols-12 gap-1.5">
          <div className="col-span-5 flex gap-1"><span className="font-semibold">Calle:</span><span className="flex-1 border-b border-black italic font-bold px-1">{PRESTADOR_INFO.calle}</span></div>
          <div className="col-span-2 flex gap-1"><span className="font-semibold">Nro.:</span><span className="flex-1 border-b border-black italic font-bold text-center">{PRESTADOR_INFO.nro}</span></div>
          <div className="col-span-2 flex gap-1"><span className="font-semibold">Localidad:</span><span className="flex-1 border-b border-black italic font-bold text-center">{PRESTADOR_INFO.localidad}</span></div>
          <div className="col-span-3 flex gap-1"><span className="font-semibold">Provincia:</span><span className="flex-1 border-b border-black italic font-bold text-center">{PRESTADOR_INFO.provincia}</span></div>
        </div>
        <div className="grid grid-cols-12 gap-1.5">
          <div className="col-span-2 flex gap-1"><span className="font-semibold">CP:</span><span className="flex-1 border-b border-black italic font-bold text-center">{PRESTADOR_INFO.cp}</span></div>
          <div className="col-span-4 flex gap-1"><span className="font-semibold">Tel. Fijo: DDN</span><span className="flex-1 border-b border-black italic font-bold text-center">{PRESTADOR_INFO.telFijoPlain}</span></div>
          <div className="col-span-6 flex gap-1"><span className="font-semibold">Fax / E-mail:</span><span className="flex-1 border-b border-black"></span></div>
        </div>
      </div>

      {/* DESCRIPCIÓN DEL MOTIVO DE CONSULTA */}
      <div className="bg-black text-white font-bold px-2 py-0.5 uppercase tracking-wide text-[9.5px]">DESCRIPCIÓN DEL MOTIVO DE CONSULTA</div>
      <div className="border border-black border-t-0 p-1.5 space-y-1 mb-1.5">
        <div className="flex flex-wrap gap-3">
          {contingencias.map((c) => (
            <span key={c}><BoxCheck checked={form.tipoContingencia === c} />{c}</span>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="flex gap-1"><span className="font-semibold">Fecha Accidente:</span><span className="flex-1 border-b border-black text-center">{formatFechaAR(ingreso?.fechaSiniestro)}</span></div>
          <div className="flex gap-1"><span className="font-semibold">Inicio Inasistencia:</span><span className="flex-1 border-b border-black text-center">{formatFechaAR(form.fechaInasistencia || ingreso?.fechaSiniestro)}</span></div>
          <div className="flex gap-1"><span className="font-semibold">1ra Atención:</span><span className="flex-1 border-b border-black text-center">{formatFechaAR(ingreso?.fechaAtencion)}</span></div>
        </div>
        <div className="flex gap-1"><span className="font-semibold">Descripción del motivo de consulta:</span><span className="flex-1 border-b border-black uppercase">{form.motivoConsulta || ''}</span></div>
        <div className="flex gap-1"><span className="font-semibold">Diagnóstico:</span><span className="flex-1 border-b border-black font-bold uppercase">{form.diagnostico || ''}</span></div>
        <div className="flex gap-1"><span className="font-semibold">Indicaciones / Tratamiento:</span><span className="flex-1 border-b border-black font-bold uppercase">{form.indicaciones || ''}</span></div>
      </div>

      {/* DOS COLUMNAS OFICIALES: ALTA MÉDICA vs FIN DE TRATAMIENTO */}
      <div className="grid grid-cols-2 border border-black mb-1.5">
        {/* Columna Izquierda: CONSTANCIA DE ALTA MÉDICA */}
        <div className="border-r border-black p-1.5 space-y-1">
          <div className="font-black bg-slate-200 px-1.5 py-0.5 border border-black text-center">
            <BoxCheck checked={form.esAltaMedica} /> CONSTANCIA DE ALTA MÉDICA
          </div>
          <div>
            <span className="font-semibold">Tratamiento médico asistencial pendiente:</span> SI <BoxCheck checked={form.tratamientoPendiente === 'SI'} /> NO <BoxCheck checked={form.tratamientoPendiente === 'NO'} />
          </div>
          <div className="flex flex-wrap gap-2 pl-1">
            <span><BoxCheck checked={form.pendOdonto} />Odontología</span>
            <span><BoxCheck checked={form.pendDerma} />Dermatología</span>
            <span><BoxCheck checked={form.pendPsico} />Psicoterapia</span>
          </div>
          <div className="flex gap-1"><span className="font-semibold">Fecha de próxima revisión:</span><span className="flex-1 border-b border-black text-center">{formatFechaAR(form.proximaRevision)}</span></div>
          <div className="grid grid-cols-2 gap-1">
            <div className="flex gap-1"><span className="font-semibold">Retorno trabajo:</span><span className="flex-1 border-b border-black text-center font-bold">{formatFechaAR(form.fechaRetorno)}</span></div>
            <div className="flex gap-1"><span className="font-semibold">Hora:</span><span className="flex-1 border-b border-black text-center">{form.horaRetorno || ''}</span></div>
          </div>
          <div className="grid grid-cols-2 gap-1">
            <div className="flex gap-1"><span className="font-semibold">Fin de tratamiento:</span><span className="flex-1 border-b border-black text-center font-bold">{formatFechaAR(form.fechaAlta)}</span></div>
            <div className="flex gap-1"><span className="font-semibold">Hora:</span><span className="flex-1 border-b border-black text-center">{form.horaAlta || ''}</span></div>
          </div>
          <div className="pt-0.5 border-t border-slate-300">
            <div className="font-bold mb-0.5">Motivo de cese de ILT:</div>
            <div className="grid grid-cols-2 gap-0.5">
              <span><BoxCheck checked={form.motivoCese === 'Alta Médica'} />Alta Médica</span>
              <span><BoxCheck checked={form.motivoCese === 'Rechazo'} />Rechazo</span>
              <span><BoxCheck checked={form.motivoCese === 'Fin de tratamiento'} />Fin de tratamiento</span>
              <span><BoxCheck checked={form.motivoCese === 'Por derivación'} />Por derivación</span>
              <span><BoxCheck checked={form.motivoCese === 'Afección inculpable'} />Afección inculpable</span>
              <span><BoxCheck checked={form.motivoCese === 'Muerte'} />Muerte</span>
            </div>
          </div>
          <div className="space-y-0.5 pt-0.5 border-t border-slate-300">
            <div className="flex justify-between"><span>Secuelas incapacitantes:</span><span>SI <BoxCheck checked={form.secuelas === 'SI'} /> NO <BoxCheck checked={form.secuelas === 'NO'} /></span></div>
            <div className="flex justify-between"><span>Prestaciones de mantenimiento:</span><span>SI <BoxCheck checked={form.mantenimiento === 'SI'} /> NO <BoxCheck checked={form.mantenimiento === 'NO'} /></span></div>
            <div className="flex justify-between"><span>Ameritó trat. psicológico/psiquiátrico:</span><span>SI <BoxCheck checked={form.psicologico === 'SI'} /> NO <BoxCheck checked={form.psicologico === 'NO'} /></span></div>
            <div className="flex justify-between items-start gap-1">
              <span className="text-[8.5px]">Ameritó estimación de secuelas incapacitantes (Res. SRT N° 886/17 mod. Res. SRT N° 3/21):</span>
              <span className="shrink-0">SI <BoxCheck checked={form.estimacionSecuelas === 'SI'} /> NO <BoxCheck checked={form.estimacionSecuelas === 'NO'} /></span>
            </div>
          </div>
        </div>

        {/* Columna Derecha: CONSTANCIA DE FIN DE TRATAMIENTO */}
        <div className="p-1.5 space-y-1">
          <div className="font-black bg-slate-200 px-1.5 py-0.5 border border-black text-center">
            <BoxCheck checked={form.esFinTratamiento} /> CONSTANCIA DE FIN DE TRATAMIENTO
          </div>
          <div className="grid grid-cols-2 gap-1">
            <div className="flex gap-1"><span className="font-semibold">Fin de tratamiento:</span><span className="flex-1 border-b border-black text-center font-bold">{form.esFinTratamiento ? formatFechaAR(form.fechaAlta) : ''}</span></div>
            <div className="flex gap-1"><span className="font-semibold">Hora:</span><span className="flex-1 border-b border-black text-center">{form.esFinTratamiento ? form.horaAlta : ''}</span></div>
          </div>
          <div className="flex justify-between">
            <span>Recalificación profesional:</span>
            <span>SI <BoxCheck checked={form.recalificacion === 'SI'} /> NO <BoxCheck checked={form.recalificacion === 'NO'} /></span>
          </div>
          <div className="flex justify-between">
            <span>Secuelas incapacitantes:</span>
            <span>SI <BoxCheck checked={form.esFinTratamiento && form.secuelas === 'SI'} /> NO <BoxCheck checked={form.esFinTratamiento && form.secuelas === 'NO'} /></span>
          </div>
          <div className="flex justify-between">
            <span>Prestaciones de mantenimiento:</span>
            <span>SI <BoxCheck checked={form.esFinTratamiento && form.mantenimiento === 'SI'} /> NO <BoxCheck checked={form.esFinTratamiento && form.mantenimiento === 'NO'} /></span>
          </div>
          <div className="flex justify-between">
            <span>El trabajador ameritó tratamiento psicológico y/o psiquiátrico:</span>
            <span className="shrink-0">SI <BoxCheck checked={form.esFinTratamiento && form.psicologico === 'SI'} /> NO <BoxCheck checked={form.esFinTratamiento && form.psicologico === 'NO'} /></span>
          </div>
          <div className="flex justify-between items-start gap-1 pt-1">
            <span className="text-[8.5px]">El trabajador ameritó estimación de secuelas incapacitantes, de conformidad con lo establecido en el punto 13 del Anexo I y en el punto I del Anexo II de la Resolución SRT N° 886/17, modificado por la Resolución SRT N° 3/21:</span>
            <span className="shrink-0">SI <BoxCheck checked={form.esFinTratamiento && form.estimacionSecuelas === 'SI'} /> NO <BoxCheck checked={form.esFinTratamiento && form.estimacionSecuelas === 'NO'} /></span>
          </div>
        </div>
      </div>

      {/* Textos Legales SRT */}
      <div className="border border-black p-1.5 text-[8px] space-y-1 bg-slate-50 mb-2 leading-tight">
        <div>
          <span className="font-bold">ALTA MÉDICA:</span> Sr. Trabajador, en caso de discrepancia con el Alta Médica, Usted puede iniciar un trámite dentro de los CINCO (5) días hábiles ante la Comisión Médica correspondiente. Los datos de contacto de las Comisiones Médicas podrá consultarlos en el sitio de internet de la Superintendencia de Riesgos del Trabajo (www.srt.gob.ar).
        </div>
        <div>
          <span className="font-bold">FIN DE TRATAMIENTO:</span> Sr. Trabajador, en caso de discrepancia con esta decisión, Usted puede iniciar un trámite ante la Comisión Médica correspondiente. Los datos de contacto de las Comisiones Médicas podrá consultarlos en el sitio de internet de la Superintendencia de Riesgos del Trabajo (www.srt.gob.ar). En caso de existir secuelas incapacitantes resultantes del siniestro, la A.R.T./E.A. le informará, dentro de los próximos 20 (veinte) días hábiles administrativos, la fecha de audiencia ante la Comisión Médica Jurisdiccional para fijar el porcentaje.
        </div>
      </div>

      {/* Pie con sello AMEG y firmas */}
      <div className="grid grid-cols-12 gap-3 items-end pt-1">
        <div className="col-span-4 space-y-1.5">
          <AmegStampBox />
          <div className="text-[9px]">
            <div className="font-semibold">Lugar y Fecha de la Asistencia Médica:</div>
            <div className="border-b border-black capitalize italic font-semibold">San Rafael, {fechaLargaHoy(form.fechaAlta)}</div>
          </div>
        </div>
        <div className="col-span-4 text-center">
          <div className="h-12" />
          <div className="border-t border-black pt-1 text-[9px] font-semibold">Firma y Aclaración del Trabajador</div>
        </div>
        <div className="col-span-4 flex justify-center">
          <DoctorSignatureBlock medico={medico} compact />
        </div>
      </div>
    </div>
  );
}
