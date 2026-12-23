-- =====================================================================
-- ART PRO v4.37 — INTERNACIÓN EN ROLES + TABLA PRÁCTICAS MENORES
-- Ejecutar en Supabase -> SQL Editor -> Run
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.practicas_menores (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ingreso_id UUID REFERENCES public.ingresos(id) ON DELETE SET NULL,
  nro_siniestro TEXT NOT NULL,
  tipo_practica TEXT NOT NULL DEFAULT 'YESO',
  descripcion TEXT NOT NULL,
  profesional TEXT DEFAULT '',
  fecha DATE NOT NULL DEFAULT CURRENT_DATE,
  estado TEXT NOT NULL DEFAULT 'REALIZADA',
  observaciones TEXT DEFAULT '',
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.practicas_menores TO authenticated;
ALTER TABLE public.practicas_menores ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "practicas_menores_select" ON public.practicas_menores;
CREATE POLICY "practicas_menores_select" ON public.practicas_menores
  FOR SELECT TO authenticated USING (public.get_my_role() IS NOT NULL);

DROP POLICY IF EXISTS "practicas_menores_write" ON public.practicas_menores;
CREATE POLICY "practicas_menores_write" ON public.practicas_menores
  FOR ALL TO authenticated
  USING (public.get_my_role() IN ('superadmin', 'admin', 'medico', 'medico_secre'))
  WITH CHECK (public.get_my_role() IN ('superadmin', 'admin', 'medico', 'medico_secre'));

NOTIFY pgrst, 'reload schema';
