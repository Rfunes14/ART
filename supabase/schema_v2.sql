-- =====================================================================
-- ART PRO v2 — POLICLÍNICA SAN RAFAEL A.M.E.G.
-- Ejecutar en Supabase -> SQL Editor -> Run
-- Crea las tablas nuevas de v2 (Memoria de Protocolos + Vademécum)
-- =====================================================================

-- 1. MEMORIA DE PROTOCOLOS QUIRÚRGICOS (el sistema aprende cada protocolo)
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

-- 2. VADEMÉCUM PERSONALIZABLE EN LA NUBE
CREATE TABLE IF NOT EXISTS vademecum (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre TEXT NOT NULL UNIQUE,
  marcas TEXT,
  presentacion TEXT,
  posologia TEXT,
  categoria TEXT DEFAULT 'Analgésico / AINE',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. CONFIGURACIÓN (Logo institucional compartido)
CREATE TABLE IF NOT EXISTS configuracion (
  clave TEXT PRIMARY KEY,
  valor TEXT
);

-- Desactivar RLS para uso fluido del equipo interno
ALTER TABLE plantillas_protocolos DISABLE ROW LEVEL SECURITY;
ALTER TABLE vademecum DISABLE ROW LEVEL SECURITY;
ALTER TABLE configuracion DISABLE ROW LEVEL SECURITY;

-- Agregar a Realtime (ignorar error si ya estaban agregadas)
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE plantillas_protocolos, vademecum;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;
