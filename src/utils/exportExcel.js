import { formatFechaAR } from './helpers';

function escapeXml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildWorksheetXml(sheetName, title, subtitle, headers, rows) {
  const safeName = sheetName.replace(/[\\/?*[\]:]/g, '').slice(0, 31) || 'Datos';
  const headerCells = headers
    .map(
      (h) =>
        `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`
    )
    .join('');

  const bodyRows = rows
    .map((row) => {
      const cells = row
        .map((cell) => {
          const isNum = typeof cell === 'number' && !isNaN(cell);
          const type = isNum ? 'Number' : 'String';
          return `<Cell ss:StyleID="Body"><Data ss:Type="${type}">${escapeXml(cell)}</Data></Cell>`;
        })
        .join('');
      return `<Row ss:Height="20">${cells}</Row>`;
    })
    .join('');

  return `
  <Worksheet ss:Name="${escapeXml(safeName)}">
    <Table>
      <Row ss:Height="24">
        <Cell ss:StyleID="Title"><Data ss:Type="String">${escapeXml(title)}</Data></Cell>
      </Row>
      <Row ss:Height="18">
        <Cell ss:StyleID="Subtitle"><Data ss:Type="String">${escapeXml(subtitle)}</Data></Cell>
      </Row>
      <Row ss:Height="8"/>
      <Row ss:Height="24">${headerCells}</Row>
      ${bodyRows}
    </Table>
  </Worksheet>`;
}

export function exportReportToExcel({
  filename,
  artFilter = 'TODAS',
  dateFrom = '',
  dateTo = '',
  ingresos = [],
  cirugias = [],
  especialistas = [],
  findIngreso,
}) {
  const periodoTxt =
    dateFrom || dateTo
      ? `Período: ${dateFrom ? formatFechaAR(dateFrom) : 'Inicio'} al ${dateTo ? formatFechaAR(dateTo) : 'Hoy'}`
      : 'Período: Histórico completo';
  const sub = `Policlínica Privada de San Rafael · A.M.E.G. | ART / Seguro: ${artFilter} | ${periodoTxt} | Emitido: ${new Date().toLocaleDateString('es-AR')}`;

  // Hoja 1: Ingresos
  const ingHeaders = [
    'N° Siniestro',
    'HC',
    'Apellido y Nombre',
    'DNI',
    'ART / Seguro',
    'Fecha Siniestro',
    'Fecha Atención',
    'Profesional 1ra Atención',
    'Derivación',
    'Profesional Tratante',
    'Externa/Interna',
    'Estado',
    'Empresa',
    'CUIT Empresa',
    'Teléfono',
    'Domicilio',
    'Localidad',
    'Observación',
  ];

  const ingRows = ingresos.map((i) => [
    i.nroSiniestro || '',
    i.hc || '',
    i.apellidoNombre || '',
    i.dni || '',
    i.art || '',
    formatFechaAR(i.fechaSiniestro),
    formatFechaAR(i.fechaAtencion),
    i.profesional1ra || '',
    i.derivacion || '',
    i.profesional || '',
    i.externaInterna || '',
    i.estado || '',
    i.empresa || '',
    i.cuit || '',
    i.telefono || '',
    [i.domicilio, i.nro].filter(Boolean).join(' '),
    i.localidad || '',
    i.observacion || '',
  ]);

  // Hoja 2: Cirugías & OYT
  const cxHeaders = [
    'N° Siniestro',
    'Paciente',
    'DNI',
    'ART / Seguro',
    'Código OYT',
    'Complejidad',
    'Práctica Quirúrgica',
    'Cirujano',
    'Fecha Solicitud',
    'Estado Autorización',
    'Fecha Cirugía',
    'Hora',
    'Estado CX',
    'Arco en C',
    'Ortopedia / Material',
  ];

  const cxRows = cirugias.map((c) => {
    const ing = findIngreso ? findIngreso(c.nroSiniestro) : null;
    return [
      c.nroSiniestro || '',
      ing?.apellidoNombre || 'No registrado',
      ing?.dni || '',
      ing?.art || '',
      c.codigo || '',
      c.complejidad || '',
      String(c.tipoCirugia || '').replace(/\n/g, ' | '),
      c.profesional || '',
      formatFechaAR(c.solicitada),
      c.estado || '',
      formatFechaAR(c.fechaCx),
      c.hora || '',
      c.cxEstado || '',
      c.arcoC || 'NO',
      c.ortopedia || 'Sin asignar',
    ];
  });

  // Hoja 3: Especialistas
  const espHeaders = [
    'N° Siniestro',
    'Paciente',
    'DNI',
    'ART / Seguro',
    'Especialidad',
    'Fecha Atención',
    'Profesional',
    'Observaciones',
  ];

  const espRows = especialistas.map((e) => {
    const ing = findIngreso ? findIngreso(e.nroSiniestro) : null;
    return [
      e.nroSiniestro || '',
      ing?.apellidoNombre || 'No registrado',
      ing?.dni || '',
      ing?.art || '',
      e.especialidad || '',
      formatFechaAR(e.fechaAtencion),
      e.profesional || '',
      e.observaciones || '',
    ];
  });

  const workbookXml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal">
   <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#1D1D1F"/>
  </Style>
  <Style ss:ID="Title">
   <Font ss:FontName="Calibri" ss:Size="14" ss:Bold="1" ss:Color="#0071E3"/>
  </Style>
  <Style ss:ID="Subtitle">
   <Font ss:FontName="Calibri" ss:Size="10" ss:Italic="1" ss:Color="#555555"/>
  </Style>
  <Style ss:ID="Header">
   <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#0071E3" ss:Pattern="Solid"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#005BB5"/>
   </Borders>
  </Style>
  <Style ss:ID="Body">
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E5E5EA"/>
   </Borders>
  </Style>
 </Styles>
 ${buildWorksheetXml('Ingresos ART', `REPORTE DE INGRESOS — ${artFilter}`, sub, ingHeaders, ingRows)}
 ${buildWorksheetXml('Cirugias y OYT', `CIRUGÍAS & NOMENCLADOR OYT — ${artFilter}`, sub, cxHeaders, cxRows)}
 ${buildWorksheetXml('Especialistas', `CONTROL CON ESPECIALISTAS — ${artFilter}`, sub, espHeaders, espRows)}
</Workbook>`;

  const blob = new Blob([workbookXml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || `ART_PRO_${artFilter.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
