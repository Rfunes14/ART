-- =====================================================================
-- ART PRO — POLICLÍNICA SAN RAFAEL A.M.E.G.
-- Esquema completo para Supabase (PostgreSQL)
-- Pegá todo este archivo en Supabase -> SQL Editor -> Run
-- =====================================================================

-- 1. MÉDICOS / ESPECIALISTAS (con firma digital)
CREATE TABLE IF NOT EXISTS medicos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre_completo TEXT NOT NULL UNIQUE,
  matricula TEXT,
  especialidad TEXT DEFAULT 'Traumatología y Ortopedia',
  firma_url TEXT,
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. NOMENCLADOR OYT 6TA EDICIÓN
CREATE TABLE IF NOT EXISTS nomenclador_oyt (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  codigo_oyt TEXT NOT NULL UNIQUE,
  codigo_sistema TEXT,
  descripcion TEXT NOT NULL,
  complejidad TEXT
);

-- 3. BASE DE INGRESOS (sin columna SOBRE, con extras para Alta SRT y PMI)
CREATE TABLE IF NOT EXISTS ingresos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nro_siniestro TEXT NOT NULL UNIQUE,
  hc TEXT,
  telefono TEXT,
  tel_fijo TEXT,
  dni TEXT NOT NULL,
  apellido_nombre TEXT NOT NULL,
  sexo TEXT CHECK (sexo IN ('M', 'F')),
  art TEXT NOT NULL,
  fecha_siniestro DATE,
  fecha_atencion DATE DEFAULT CURRENT_DATE,
  profesional_1ra_atencion TEXT,
  derivacion TEXT,
  profesional TEXT,
  externa_interna TEXT CHECK (externa_interna IN ('EXTERNA', 'INTERNA')),
  observacion TEXT,
  estado TEXT DEFAULT 'ACTIVO',
  empresa TEXT,
  cuit_empresa TEXT,
  fecha_nacimiento DATE,
  domicilio_calle TEXT,
  domicilio_nro TEXT,
  domicilio_piso TEXT,
  domicilio_dpto TEXT,
  localidad TEXT DEFAULT 'SAN RAFAEL',
  provincia TEXT DEFAULT 'MENDOZA',
  cp TEXT DEFAULT '5600',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. SEGUIMIENTO DE CIRUGÍAS
CREATE TABLE IF NOT EXISTS cirugias (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ingreso_id UUID REFERENCES ingresos(id) ON DELETE CASCADE,
  nro_siniestro TEXT NOT NULL,
  tipo_cirugia TEXT NOT NULL,
  codigo_oyt TEXT,
  codigo_sistema TEXT,
  complejidad TEXT,
  profesional TEXT,
  fecha_solicitud DATE,
  estado_autorizacion TEXT DEFAULT 'PENDIENTE' CHECK (estado_autorizacion IN ('PENDIENTE', 'AUTORIZADA', 'RECHAZADA')),
  fecha_cx DATE,
  hora_cx TEXT,
  drive_estado TEXT DEFAULT 'PENDIENTE',
  cx_estado TEXT DEFAULT 'NO REALIZADA' CHECK (cx_estado IN ('NO REALIZADA', 'REALIZADA', 'SUSPENDIDA')),
  arco_c BOOLEAN DEFAULT false,
  detalle_1 TEXT,
  detalle_2 TEXT,
  documentacion TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 5. CONTROL CON ESPECIALISTAS (Cardiología, Infectología, Clínica Médica, etc.)
CREATE TABLE IF NOT EXISTS controles_especialistas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ingreso_id UUID REFERENCES ingresos(id) ON DELETE CASCADE,
  nro_siniestro TEXT NOT NULL,
  especialidad TEXT NOT NULL,
  fecha_atencion DATE DEFAULT CURRENT_DATE,
  profesional TEXT NOT NULL,
  estado TEXT DEFAULT 'PENDIENTE' CHECK (estado IN ('PENDIENTE', 'REALIZADO', 'REPROGRAMADO')),
  observaciones TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. INFORMES DE ELECTROCARDIOGRAMA
CREATE TABLE IF NOT EXISTS informes_ecg (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ingreso_id UUID REFERENCES ingresos(id) ON DELETE CASCADE,
  cirugia_id UUID REFERENCES cirugias(id) ON DELETE SET NULL,
  control_cardiologia_id UUID REFERENCES controles_especialistas(id) ON DELETE SET NULL,
  nro_siniestro TEXT NOT NULL,
  fecha_informe DATE DEFAULT CURRENT_DATE,
  medico_tratante TEXT,
  practica_indicada TEXT,
  aspectos_tecnicos_satisfactorios BOOLEAN DEFAULT true,
  frecuencia TEXT,
  ritmo_sinusal BOOLEAN DEFAULT true,
  ritmo_otro TEXT,
  pr_seg TEXT,
  onda_p TEXT,
  qrs_seg TEXT,
  qt_seg TEXT,
  eje_qrs TEXT,
  observaciones TEXT,
  conclusion TEXT,
  cardiologo_id UUID REFERENCES medicos(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 7. HISTORIAL DE DOCUMENTOS EMITIDOS (Alta SRT, PMI, RP, Protocolo)
CREATE TABLE IF NOT EXISTS documentos_emitidos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ingreso_id UUID REFERENCES ingresos(id) ON DELETE CASCADE,
  nro_siniestro TEXT NOT NULL,
  tipo_documento TEXT NOT NULL CHECK (tipo_documento IN ('ALTA_SRT', 'PMI', 'RP', 'PROTOCOLO_QX', 'ECG')),
  medico_id UUID REFERENCES medicos(id),
  datos_json JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Índices para búsqueda rápida
CREATE INDEX IF NOT EXISTS idx_ingresos_siniestro ON ingresos(nro_siniestro);
CREATE INDEX IF NOT EXISTS idx_ingresos_dni ON ingresos(dni);
CREATE INDEX IF NOT EXISTS idx_ingresos_nombre ON ingresos(apellido_nombre);
CREATE INDEX IF NOT EXISTS idx_cirugias_siniestro ON cirugias(nro_siniestro);
CREATE INDEX IF NOT EXISTS idx_especialistas_siniestro ON controles_especialistas(nro_siniestro);
CREATE INDEX IF NOT EXISTS idx_especialistas_esp ON controles_especialistas(especialidad);
