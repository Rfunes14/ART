import React from 'react';
import { PRESTADOR_INFO } from '../data/initialData';
import { calcularEdad, formatFechaAR, fechaLargaHoy } from '../utils/helpers';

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
        <div>Tel. {PRESTADOR_INFO.telConsultorios} / {PRESTADOR_INFO.telFijo}</div>
      </div>
    </div>
  );
}

function DoctorSignatureBlock({ medico }) {
  if (!medico) {
    return (
      <div className="text-center pt-10 w-64">
        <div className="border-t border-slate-800 pt-1 text-xs font-semibold">FIRMA Y SELLO MÉDICO</div>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center justify-end w-64 text-center">
      {medico.firmaUrl ? (
        <img
          src={medico.firmaUrl}
          alt={medico.nombre}
          className="h-24 w-auto object-contain signature-blend mb-1"
        />
      ) : (
        <div className="h-16 flex items-end justify-center pb-1">
          <div className="w-48 border-t border-slate-800" />
        </div>
      )}
      <div className="text-xs font-bold text-slate-900 leading-tight">{medico.nombre}</div>
      <div className="text-[11px] text-slate-700 leading-tight">{medico.especialidad}</div>
      <div className="text-[11px] font-semibold text-slate-800 leading-tight">{medico.matricula}</div>
    </div>
  );
}

export function DocumentRP({ ingreso, medico, form, logoUrl }) {
  return (
    <div className="print-only-container bg-white text-black p-8 rounded-xl shadow-2xl max-w-[794px] mx-auto border border-slate-300">
      <ClinicLogoHeader logoUrl={logoUrl} subtitle="CONSULTORIOS EXTERNOS · RP / PEDIDO MÉDICO" />

      <div className="grid grid-cols-2 gap-3 text-sm border border-slate-800 p-3 mb-5 bg-slate-50">
        <div><span className="font-bold">SINIESTRO:</span> {ingreso?.nroSiniestro || '—'}</div>
        <div><span className="font-bold">HC:</span> {ingreso?.hc || '—'}</div>
        <div><span className="font-bold">ART:</span> {ingreso?.art || '—'}</div>
        <div><span className="font-bold">N° DNI:</span> {ingreso?.dni || '—'}</div>
        <div className="col-span-2"><span className="font-bold">APELLIDO Y NOMBRE:</span> {ingreso?.apellidoNombre || '—'}</div>
      </div>

      <div className="mb-6">
        <div className="text-sm font-black uppercase tracking-wide border-b border-slate-400 pb-1 mb-2">RP / SOLICITO:</div>
        <div className="min-h-[200px] whitespace-pre-wrap text-sm leading-relaxed p-2 border border-slate-200 rounded">
          {form.solicito || '—'}
        </div>
      </div>

      <div className="mb-8">
        <div className="text-sm font-black uppercase tracking-wide border-b border-slate-400 pb-1 mb-2">DIAGNÓSTICO:</div>
        <div className="min-h-[60px] whitespace-pre-wrap text-sm p-2 border border-slate-200 rounded">
          {form.diagnostico || '—'}
        </div>
      </div>

      <div className="flex items-end justify-between mt-10 pt-4">
        <div className="text-sm">
          <span className="font-bold">FECHA:</span> {formatFechaAR(form.fecha)}
        </div>
        <DoctorSignatureBlock medico={medico} />
      </div>
    </div>
  );
}

export function DocumentECG({ ingreso, medico, form, logoUrl }) {
  const edad = calcularEdad(ingreso?.fechaNac);
  return (
    <div className="print-only-container bg-white text-black p-8 rounded-xl shadow-2xl max-w-[794px] mx-auto border border-slate-300">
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
          <div className="capitalize font-semibold">{form.fecha ? formatFechaAR(form.fecha) : fechaLargaHoy()}</div>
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
        <div><span className="font-bold">DNI:</span> {ingreso?.dni || '—'}</div>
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
          <span>[{form.tecnicosSatisfactorios ? 'X' : ' '}] SI</span>
          <span>[{!form.tecnicosSatisfactorios ? 'X' : ' '}] NO</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div><span className="font-bold">FRECUENCIA:</span> {form.frecuencia || '____'} /min</div>
          <div><span className="font-bold">RITMO:</span> [{form.ritmoSinusal ? 'X' : ' '}] Sinusal</div>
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

export function DocumentPQ({ ingreso, medico, form, logoUrl }) {
  return (
    <div className="print-only-container bg-white text-black p-7 rounded-xl shadow-2xl max-w-[794px] mx-auto border border-slate-300 text-xs">
      <ClinicLogoHeader logoUrl={logoUrl} subtitle="PROTOCOLO QUIRÚRGICO" />

      <div className="grid grid-cols-3 gap-2 border border-slate-900 p-2.5 mb-3">
        <div className="col-span-2"><span className="font-bold">PACIENTE:</span> {ingreso?.apellidoNombre || '—'}</div>
        <div><span className="font-bold">N° AFILIADO / DNI:</span> {ingreso?.dni || '—'}</div>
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
          <span className="font-bold">MODALIDAD:</span> [{form.modalidad === 'PROGRAMADA' ? 'X' : ' '}] PROGRAMADA &nbsp; [{form.modalidad === 'GUARDIA' ? 'X' : ' '}] GUARDIA
        </div>
        <div><span className="font-bold">HORARIO INICIO:</span> {form.horaInicio || '—'} &nbsp;|&nbsp; <span className="font-bold">FIN:</span> {form.horaFin || '—'}</div>
        <div><span className="font-bold">ANATOMÍA PATOLÓGICA:</span> {form.anatomiaPatologica || 'NO'}</div>
        <div className="col-span-2"><span className="font-bold">ESTUDIOS INTRAOPERATORIOS:</span> {form.estudiosIntra || '—'}</div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="border border-slate-900">
          <div className="bg-slate-200 font-bold px-2 py-1 border-b border-slate-900">DIAGNÓSTICO PREOPERATORIO</div>
          <div className="p-2 min-h-[34px]">{form.diagPre || '—'}</div>
        </div>
        <div className="border border-slate-900">
          <div className="bg-slate-200 font-bold px-2 py-1 border-b border-slate-900">DIAGNÓSTICO POSTOPERATORIO</div>
          <div className="p-2 min-h-[34px]">{form.diagPost || '—'}</div>
        </div>
        <div className="border border-slate-900">
          <div className="bg-slate-200 font-bold px-2 py-1 border-b border-slate-900">HALLAZGOS INTRAOPERATORIOS</div>
          <div className="p-2 min-h-[34px] whitespace-pre-wrap">{form.hallazgos || '—'}</div>
        </div>
        <div className="border border-slate-900">
          <div className="bg-slate-200 font-bold px-2 py-1 border-b border-slate-900">PROCEDIMIENTO QUIRÚRGICO</div>
          <div className="p-2.5 min-h-[220px] whitespace-pre-wrap leading-relaxed">{form.procedimiento || '—'}</div>
        </div>
      </div>

      <div className="flex justify-end mt-6">
        <DoctorSignatureBlock medico={medico} />
      </div>
    </div>
  );
}

export function DocumentSRT({ tipo, ingreso, medico, form }) {
  const esAlta = tipo === 'ALTA';
  return (
    <div className="print-only-container bg-white text-black p-7 rounded-xl shadow-2xl max-w-[794px] mx-auto border border-slate-300 text-xs">
      <div className="grid grid-cols-2 gap-4 items-center mb-3">
        <div>
          <div className="text-lg font-black">
            ART: <span className="border-b border-black px-2 italic">{ingreso?.art || '________________'}</span>
          </div>
          <div className="mt-1 font-bold">
            N° DE SINIESTRO: <span className="border-b border-black px-2 font-normal">{ingreso?.nroSiniestro || '________________'}</span>
          </div>
        </div>
        <div className="border-2 border-black p-2 text-center font-black text-sm uppercase leading-tight">
          {esAlta ? 'CONSTANCIA DE ALTA MÉDICA / FIN DE TRATAMIENTO' : 'CONSTANCIA DE PARTE MÉDICO DE INGRESO'}
        </div>
      </div>

      {!esAlta && (
        <div className="flex flex-wrap gap-4 border border-black px-2 py-1.5 mb-2 font-semibold">
          <span>Tipo de contingencia:</span>
          {['Accidente de trabajo', 'Accidente in itinere', 'Enfermedad profesional', 'Intercurrencia'].map((t) => (
            <span key={t}>[{form.tipoContingencia === t ? 'X' : ' '}] {t}</span>
          ))}
        </div>
      )}

      {/* DATOS DEL TRABAJADOR */}
      <div className="bg-black text-white font-bold px-2 py-1 uppercase tracking-wide">DATOS DEL TRABAJADOR</div>
      <div className="border border-black border-t-0 p-2.5 space-y-1.5 mb-2">
        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2"><span className="font-bold">Apellido y Nombre:</span> {ingreso?.apellidoNombre || '—'}</div>
          <div><span className="font-bold">CUIL / DNI N°:</span> {ingreso?.dni || '—'}</div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div><span className="font-bold">Fecha de Nacimiento:</span> {formatFechaAR(ingreso?.fechaNac) || '—'}</div>
          <div className="col-span-2">
            <span className="font-bold">Sexo:</span> [{ingreso?.sexo === 'M' ? 'X' : ' '}] M &nbsp; [{ingreso?.sexo === 'F' ? 'X' : ' '}] F
          </div>
        </div>
        <div className="grid grid-cols-6 gap-2">
          <div className="col-span-2"><span className="font-bold">Calle:</span> {ingreso?.domicilio || '—'}</div>
          <div><span className="font-bold">Nro.:</span> {ingreso?.nro || '—'}</div>
          <div><span className="font-bold">Piso:</span> {ingreso?.piso || '-'}</div>
          <div><span className="font-bold">Dpto.:</span> {ingreso?.dpto || '-'}</div>
          <div><span className="font-bold">Loc.:</span> {ingreso?.localidad || '—'}</div>
        </div>
        <div className="grid grid-cols-4 gap-2">
          <div><span className="font-bold">Provincia:</span> {ingreso?.provincia || 'MENDOZA'}</div>
          <div><span className="font-bold">CP:</span> {ingreso?.cp || '5600'}</div>
          <div><span className="font-bold">Tel. Fijo:</span> {ingreso?.telFijo || '—'}</div>
          <div><span className="font-bold">Tel. Móvil:</span> {ingreso?.telefono || '—'}</div>
        </div>
      </div>

      {/* DATOS DEL EMPLEADOR */}
      <div className="bg-black text-white font-bold px-2 py-1 uppercase tracking-wide">DATOS DEL EMPLEADOR</div>
      <div className="border border-black border-t-0 p-2.5 grid grid-cols-3 gap-2 mb-2">
        <div className="col-span-2"><span className="font-bold">Nombre de la Empresa:</span> {ingreso?.empresa || '—'}</div>
        <div><span className="font-bold">CUIT:</span> {ingreso?.cuit || '—'}</div>
      </div>

      {/* DATOS DEL PRESTADOR */}
      <div className="bg-black text-white font-bold px-2 py-1 uppercase tracking-wide">DATOS DEL PRESTADOR</div>
      <div className="border border-black border-t-0 p-2.5 space-y-1.5 mb-2">
        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2"><span className="font-bold">Nombre del Establecimiento Asistencial:</span> <span className="font-bold italic">{PRESTADOR_INFO.nombre}</span></div>
          <div><span className="font-bold">CUIT:</span> <span className="font-bold italic">{PRESTADOR_INFO.cuit}</span></div>
        </div>
        <div className="grid grid-cols-4 gap-2">
          <div className="col-span-2"><span className="font-bold">Calle:</span> {PRESTADOR_INFO.calle} &nbsp; <span className="font-bold">Nro.:</span> {PRESTADOR_INFO.nro}</div>
          <div><span className="font-bold">Localidad:</span> {PRESTADOR_INFO.localidad}</div>
          <div><span className="font-bold">Provincia:</span> {PRESTADOR_INFO.provincia}</div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div><span className="font-bold">CP:</span> {PRESTADOR_INFO.cp}</div>
          <div className="col-span-2"><span className="font-bold">Tel. Fijo DDN:</span> {PRESTADOR_INFO.telFijo}</div>
        </div>
      </div>

      {/* CUERPO ESPECÍFICO ALTA O PMI */}
      <div className="bg-black text-white font-bold px-2 py-1 uppercase tracking-wide">
        {esAlta ? 'DETALLE DEL ALTA MÉDICA / FIN DE TRATAMIENTO' : 'DESCRIPCIÓN DEL MOTIVO DE CONSULTA'}
      </div>
      <div className="border border-black border-t-0 p-2.5 space-y-2 mb-4">
        {esAlta ? (
          <>
            <div className="grid grid-cols-2 gap-2">
              <div><span className="font-bold">Fecha de Alta Médica:</span> {formatFechaAR(form.fechaAlta)}</div>
              <div><span className="font-bold">Fecha de Retorno al Trabajo:</span> {formatFechaAR(form.fechaRetorno)}</div>
            </div>
            <div>
              <span className="font-bold">Motivo de Cese ILT:</span> {form.motivoAlta || 'Alta Médica'}
            </div>
            <div>
              <span className="font-bold">Secuelas Incapacitantes:</span> [{form.secuelas === 'SI' ? 'X' : ' '}] SI &nbsp; [{form.secuelas === 'NO' ? 'X' : ' '}] NO
            </div>
            <div>
              <div className="font-bold">Diagnóstico / Resumen de Evolución:</div>
              <div className="min-h-[70px] border border-slate-300 p-1.5 mt-1 whitespace-pre-wrap">{form.resumen || '—'}</div>
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2">
              <div><span className="font-bold">Fecha del Accidente:</span> {formatFechaAR(ingreso?.fechaSiniestro)}</div>
              <div><span className="font-bold">Fecha 1ra Atención:</span> {formatFechaAR(form.fechaAtencion || ingreso?.fechaAtencion)}</div>
            </div>
            <div>
              <div className="font-bold">Descripción del motivo de consulta:</div>
              <div className="min-h-[50px] border border-slate-300 p-1.5 mt-1 whitespace-pre-wrap">{form.motivoConsulta || '—'}</div>
            </div>
            <div>
              <div className="font-bold">Diagnóstico:</div>
              <div className="min-h-[40px] border border-slate-300 p-1.5 mt-1 whitespace-pre-wrap">{form.diagnostico || '—'}</div>
            </div>
            <div>
              <div className="font-bold">Indicaciones / Tratamiento:</div>
              <div className="min-h-[40px] border border-slate-300 p-1.5 mt-1 whitespace-pre-wrap">{form.indicaciones || '—'}</div>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div><span className="font-bold">Corresponde baja laboral:</span> [{form.bajaLaboral === 'SI' ? 'X' : ' '}] SI &nbsp; [{form.bajaLaboral === 'NO' ? 'X' : ' '}] NO</div>
              <div><span className="font-bold">Próxima revisión:</span> {formatFechaAR(form.proximaRevision) || '—'}</div>
              <div><span className="font-bold">Fecha probable de alta:</span> {formatFechaAR(form.fechaProbableAlta) || '—'}</div>
            </div>
          </>
        )}
      </div>

      <div className="flex items-end justify-between mt-8 pt-2">
        <div className="text-center w-56">
          <div className="h-14" />
          <div className="border-t border-black pt-1 text-[11px] font-semibold">Firma y Aclaración del Trabajador</div>
        </div>
        <DoctorSignatureBlock medico={medico} />
      </div>
    </div>
  );
}
