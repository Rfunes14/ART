-- =====================================================================
-- ART PRO — PERFIL GERENCIA (gerencia@artpro.local)
-- Solo acceso a: Dashboard, Control por Especialidades y Cirugías
-- Ejecutar en Supabase -> SQL Editor -> Run
-- =====================================================================
BEGIN;

DO $$
DECLARE c_name TEXT;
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
  CHECK (rol IN ('superadmin', 'admin', 'gerencia', 'medico', 'medico_secre', 'stats'));

INSERT INTO public.perfiles (id, email, nombre, rol, activo)
SELECT u.id, u.email, 'Gerencia', 'gerencia', true
FROM auth.users u
WHERE LOWER(u.email) = 'gerencia@artpro.local'
ON CONFLICT (id) DO UPDATE
SET nombre = 'Gerencia',
    rol = 'gerencia',
    activo = true;

-- Permitir lectura de cirugias y controles_especialistas al rol 'gerencia'
DROP POLICY IF EXISTS "cirugias_select" ON public.cirugias;
CREATE POLICY "cirugias_select" ON public.cirugias
  FOR SELECT TO authenticated
  USING (
    deleted_at IS NULL AND (
      public.get_my_role() IN ('superadmin', 'admin', 'gerencia', 'stats', 'medico_secre')
      OR (public.get_my_role() = 'medico' AND UPPER(TRIM(profesional)) = public.get_my_medico_nombre())
    )
  );

DROP POLICY IF EXISTS "especialistas_select" ON public.controles_especialistas;
CREATE POLICY "especialistas_select" ON public.controles_especialistas
  FOR SELECT TO authenticated
  USING (public.get_my_role() IN ('superadmin', 'admin', 'gerencia', 'stats'));

COMMIT;
