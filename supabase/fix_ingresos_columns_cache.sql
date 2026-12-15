-- =====================================================================
-- FIX: Columna 'externa_interna' en public.ingresos + recarga schema cache
-- Ejecutar en Supabase -> SQL Editor -> Run (si querés mantener o agregar la columna)
-- =====================================================================
ALTER TABLE public.ingresos
  ADD COLUMN IF NOT EXISTS externa_interna TEXT DEFAULT 'INTERNA';

NOTIFY pgrst, 'reload schema';
