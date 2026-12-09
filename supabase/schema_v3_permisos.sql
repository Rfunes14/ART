-- =====================================================================
-- ART PRO v3 — FIX PERMISOS SUPABASE + PORTAL MÉDICOS
-- Pegá TODO este bloque en Supabase -> SQL Editor -> Run
-- Resuelve: "permission denied for table nomenclador_oyt" y carga de logo/firmas
-- =====================================================================

-- 1. Asegurar tablas de v2/v3
CREATE TABLE IF NOT EXISTS configuracion (
  clave TEXT PRIMARY KEY,
  valor TEXT
);

CREATE TABLE IF NOT EXISTS plantillas_protocolos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  codigo_oyt TEXT,
  titulo TEXT NOT NULL UNIQUE,
  diag_pre TEXT,
  diag_post TEXT,
  hallazgos TEXT,
  procedimiento TEXT NOT NULL,
  usos INT DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS vademecum (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre TEXT NOT NULL UNIQUE,
  marcas TEXT,
  presentacion TEXT,
  posologia TEXT,
  categoria TEXT DEFAULT 'Analgésico / AINE',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Agregar columna de PIN de acceso independiente a cada médico
ALTER TABLE medicos ADD COLUMN IF NOT EXISTS pin_acceso TEXT;

-- 3. DESACTIVAR RLS en TODAS las tablas
ALTER TABLE IF EXISTS ingresos DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS cirugias DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS controles_especialistas DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS informes_ecg DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS medicos DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS nomenclador_oyt DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS documentos_emitidos DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS configuracion DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS plantillas_protocolos DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS vademecum DISABLE ROW LEVEL SECURITY;

-- 4. OTORGAR PERMISOS COMPLETOS (GRANT) a los roles anon y authenticated
-- (Esto corrige el error "permission denied for table nomenclador_oyt" y las imágenes)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;

-- 5. Activar Realtime en las tablas nuevas (sin fallar si ya estaban)
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE plantillas_protocolos, vademecum, configuracion, nomenclador_oyt;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;
