export const PRESTADOR_INFO = {
  nombre: 'A.M.E.G',
  razonSocial: 'POLICLÍNICA SAN RAFAEL A.M.E.G.',
  cuit: '30-70865732-4',
  calle: 'Coronel Suárez',
  nro: '1000',
  localidad: 'San Rafael',
  provincia: 'Mendoza',
  cp: '5600',
  telFijo: '2604433333',
  telConsultorios: '4420523',
};

export const ARTS_LIST = [
  'PROVINCIA ART',
  'PREVENCION ART',
  'LA SEGUNDA ART',
  'ASOCIART',
  'SANCOR SEGUROS',
  'ANDINA ART',
  'COLONIA SUIZA ART',
  'IAPSER ART',
  'GALENO ART',
  'SWISS MEDICAL ART',
];

export const ESPECIALIDADES_LIST = [
  'CARDIOLOGIA',
  'INFECTOLOGIA',
  'CLINICA MEDICA',
  'TRAUMATOLOGIA',
  'NEUROCIRUGIA',
  'OFTALMOLOGIA',
  'CIRUGIA GENERAL',
];

export const INITIAL_MEDICOS = [
  { id: 'm1', nombre: 'DR. JAVIER A. HERNÁNDEZ', especialidad: 'Médico Traumatólogo', matricula: 'M.P. 7860', firmaUrl: '' },
  { id: 'm2', nombre: 'DR. EDUARDO CHAVARRI', especialidad: 'Esp. Ortopedia y Traumatología', matricula: 'M.P. M12087 / M.N. 130572', firmaUrl: '' },
  { id: 'm3', nombre: 'DR. ANDRÉS GERMÁN GATTI', especialidad: 'Traumatología y Ortopedia', matricula: 'M.P. 10165', firmaUrl: '' },
  { id: 'm4', nombre: 'DR. TAIEL FIORENTINO', especialidad: 'Ortopedia y Traumatología', matricula: 'M.P. 14.386', firmaUrl: '' },
  { id: 'm5', nombre: 'DR. HERMOSA CECILIO OSCAR', especialidad: 'Traumatología y Ortopedia', matricula: 'M.P. 9978', firmaUrl: '' },
  { id: 'm6', nombre: 'DR. EMILIO ABAGIANOS', especialidad: 'Neurocirujano', matricula: 'M.P. 2850 / M.N. 4900', firmaUrl: '' },
  { id: 'm7', nombre: 'DRA. M. EUGENIA BAEZ', especialidad: 'Esp. Clínica Médica', matricula: 'Mat. 9437', firmaUrl: '' },
  { id: 'm8', nombre: 'DR. MARTÍN OLIVA', especialidad: 'Médico Oftalmólogo', matricula: 'M.P. 6543 / M.N. 96884', firmaUrl: '' },
  { id: 'm9', nombre: 'DRA. JENNIFER A. LAGUNAS ROLDÁN', especialidad: 'Médica Oftalmóloga', matricula: 'Mat. 10.981', firmaUrl: '' },
  { id: 'm10', nombre: 'DR. MORA', especialidad: 'Cardiología', matricula: 'M.P. 8420', firmaUrl: '' },
  { id: 'm11', nombre: 'DR. FRANCISCO H. CORREA', especialidad: 'Cirugía Gral. y Laparoscópica', matricula: 'Mat. Prov. 7107', firmaUrl: '' },
  { id: 'm12', nombre: 'DRA. SOSA F. AGUSTINA', especialidad: 'Médica', matricula: 'Mat. 15685', firmaUrl: '' },
];

export const INITIAL_NOMENCLADOR = [
  { codigo: 'RO0703', codigoSist: '121202', descripcion: 'Artroscopía compleja de rodilla (LCA, LCP, transporte osteocondral, cultivo condrocitos, sutura meniscal)', complejidad: 'COMPLEJIDAD 7' },
  { codigo: 'RO0603', codigoSist: '120902', descripcion: 'Artroscopía simple: lavado, toilette, meniscectomía, realineación patelofemoral, plicas, sinovectomía', complejidad: 'COMPLEJIDAD 6' },
  { codigo: 'MS0708', codigoSist: '121003', descripcion: 'Reparación abierta o artroscópica del manguito rotador', complejidad: 'COMPLEJIDAD 7' },
  { codigo: 'PP0403', codigoSist: '12.03.02', descripcion: 'Extracción de material de osteosíntesis', complejidad: 'COMPLEJIDAD 4' },
  { codigo: 'RO0406', codigoSist: '120302', descripcion: 'Extracción de material de osteosíntesis. Extracción de cuerpo extraño profundo', complejidad: 'COMPLEJIDAD 4' },
  { codigo: 'MS0401', codigoSist: '120305', descripcion: 'Fracturas diafisarias de metacarpianas y falanges (hasta 2). Reducción y osteosíntesis', complejidad: 'COMPLEJIDAD 4' },
  { codigo: 'PP0511', codigoSist: '121507', descripcion: 'Tenorrafia simple del tendón de Aquiles. Reparación de Aquiles por técnica mini invasiva', complejidad: 'COMPLEJIDAD 5' },
  { codigo: 'PP0622', codigoSist: '121507', descripcion: 'Plástica del tendón de Aquiles (ruptura inveterada, plástica de aumento)', complejidad: 'COMPLEJIDAD 6' },
  { codigo: 'MS0523', codigoSist: '12.15.04', descripcion: 'Tenoplastia del aparato extensor en el dorso de un dedo para corrección de deformaciones digitales (Mallet finger, boutonniére, cuello de cisne)', complejidad: 'COMPLEJIDAD 5' },
  { codigo: 'PP0317', codigoSist: '120105', descripcion: 'Biopsia por punción', complejidad: 'COMPLEJIDAD 3' },
  { codigo: 'MS0105', codigoSist: '121802', descripcion: 'Movilización articular con anestesia', complejidad: 'COMPLEJIDAD 1' },
  { codigo: 'MS0409', codigoSist: '120404', descripcion: 'Resección ósea por osteomielitis', complejidad: 'COMPLEJIDAD 4' },
];

export const INITIAL_VADEMECUM = [
  { id: 'v1', nombre: 'Diclofenac 75 mg + Pridinol 4 mg', presentacion: 'Comp. x 20', posologia: '1 comp. cada 12 hs con las comidas', categoria: 'Analgésico / Miorrelajante' },
  { id: 'v2', nombre: 'Ibuprofeno 600 mg', presentacion: 'Comp. x 20', posologia: '1 comp. cada 8 hs según dolor', categoria: 'AINE' },
  { id: 'v3', nombre: 'Ketorolac 20 mg Sublingual', presentacion: 'Comp. x 10', posologia: '1 comp. cada 8 hs (máx. 5 días)', categoria: 'Analgésico' },
  { id: 'v4', nombre: 'Paracetamol 1 g', presentacion: 'Comp. x 16', posologia: '1 comp. cada 8 hs', categoria: 'Analgésico' },
  { id: 'v5', nombre: 'Tramadol 37,5 mg + Paracetamol 325 mg', presentacion: 'Comp. x 20', posologia: '1 comp. cada 8 hs en caso de dolor intenso', categoria: 'Analgésico' },
  { id: 'v6', nombre: 'Cefalexina 500 mg', presentacion: 'Comp. x 16', posologia: '1 comp. cada 6 hs por 7 días', categoria: 'Antibiótico' },
  { id: 'v7', nombre: 'Amoxicilina 875 mg + Ác. Clavulánico 125 mg', presentacion: 'Comp. x 14', posologia: '1 comp. cada 12 hs por 7 días', categoria: 'Antibiótico' },
  { id: 'v8', nombre: 'Enoxaparina 40 mg (Clexane)', presentacion: 'Jeringas prellenadas x 10', posologia: '1 aplicación SC cada 24 hs (profilaxis TVP)', categoria: 'Anticoagulante' },
  { id: 'v9', nombre: 'Omeprazol 20 mg', presentacion: 'Cápsulas x 30', posologia: '1 cápsula por la mañana en ayunas', categoria: 'Protector Gástrico' },
  { id: 'v10', nombre: 'Pregabalina 75 mg', presentacion: 'Cápsulas x 30', posologia: '1 cápsula por la noche', categoria: 'Neuropático' },
  { id: 'v11', nombre: 'Bota Walker larga / corta', presentacion: '1 unidad', posologia: 'Uso permanente para deambulación según indicación', categoria: 'Ortesis / Insumo' },
  { id: 'v12', nombre: 'Inmovilizador de rodilla / Cabestrillo', presentacion: '1 unidad', posologia: 'Uso continuo hasta próximo control', categoria: 'Ortesis / Insumo' },
];

export const PLANTILLAS_PQ = [
  {
    id: 'pq1',
    nombre: 'Plástica de LCA + Meniscectomía Parcial',
    diagPre: 'RUPTURA DE LCA MAS RUPTURA MENISCAL RODILLA DERECHA',
    diagPost: 'ARTROSCOPIA COMPLEJA DE RODILLA DERECHA MAS MENISECTOMIA PARCIAL',
    procedimiento: `1- ASEPSIA Y ANTISEPSIA
2- COLOCACION DE CAMPOS QUIRURGICOS
3- SE REALIZA TOMA DE INJERTO SEMITENDINOSO Y RECTO INTERNO
4- SE COLOCA MANGUITO HEMOSTATICO
5- SE REALIZA PORTALES ARTROSCOPICOS, SEMIOLOGIA ARTROSCOPICA PRESENTA MENISCO INTERNO RUPTURA DE CUERNO POSTERIOR, MENISCO EXTERNO NORMAL Y RUPTURA COMPLETA DE LCA.
6- SE REALIZA LIMPIEZA DE INTERCONDILO, MENISECTOMIA PARCIAL DE CUERNO POSTERIOR MENISCO INTERNO
7- SE REALIZA TUNEL TIBIAL Y FEMORAL
8- SE REALIZA PLASTICA DE LCA ARTROSCOPICA CON INJERTO SEMITENDINOSO Y RECTO INTERNO
9- SE FIJA A NIVEL PROXIMAL CON TORNILLO TRANSVERSAL 7X50 MM Ø
10- SE FIJA A NIVEL DISTAL CON TORNILLO INTERFERENCIAL 9X25 MM Ø
11- SE RETIRA MANGUITO HEMOSTATICO
12- HEMOSTASIA PROLIJA
13- LAVADO PROFUSO
14- CIERRE DE HERIDA`,
  },
  {
    id: 'pq2',
    nombre: 'Reparación Artroscópica Manguito Rotador',
    diagPre: 'RUPTURA DE TENDON SUPRAESPINOSO HOMBRO DERECHO',
    diagPost: 'REPARACION ARTROSCOPICA DE MANGUITO ROTADOR + ACROMIOPLASTIA',
    procedimiento: `1- POSICION EN SILLA DE PLAYA, ASEPSIA Y ANTISEPSIA
2- COLOCACION DE CAMPOS ESTERILES
3- PORTAL POSTERIOR DIAGNOSTICO Y PORTALES LATERAL Y ANTERIOR DE TRABAJO
4- BURSECTOMIA SUBACROMIAL Y ACROMIOPLASTIA ANTERIOR
5- CRUVENTACION DE HUELLA TROQUITERIANA
6- COLOCACION DE ARPONES DE TITANIO 5.0 MM Y PASAJE DE SUTURAS
7- REINSERCION ANATOMICA DEL TENDON SUPRAESPINOSO
8- CONTROL DE ESTABILIDAD Y HEMOSTASIA PROLIJA
9- LAVADO PROFUSO Y CIERRE DE PORTALES
10- COLOCACION DE CABESTRILLO INMOVILIZADOR`,
  },
  {
    id: 'pq3',
    nombre: 'Extracción de Material de Osteosíntesis',
    diagPre: 'FRACTURA CONSOLIDADA CON MATERIAL DE OSTEOSINTESIS SINTOMATICO',
    diagPost: 'EXTRACCION COMPLETA DE MATERIAL DE OSTEOSINTESIS',
    procedimiento: `1- ASEPSIA Y ANTISEPSIA
2- COLOCACION DE CAMPOS QUIRURGICOS
3- ABORDAJE SOBRE CICATRIZ PREVIA
4- DISECCION POR PLANOS HASTA EXPONER MATERIAL DE OSTEOSINTESIS
5- EXTRACCION COMPLETA DE PLACA Y TORNILLOS SIN COMPLICACIONES
6- CONTROL RADIOSCOPICO CON ARCO EN C SIN RESTOS METALICOS
7- HEMOSTASIA PROLIJA Y LAVADO PROFUSO CON SOLUCION FISIOLOGICA
8- CIERRE POR PLANOS Y CURACION PLANA`,
  },
];

export const INITIAL_INGRESOS = [
  {
    id: 'ing1',
    nroSiniestro: '1384029',
    hc: '350530',
    telefono: '2604621890',
    telFijo: '',
    dni: '22736124',
    apellidoNombre: 'BUSTOS HORACIO',
    sexo: 'M',
    art: 'LA SEGUNDA ART',
    fechaSiniestro: '2026-11-18',
    fechaAtencion: '2026-11-19',
    profesional1ra: 'DRA. SOSA F. AGUSTINA',
    derivacion: 'TRAUMATOLOGIA',
    profesional: 'DR. ANDRÉS GERMÁN GATTI',
    externaInterna: 'INTERNA',
    observacion: 'Indicación quirúrgica de tenoplastia',
    estado: 'EN TRATAMIENTO',
    empresa: 'AGROPECUARIA DEL SUR S.A.',
    cuit: '30-71234567-8',
    fechaNac: '1972-04-15',
    domicilio: 'AV. MITRE',
    nro: '1420',
    piso: '-',
    dpto: '-',
    localidad: 'SAN RAFAEL',
    provincia: 'MENDOZA',
    cp: '5600',
  },
  {
    id: 'ing2',
    nroSiniestro: '1387624',
    hc: '348912',
    telefono: '2604105214',
    telFijo: '',
    dni: '26305550',
    apellidoNombre: 'LUCERO CARLOS MARTIN',
    sexo: 'M',
    art: 'LA SEGUNDA ART',
    fechaSiniestro: '2026-11-05',
    fechaAtencion: '2026-11-05',
    profesional1ra: 'DRA. M. EUGENIA BAEZ',
    derivacion: 'TRAUMATOLOGIA',
    profesional: 'DR. JAVIER A. HERNÁNDEZ',
    externaInterna: 'INTERNA',
    observacion: 'Evolución favorable, próximo a alta',
    estado: 'ACTIVO',
    empresa: 'CARBO HORACIO',
    cuit: '20-11688181-1',
    fechaNac: '1978-01-22',
    domicilio: 'DORREGO',
    nro: '1947',
    piso: '-',
    dpto: '-',
    localidad: 'SAN RAFAEL',
    provincia: 'MENDOZA',
    cp: '5600',
  },
  {
    id: 'ing3',
    nroSiniestro: '1-277209',
    hc: '351104',
    telefono: '2604360601',
    telFijo: '',
    dni: '39799067',
    apellidoNombre: 'LARA CINTIA NEREA',
    sexo: 'F',
    art: 'ASOCIART',
    fechaSiniestro: '2026-10-28',
    fechaAtencion: '2026-10-29',
    profesional1ra: 'DR. TAIEL FIORENTINO',
    derivacion: 'CIRUGIA',
    profesional: 'DR. TAIEL FIORENTINO',
    externaInterna: 'INTERNA',
    observacion: 'Ruptura de LCA rodilla derecha',
    estado: 'ACTIVO',
    empresa: 'BODEGA SAN RAFAEL S.R.L.',
    cuit: '30-69874512-3',
    fechaNac: '1996-08-10',
    domicilio: 'SAN MARTIN',
    nro: '845',
    piso: '1',
    dpto: 'B',
    localidad: 'SAN RAFAEL',
    provincia: 'MENDOZA',
    cp: '5600',
  },
  {
    id: 'ing4',
    nroSiniestro: '02782932/001/00',
    hc: '352001',
    telefono: '2604029024',
    telFijo: '',
    dni: '28367340',
    apellidoNombre: 'VARAS RICARDO ARIEL',
    sexo: 'M',
    art: 'PROVINCIA ART',
    fechaSiniestro: '2026-11-01',
    fechaAtencion: '2026-11-02',
    profesional1ra: 'DR. JAVIER A. HERNÁNDEZ',
    derivacion: 'CIRUGIA',
    profesional: 'DR. JAVIER A. HERNÁNDEZ',
    externaInterna: 'INTERNA',
    observacion: 'Fractura metacarpiana mano derecha',
    estado: 'ACTIVO',
    empresa: 'MUNICIPALIDAD DE SAN RAFAEL',
    cuit: '30-99907410-5',
    fechaNac: '1980-11-04',
    domicilio: 'BELGRANO',
    nro: '512',
    piso: '-',
    dpto: '-',
    localidad: 'SAN RAFAEL',
    provincia: 'MENDOZA',
    cp: '5600',
  },
];

export const INITIAL_CIRUGIAS = [
  {
    id: 'cx1',
    nroSiniestro: '1384029',
    tipoCirugia: 'Tenoplastia del aparato extensor en el dorso de un dedo para corrección de deformaciones digitales (Mallet finger, boutonniére, cuello de cisne)',
    codigo: 'MS0523',
    codigoSist: '12.15.04',
    complejidad: 'COMPLEJIDAD 5',
    profesional: 'DR. ANDRÉS GERMÁN GATTI',
    solicitada: '2026-11-27',
    estado: 'AUTORIZADA',
    fechaCx: '2026-12-04',
    hora: '07:00',
    drive: 'CARGADA',
    cxEstado: 'NO REALIZADA',
    arcoC: 'NO',
    detalle1: '-',
    detalle2: '-',
    documentacion: 'OK',
  },
  {
    id: 'cx2',
    nroSiniestro: '1-277209',
    tipoCirugia: 'Artroscopía compleja de rodilla (LCA, LCP, transporte osteocondral, cultivo condrocitos, sutura meniscal)',
    codigo: 'RO0703',
    codigoSist: '121202',
    complejidad: 'COMPLEJIDAD 7',
    profesional: 'DR. TAIEL FIORENTINO',
    solicitada: '2026-11-04',
    estado: 'AUTORIZADA',
    fechaCx: '2026-12-10',
    hora: '07:00',
    drive: 'CARGADA',
    cxEstado: 'NO REALIZADA',
    arcoC: 'NO',
    detalle1: 'Prótesis solicitada',
    detalle2: '-',
    documentacion: 'OK',
  },
  {
    id: 'cx3',
    nroSiniestro: '02782932/001/00',
    tipoCirugia: 'Fracturas diafisarias de metacarpianas y falanges (hasta 2). Reducción y osteosíntesis',
    codigo: 'MS0401',
    codigoSist: '120305',
    complejidad: 'COMPLEJIDAD 4',
    profesional: 'DR. JAVIER A. HERNÁNDEZ',
    solicitada: '2026-11-25',
    estado: 'PENDIENTE',
    fechaCx: '2026-12-16',
    hora: '07:00',
    drive: 'CARGADA',
    cxEstado: 'NO REALIZADA',
    arcoC: 'SI',
    detalle1: 'Requiere Arco en C',
    detalle2: '-',
    documentacion: 'PENDIENTE',
  },
];

export const INITIAL_ESPECIALISTAS = [
  {
    id: 'esp1',
    nroSiniestro: '1-277209',
    especialidad: 'CARDIOLOGIA',
    fechaAtencion: '2026-12-02',
    profesional: 'DR. MORA',
    estado: 'REALIZADO',
    observaciones: 'Prequirúrgico ECG cargado automáticamente',
  },
  {
    id: 'esp2',
    nroSiniestro: '1387624',
    especialidad: 'CLINICA MEDICA',
    fechaAtencion: '2026-11-28',
    profesional: 'DRA. M. EUGENIA BAEZ',
    estado: 'REALIZADO',
    observaciones: 'Control clínico pre-alta',
  },
];
