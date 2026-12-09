-- =====================================================================
-- FIX RLS INGRESOS / PERFILES — ART PRO
-- Ejecutar en Supabase -> SQL Editor -> Run si aparece:
-- "new row violates row-level security policy for table ingresos"
-- =====================================================================

-- 1. Asegurar que el usuario autenticado tenga perfil activo en public.perfiles
INSERT INTO public.perfiles (id, email, nombre, rol, activo)
SELECT
  u.id,
  u.email,
  COALESCE(NULLIF(SPLIT_PART(u.email, '@', 1), ''), 'Usuario'),
  'superadmin',
  true
FROM auth.users u
ON CONFLICT (id) DO UPDATE
SET rol = CASE
      WHEN public.perfiles.rol IS NULL OR public.perfiles.rol = '' THEN 'superadmin'
      ELSE public.perfiles.rol
    END,
    activo = true;

-- 2. Reforzar políticas de ingresos (INSERT / UPDATE / DELETE) para superadmin y admin
DROP POLICY IF EXISTS "ingresos_insert" ON public.ingresos;
CREATE POLICY "ingresos_insert" ON public.ingresos
  FOR INSERT TO authenticated
  WITH CHECK (public.get_my_role() IN ('superadmin', 'admin'));

DROP POLICY IF EXISTS "ingresos_update" ON public.ingresos;
CREATE POLICY "ingresos_update" ON public.ingresos
  FOR UPDATE TO authenticated
  USING (public.get_my_role() IN ('superadmin', 'admin'))
  WITH CHECK (public.get_my_role() IN ('superadmin', 'admin'));

DROP POLICY IF EXISTS "ingresos_delete" ON public.ingresos;
CREATE POLICY "ingresos_delete" ON public.ingresos
  FOR DELETE TO authenticated
  USING (public.get_my_role() IN ('superadmin', 'admin'));
