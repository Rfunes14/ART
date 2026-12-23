-- =====================================================================
-- ART PRO v4.36 — PERFIL INTERNACIÓN (internacion@artpro.local)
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
  WHERE nsp.nspname = 'public' AND rel.relname = 'perfiles' AND con.contype = 'c'
    AND pg_get_constraintdef(con.oid) ILIKE '%rol%';
  IF c_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.perfiles DROP CONSTRAINT %I', c_name);
  END IF;
END $$;

ALTER TABLE public.perfiles
  ADD CONSTRAINT perfiles_rol_check
  CHECK (rol IN ('superadmin', 'admin', 'gerencia', 'quirofano', 'internacion', 'medico', 'medico_secre', 'stats'));

INSERT INTO public.perfiles (id, email, nombre, rol, activo)
SELECT u.id, u.email, 'Internación', 'internacion', true
FROM auth.users u
WHERE LOWER(u.email) = 'internacion@artpro.local'
ON CONFLICT (id) DO UPDATE
  SET nombre = 'Internación', rol = 'internacion', activo = true;

COMMIT;
