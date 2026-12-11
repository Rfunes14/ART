-- =====================================================================
-- ART PRO v4.18.1 — BASE PRIVADA DE PACIENTES / OBRAS SOCIALES (DR. GATTI)
-- + PERFIL SECRETARIA DE CONSULTORIO (rol: 'medico_secre')
--   * Ve todas las cirugías (ART y consultorios/obras sociales)
--   * Carga y gestiona ingresos de pacientes privados / obras sociales (pacientes_gatti)
--   * Accede a RP + Vademécum y Mis prestadores
-- Ejecutar en Supabase -> SQL Editor -> Run
-- =====================================================================

DO $$
DECLARE
  c_name TEXT;
BEGIN
  SELECT con.conname INTO c_name
  FROM pg_constraint con
  JOIN pg_class rel ON rel.oid = con.conrelid
  JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
  WHERE nsp.nspname = 'public'
    AND rel.relname = 'perfiles'
    AND con.contype = 'c'
    AND pg_get_constraintdef(con.oid) ILIKE '%rol%';

  IF c_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.perfiles DROP CONSTRAINT %I', c_name);
  END IF;
END $$;

ALTER TABLE public.perfiles
  ADD CONSTRAINT perfiles_rol_check
  CHECK (rol IN ('superadmin', 'admin', 'medico', 'medico_secre', 'stats'));

CREATE TABLE IF NOT EXISTS public.pacientes_gatti (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  medico_id UUID NOT NULL REFERENCES public.medicos(id) ON DELETE CASCADE,
  prestador_id TEXT DEFAULT 'consultorio_privado',
  prestador_nombre TEXT DEFAULT 'CONSULTORIO PRIVADO DR. GATTI',
  apellido_nombre TEXT NOT NULL,
  dni TEXT NOT NULL,
  fecha_nacimiento DATE,
  telefono TEXT,
  obra_social TEXT NOT NULL DEFAULT 'PARTICULAR',
  nro_afiliado TEXT,
  domicilio TEXT,
  localidad TEXT DEFAULT 'SAN RAFAEL',
  observaciones TEXT,
  created_by UUID REFERENCES auth.users(id),
  updated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.pacientes_gatti TO authenticated;
ALTER TABLE public.pacientes_gatti ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.get_my_medico_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT medico_id FROM public.perfiles WHERE id = auth.uid() AND activo = true LIMIT 1;
$$;

DROP POLICY IF EXISTS "pacientes_gatti_select" ON public.pacientes_gatti;
CREATE POLICY "pacientes_gatti_select" ON public.pacientes_gatti
  FOR SELECT TO authenticated
  USING (medico_id = public.get_my_medico_id());

DROP POLICY IF EXISTS "pacientes_gatti_insert" ON public.pacientes_gatti;
CREATE POLICY "pacientes_gatti_insert" ON public.pacientes_gatti
  FOR INSERT TO authenticated
  WITH CHECK (
    medico_id = public.get_my_medico_id()
    AND public.get_my_role() IN ('medico', 'medico_secre')
  );

DROP POLICY IF EXISTS "pacientes_gatti_update" ON public.pacientes_gatti;
CREATE POLICY "pacientes_gatti_update" ON public.pacientes_gatti
  FOR UPDATE TO authenticated
  USING (
    medico_id = public.get_my_medico_id()
    AND public.get_my_role() IN ('medico', 'medico_secre')
  )
  WITH CHECK (
    medico_id = public.get_my_medico_id()
    AND public.get_my_role() IN ('medico', 'medico_secre')
  );

DROP POLICY IF EXISTS "pacientes_gatti_delete" ON public.pacientes_gatti;
CREATE POLICY "pacientes_gatti_delete" ON public.pacientes_gatti
  FOR DELETE TO authenticated
  USING (
    medico_id = public.get_my_medico_id()
    AND public.get_my_role() IN ('medico', 'medico_secre')
  );

-- Secretaria del Dr. Gatti ('medico_secre') puede ver todas las cirugías (ART y consultorio)
DROP POLICY IF EXISTS "cirugias_select" ON public.cirugias;
CREATE POLICY "cirugias_select" ON public.cirugias
  FOR SELECT TO authenticated
  USING (
    deleted_at IS NULL AND (
      public.get_my_role() IN ('superadmin', 'admin', 'stats', 'medico_secre')
      OR (
        public.get_my_role() = 'medico'
        AND UPPER(TRIM(profesional)) = public.get_my_medico_nombre()
      )
    )
  );

DROP POLICY IF EXISTS "cfg_write" ON public.configuracion;
CREATE POLICY "cfg_write" ON public.configuracion
  FOR ALL TO authenticated
  USING (
    public.get_my_role() IN ('superadmin', 'admin')
    OR (
      public.get_my_role() IN ('medico', 'medico_secre')
      AND clave IN ('gatti_prestadores', 'gatti_obras_sociales')
    )
  )
  WITH CHECK (
    public.get_my_role() IN ('superadmin', 'admin')
    OR (
      public.get_my_role() IN ('medico', 'medico_secre')
      AND clave IN ('gatti_prestadores', 'gatti_obras_sociales')
    )
  );

INSERT INTO public.perfiles (id, email, nombre, rol, medico_id, activo)
SELECT
  u.id,
  u.email,
  'Secretaria Dr. Gatti',
  'medico_secre',
  (SELECT id FROM public.medicos WHERE matricula ILIKE '%10165%' OR nombre_completo ILIKE '%GATTI%' LIMIT 1),
  true
FROM auth.users u
WHERE LOWER(u.email) = 'secre.gatti@artpro.local'
ON CONFLICT (id) DO UPDATE
SET nombre = EXCLUDED.nombre,
    rol = 'medico_secre',
    medico_id = COALESCE(EXCLUDED.medico_id, public.perfiles.medico_id),
    activo = true;
