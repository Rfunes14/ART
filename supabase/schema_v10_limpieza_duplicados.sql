-- =====================================================================
-- ART PRO v4.31 — LIMPIEZA DE DUPLICADOS Y BLINDAJE DE UNICIDAD (SQL)
-- Ejecutar en Supabase -> SQL Editor -> Run
-- =====================================================================

-- 1. AUDITORÍA PREVIA: Detectar CUITs compartidos por 2 o más razones sociales distintas
SELECT
  regexp_replace(COALESCE(cuit_empresa, ''), '\D', '', 'g') AS cuit_limpio,
  array_agg(DISTINCT UPPER(TRIM(empresa))) AS razones_sociales,
  COUNT(DISTINCT UPPER(TRIM(empresa))) AS cantidad_empresas
FROM public.ingresos
WHERE deleted_at IS NULL
  AND COALESCE(empresa, '') <> ''
  AND length(regexp_replace(COALESCE(cuit_empresa, ''), '\D', '', 'g')) >= 8
GROUP BY 1
HAVING COUNT(DISTINCT UPPER(TRIM(empresa))) > 1;

-- 2. NORMALIZAR Y DEDUPLICAR MÉDICOS POR MATRÍCULA (ID único)
WITH med_norm AS (
  SELECT
    id,
    UPPER(regexp_replace(TRIM(nombre_completo), '\s+', ' ', 'g')) AS nombre_limpio,
    UPPER(
      regexp_replace(
        regexp_replace(COALESCE(matricula, ''), '^(M\.?\s*P\.?\s*|MP\s*|MAT\.?\s*|M\.?\s*N\.?)', '', 'i'),
        '[^A-Z0-9]', '', 'g'
      )
    ) AS mat_key,
    created_at,
    ROW_NUMBER() OVER (
      PARTITION BY COALESCE(
        NULLIF(UPPER(regexp_replace(regexp_replace(COALESCE(matricula, ''), '^(M\.?\s*P\.?\s*|MP\s*|MAT\.?\s*|M\.?\s*N\.?)', '', 'i'), '[^A-Z0-9]', '', 'g')), ''),
        'ID_' || id::TEXT
      )
      ORDER BY (CASE WHEN COALESCE(firma_url, '') <> '' THEN 0 ELSE 1 END), created_at ASC
    ) AS rn
  FROM public.medicos
)
DELETE FROM public.medicos m
USING med_norm d
WHERE m.id = d.id
  AND d.rn > 1;

-- 3. NORMALIZAR Y DEDUPLICAR INGRESOS DUPLICADOS POR N° DE SINIESTRO (borrado lógico)
WITH ing_ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY LOWER(regexp_replace(TRIM(COALESCE(nro_siniestro, '')), '^0+', ''))
      ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST
    ) AS rn
  FROM public.ingresos
  WHERE deleted_at IS NULL
    AND TRIM(COALESCE(nro_siniestro, '')) <> ''
)
UPDATE public.ingresos i
SET deleted_at = NOW()
FROM ing_ranked r
WHERE i.id = r.id
  AND r.rn > 1;

-- 4. LIMPIAR MEMORIAS DUPLICADAS EN CONFIGURACION (médicos/derivaciones/calles/empresas)
DELETE FROM public.configuracion
WHERE clave IN ('medicos_memoria', 'derivaciones_memoria');

-- 5. ÍNDICE ÚNICO PARCIAL POR MATRÍCULA (cuando exista matrícula)
CREATE UNIQUE INDEX IF NOT EXISTS ux_medicos_matricula_norm
ON public.medicos (
  UPPER(
    regexp_replace(
      regexp_replace(COALESCE(matricula, ''), '^(M\.?\s*P\.?\s*|MP\s*|MAT\.?\s*|M\.?\s*N\.?)', '', 'i'),
      '[^A-Z0-9]', '', 'g'
    )
  )
)
WHERE length(
  UPPER(
    regexp_replace(
      regexp_replace(COALESCE(matricula, ''), '^(M\.?\s*P\.?\s*|MP\s*|MAT\.?\s*|M\.?\s*N\.?)', '', 'i'),
      '[^A-Z0-9]', '', 'g'
    )
  )
) >= 3;

NOTIFY pgrst, 'reload schema';
