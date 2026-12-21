-- =====================================================================
-- ART PRO v4.32 — PERFIL QUIRÓFANO (quirofano@artpro.local)
-- Solo lectura de Cirugías (no puede crear, editar ni borrar nada)
-- + Cierre estricto de solo lectura para Gerencia (gerencia@artpro.local)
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
  CHECK (rol IN ('superadmin', 'admin', 'gerencia', 'quirofano', 'medico', 'medico_secre', 'stats'));

INSERT INTO public.perfiles (id, email, nombre, rol, activo)
SELECT u.id, u.email, 'Quirófano', 'quirofano', true
FROM auth.users u
WHERE LOWER(u.email) = 'quirofano@artpro.local'
ON CONFLICT (id) DO UPDATE
SET nombre = 'Quirófano',
    rol = 'quirofano',
    activo = true;

-- Permitir lectura de cirugias al rol 'quirofano' y 'gerencia' (sin permisos de escritura)
DROP POLICY IF EXISTS "cirugias_select" ON public.cirugias;
CREATE POLICY "cirugias_select" ON public.cirugias
  FOR SELECT TO authenticated
  USING (
    deleted_at IS NULL AND (
      public.get_my_role() IN ('superadmin', 'admin', 'gerencia', 'quirofano', 'stats', 'medico_secre')
      OR (public.get_my_role() = 'medico' AND UPPER(TRIM(profesional)) = public.get_my_medico_nombre())
    )
  );

-- Nota: 'ingresos' mantiene SELECT para usuarios autenticados (necesario para mostrar paciente/DNI/ART en la fila de la cirugía).
-- Ni 'quirofano' ni 'gerencia' poseen políticas INSERT / UPDATE / DELETE en 'cirugias', 'ingresos' ni 'controles_especialistas'.

COMMIT;
