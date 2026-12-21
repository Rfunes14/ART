-- =====================================================================
-- ART PRO — UNIFICACIÓN Y LIMPIEZA DE ESPECIALIDADES (SIN DUPLICADOS)
-- Ejecutar en Supabase -> SQL Editor -> Run
-- =====================================================================
BEGIN;

-- Normalizar mayúsculas y espacios
UPDATE public.medicos
SET especialidad = UPPER(regexp_replace(TRIM(COALESCE(especialidad, '')), '\s+', ' ', 'g'))
WHERE especialidad IS NOT NULL;

UPDATE public.ingresos
SET derivacion = UPPER(regexp_replace(TRIM(COALESCE(derivacion, '')), '\s+', ' ', 'g'))
WHERE derivacion IS NOT NULL;

UPDATE public.controles_especialistas
SET especialidad = UPPER(regexp_replace(TRIM(COALESCE(especialidad, '')), '\s+', ' ', 'g'))
WHERE especialidad IS NOT NULL;

-- Unificar variantes en public.medicos
UPDATE public.medicos
SET especialidad = 'MÉDICO'
WHERE UPPER(TRIM(COALESCE(especialidad, ''))) IN ('MEDICA', 'MÉDICA', 'MEDICO', 'MÉDICO');

UPDATE public.medicos
SET especialidad = 'ORTOPEDIA Y TRAUMATOLOGÍA'
WHERE UPPER(TRIM(COALESCE(especialidad, ''))) IN (
  'TRAUMATOLOGIA', 'TRAUMATOLOGÍA',
  'TRAUMATOLOGIA Y ORTOPEDIA', 'TRAUMATOLOGÍA Y ORTOPEDIA',
  'ORTOPEDIA Y TRAUMATOLOGIA', 'ORTOPEDIA Y TRAUMATOLOGÍA'
);

-- Unificar variantes en public.ingresos (derivacion)
UPDATE public.ingresos
SET derivacion = 'MÉDICO'
WHERE UPPER(TRIM(COALESCE(derivacion, ''))) IN ('MEDICA', 'MÉDICA', 'MEDICO', 'MÉDICO');

UPDATE public.ingresos
SET derivacion = 'ORTOPEDIA Y TRAUMATOLOGÍA'
WHERE UPPER(TRIM(COALESCE(derivacion, ''))) IN (
  'TRAUMATOLOGIA', 'TRAUMATOLOGÍA',
  'TRAUMATOLOGIA Y ORTOPEDIA', 'TRAUMATOLOGÍA Y ORTOPEDIA',
  'ORTOPEDIA Y TRAUMATOLOGIA', 'ORTOPEDIA Y TRAUMATOLOGÍA'
);

-- Unificar variantes en public.controles_especialistas
UPDATE public.controles_especialistas
SET especialidad = 'MÉDICO'
WHERE UPPER(TRIM(COALESCE(especialidad, ''))) IN ('MEDICA', 'MÉDICA', 'MEDICO', 'MÉDICO');

UPDATE public.controles_especialistas
SET especialidad = 'ORTOPEDIA Y TRAUMATOLOGÍA'
WHERE UPPER(TRIM(COALESCE(especialidad, ''))) IN (
  'TRAUMATOLOGIA', 'TRAUMATOLOGÍA',
  'TRAUMATOLOGIA Y ORTOPEDIA', 'TRAUMATOLOGÍA Y ORTOPEDIA',
  'ORTOPEDIA Y TRAUMATOLOGIA', 'ORTOPEDIA Y TRAUMATOLOGÍA'
);

COMMIT;
