-- =====================================================================
-- ART PRO v4.28 — MÓDULO DE TRABAJO DIARIO (AGENDA DIARIA POR MÉDICO)
-- Ejecutar en Supabase -> SQL Editor -> Run
-- Conserva historial operativo de 30 días y registra quién evolucionó (Soledad / Mauricio / Rodrigo)
-- =====================================================================

CREATE TABLE IF NOT EXISTS public.trabajo_diario (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  fecha DATE NOT NULL DEFAULT CURRENT_DATE,
  medico_nombre TEXT NOT NULL,
  ingreso_id UUID REFERENCES public.ingresos(id) ON DELETE SET NULL,
  nro_siniestro TEXT NOT NULL,
  paciente_nombre TEXT NOT NULL,
  proximo_control TEXT DEFAULT '',
  estado TEXT NOT NULL DEFAULT 'PENDIENTE' CHECK (estado IN ('PENDIENTE', 'EVOLUCIONADO')),
  evolucionado_por TEXT DEFAULT '',
  observaciones TEXT DEFAULT '',
  rehabilitacion_lugar TEXT DEFAULT '',
  created_by UUID REFERENCES auth.users(id),
  updated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_trabajo_diario_fecha ON public.trabajo_diario (fecha DESC);
CREATE INDEX IF NOT EXISTS idx_trabajo_diario_siniestro ON public.trabajo_diario (nro_siniestro);

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.trabajo_diario TO authenticated;
ALTER TABLE public.trabajo_diario ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "trabajo_diario_select" ON public.trabajo_diario;
CREATE POLICY "trabajo_diario_select" ON public.trabajo_diario
  FOR SELECT TO authenticated
  USING (
    public.get_my_role() IS NOT NULL
    AND fecha >= (CURRENT_DATE - INTERVAL '30 days')
  );

DROP POLICY IF EXISTS "trabajo_diario_write" ON public.trabajo_diario;
CREATE POLICY "trabajo_diario_write" ON public.trabajo_diario
  FOR ALL TO authenticated
  USING (public.get_my_role() IN ('superadmin', 'admin'))
  WITH CHECK (public.get_my_role() IN ('superadmin', 'admin'));

DO $$
BEGIN
  IF to_regclass('public.trabajo_diario') IS NOT NULL
     AND NOT EXISTS (
       SELECT 1 FROM pg_publication_tables
       WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'trabajo_diario'
     ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.trabajo_diario;
  END IF;
END $$;
