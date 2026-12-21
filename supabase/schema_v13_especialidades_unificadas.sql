-- =====================================================================
-- ART PRO — UNIFICACIÓN Y LIMPIEZA DE ESPECIALIDADES (SIN DUPLICADOS)
-- Ejecutar en Supabase -> SQL Editor -> Run
-- =====================================================================
BEGIN;

-- Normalizar mayúsculas y espacios en especialidad de médicos
UPDATE public.medicos
SET especialidad = UPPER(regexp_replace(TRIM(COALESCE(especialidad, '')), '\s+', ' ', 'g'))
WHERE especialidad IS NOT NULL;

-- Normalizar mayúsculas y espacios en derivación de ingresos
UPDATE public.ingresos
SET derivacion = UPPER(regexp_replace(TRIM(COALESCE(derivacion, '')), '\s+', ' ', 'g'))
WHERE derivacion IS NOT NULL;

-- Normalizar mayúsculas y espacios en especialidad de controles_especialistas
UPDATE public.controles_especialistas
SET especialidad = UPPER(regexp_replace(TRIM(COALESCE(especialidad, '')), '\s+', ' ', 'g'))
WHERE especialidad IS NOT NULL;

COMMIT;
