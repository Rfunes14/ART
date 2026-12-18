-- =====================================================================
-- ART PRO — UNIFICACIÓN GOBIERNO DE MENDOZA + LIMPIEZA MÉDICOS EN INGRESOS
-- Ejecutar en Supabase -> SQL Editor -> Run
-- =====================================================================
BEGIN;

-- 1. Columna opcional de dependencia / ministerio en ingresos
ALTER TABLE public.ingresos ADD COLUMN IF NOT EXISTS dependencia TEXT;
NOTIFY pgrst, 'reload schema';

-- 2. Unificar todo el CUIT 30-68923554-5 bajo GOBIERNO DE MENDOZA (conservando el área en dependencia)
UPDATE public.ingresos
SET
  dependencia = COALESCE(
    NULLIF(TRIM(dependencia), ''),
    CASE
      WHEN UPPER(TRIM(COALESCE(empresa, ''))) <> 'GOBIERNO DE MENDOZA'
      THEN UPPER(TRIM(empresa))
      ELSE NULL
    END
  ),
  empresa = 'GOBIERNO DE MENDOZA'
WHERE deleted_at IS NULL
  AND (
    regexp_replace(COALESCE(cuit_empresa, ''), '\D', '', 'g') = '30689235545'
    OR UPPER(TRIM(COALESCE(empresa, ''))) IN (
      'MINISTERIO DE SEGURIDAD',
      'MINSAL - GOB DE MZA',
      'DIRECCION GENERAL DE ESCUELAS',
      'DIRECCIÓN GENERAL DE ESCUELAS',
      'MINISTERIO DE EDUCACION',
      'MINISTERIO DE EDUCACIÓN',
      'GOBIERNO DE MENDOZA'
    )
  );

-- 3. Limpiar médicos en `ingresos` que no coincidan con `public.medicos` (dejando NULL para reasignar desde el catálogo oficial)
UPDATE public.ingresos
SET profesional = NULL
WHERE deleted_at IS NULL
  AND COALESCE(TRIM(profesional), '') <> ''
  AND UPPER(TRIM(profesional)) NOT IN (
    SELECT UPPER(TRIM(nombre_completo)) FROM public.medicos
  );

UPDATE public.ingresos
SET profesional_1ra_atencion = NULL
WHERE deleted_at IS NULL
  AND COALESCE(TRIM(profesional_1ra_atencion), '') <> ''
  AND UPPER(TRIM(profesional_1ra_atencion)) NOT IN (
    SELECT UPPER(TRIM(nombre_completo)) FROM public.medicos
  );

-- 4. Limpiar memorias viejas en configuracion
DELETE FROM public.configuracion
WHERE clave IN ('medicos_memoria', 'derivaciones_memoria', 'empresas_memoria');

COMMIT;
