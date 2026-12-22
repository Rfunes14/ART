-- =====================================================================
-- ART PRO v4.34 — INTERNACIÓN Y HOJA DE EVOLUCIONES MULTIDISCIPLINARIAS
-- Ejecutar en Supabase -> SQL Editor -> Run
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.internaciones (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ingreso_id UUID REFERENCES public.ingresos(id) ON DELETE CASCADE,
  nro_siniestro TEXT NOT NULL,
  sala_habitacion TEXT DEFAULT '',
  cama TEXT DEFAULT '',
  fecha_internacion DATE NOT NULL DEFAULT CURRENT_DATE,
  fecha_alta_internacion DATE,
  diagnostico_ingreso TEXT DEFAULT '',
  estado TEXT NOT NULL DEFAULT 'INTERNADO' CHECK (estado IN ('INTERNADO', 'ALTA_INTERNACION')),
  created_by UUID REFERENCES auth.users(id),
  updated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.evoluciones_internacion (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  internacion_id UUID REFERENCES public.internaciones(id) ON DELETE CASCADE,
  nro_siniestro TEXT NOT NULL,
  fecha_evolucion DATE NOT NULL DEFAULT CURRENT_DATE,
  hora_evolucion TEXT DEFAULT '08:00',
  disciplina TEXT NOT NULL DEFAULT 'Médico Clínico',
  profesional_nombre TEXT NOT NULL,
  matricula TEXT DEFAULT '',
  signos_vitales TEXT DEFAULT '',
  evolucion_texto TEXT NOT NULL,
  indicaciones TEXT DEFAULT '',
  autor_email TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_internaciones_siniestro ON public.internaciones (nro_siniestro);
CREATE INDEX IF NOT EXISTS idx_evoluciones_siniestro ON public.evoluciones_internacion (nro_siniestro, fecha_evolucion DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.internaciones TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.evoluciones_internacion TO authenticated;

ALTER TABLE public.internaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evoluciones_internacion ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "internaciones_select" ON public.internaciones;
CREATE POLICY "internaciones_select" ON public.internaciones
  FOR SELECT TO authenticated USING (public.get_my_role() IS NOT NULL);

DROP POLICY IF EXISTS "internaciones_write" ON public.internaciones;
CREATE POLICY "internaciones_write" ON public.internaciones
  FOR ALL TO authenticated
  USING (public.get_my_role() IN ('superadmin', 'admin', 'medico', 'medico_secre'))
  WITH CHECK (public.get_my_role() IN ('superadmin', 'admin', 'medico', 'medico_secre'));

DROP POLICY IF EXISTS "evoluciones_select" ON public.evoluciones_internacion;
CREATE POLICY "evoluciones_select" ON public.evoluciones_internacion
  FOR SELECT TO authenticated USING (public.get_my_role() IS NOT NULL);

DROP POLICY IF EXISTS "evoluciones_write" ON public.evoluciones_internacion;
CREATE POLICY "evoluciones_write" ON public.evoluciones_internacion
  FOR ALL TO authenticated
  USING (public.get_my_role() IN ('superadmin', 'admin', 'medico', 'medico_secre'))
  WITH CHECK (public.get_my_role() IN ('superadmin', 'admin', 'medico', 'medico_secre'));

DO $$
BEGIN
  IF to_regclass('public.internaciones') IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'internaciones'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.internaciones;
  END IF;
  IF to_regclass('public.evoluciones_internacion') IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'evoluciones_internacion'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.evoluciones_internacion;
  END IF;
END $$;

NOTIFY pgrst, 'reload schema';
