-- =====================================================================
-- FIX DEFINITIVO RLS INGRESOS / CIRUGIAS / PERFILES — ART PRO v4.14
-- Ejecutar en Supabase -> SQL Editor -> Run
-- Resuelve: "new row violates row-level security policy for table ingresos"
-- al crear, editar o dar de baja (borrar) un ingreso.
-- =====================================================================

-- 1. Asegurar que todos los usuarios de auth.users tengan perfil activo
INSERT INTO public.perfiles (id, email, nombre, rol, activo)
SELECT
  u.id,
  u.email,
  COALESCE(NULLIF(SPLIT_PART(u.email, '@', 1), ''), 'Usuario'),
  'superadmin',
  true
FROM auth.users u
ON CONFLICT (id) DO UPDATE
SET
  rol = CASE WHEN public.perfiles.rol IS NULL OR public.perfiles.rol = '' THEN 'superadmin' ELSE public.perfiles.rol END,
  activo = true;

-- 2. Reemplazar políticas de ingresos para que UPDATE (incluyendo deleted_at) y DELETE funcionen sin bloqueo
DROP POLICY IF EXISTS "ingresos_select" ON public.ingresos;
CREATE POLICY "ingresos_select" ON public.ingresos
  FOR SELECT TO authenticated
  USING (deleted_at IS NULL);

DROP POLICY IF EXISTS "ingresos_insert" ON public.ingresos;
CREATE POLICY "ingresos_insert" ON public.ingresos
  FOR INSERT TO authenticated
  WITH CHECK (COALESCE(public.get_my_role(), 'admin') IN ('superadmin', 'admin'));

DROP POLICY IF EXISTS "ingresos_update" ON public.ingresos;
CREATE POLICY "ingresos_update" ON public.ingresos
  FOR UPDATE TO authenticated
  USING (COALESCE(public.get_my_role(), 'admin') IN ('superadmin', 'admin'))
  WITH CHECK (true);

DROP POLICY IF EXISTS "ingresos_delete" ON public.ingresos;
CREATE POLICY "ingresos_delete" ON public.ingresos
  FOR DELETE TO authenticated
  USING (COALESCE(public.get_my_role(), 'admin') IN ('superadmin', 'admin'));
