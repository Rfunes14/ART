-- =====================================================================
-- ART PRO — RESET LIMPIO DE MÉDICOS + CARGA OFICIAL (MATRÍCULA ÚNICA)
-- Ejecutar en Supabase -> SQL Editor -> Run
-- =====================================================================
BEGIN;

-- 1. Desvincular referencias opcionales
UPDATE public.perfiles SET medico_id = NULL WHERE medico_id IS NOT NULL;
UPDATE public.informes_ecg SET cardiologo_id = NULL WHERE cardiologo_id IS NOT NULL;

-- 2. Borrar médicos anteriores
DELETE FROM public.medicos;

-- 3. Limpiar memorias viejas
DELETE FROM public.configuracion
WHERE clave IN ('medicos_memoria', 'derivaciones_memoria');

-- 4. Insertar los 22 médicos oficiales
INSERT INTO public.medicos (nombre_completo, especialidad, matricula, firma_url)
VALUES
  ('DR. ABAGIANOS EMILIO', 'NEUROCIRUGÍA', 'M.P. 2850', ''),
  ('DRA. BÁEZ EUGENIA', 'CLÍNICA MÉDICA', 'M.P. 9437', ''),
  ('DR. BAYÓN PABLO', 'CLÍNICA MÉDICA', 'M.P. 5995', ''),
  ('DR. CHAVARRI EDUARDO', 'ORTOPEDIA Y TRAUMATOLOGÍA', 'M.P. 12087', ''),
  ('DR. OLIVA MARTÍN', 'OFTALMOLOGÍA', 'M.P. 6543', ''),
  ('DR. FIORENTINO TAIEL', 'ORTOPEDIA Y TRAUMATOLOGÍA', 'M.P. 14386', ''),
  ('DR. GATTI ANDRÉS', 'ORTOPEDIA Y TRAUMATOLOGÍA', 'M.P. 10165', ''),
  ('DR. HERMOSA CECILIO', 'ORTOPEDIA Y TRAUMATOLOGÍA', 'M.P. 9978', ''),
  ('DR. HERNÁNDEZ JAVIER', 'ORTOPEDIA Y TRAUMATOLOGÍA', 'M.P. 7860', ''),
  ('DRA. LAGUNAS JENNIFER', 'OFTALMOLOGÍA', 'M.P. 10981', ''),
  ('DR. LEITON CARLOS', 'ORTOPEDIA Y TRAUMATOLOGÍA', 'M.P. 13812', ''),
  ('DR. MAMANÍ DANTE', 'CLÍNICA MÉDICA', 'M.P. 12079', ''),
  ('DR. MAMANÍ ROBERTO', 'HEMATOLOGÍA', 'M.P. 9015', ''),
  ('DR. PASCUTTINI SERGIO', 'ORTOPEDIA Y TRAUMATOLOGÍA', 'M.P. 4928', ''),
  ('DR. RUBIO SAMUEL', 'CLÍNICA MÉDICA', 'M.P. 10369', ''),
  ('DR. TAPIA JUAN', 'CIRUGÍA GENERAL', 'M.P. 11356', ''),
  ('DR. YASUFF YAIR', 'INFECTOLOGÍA', 'M.P. 11115', ''),
  ('DR. JULIÁN GERARDO', 'MAXILOFACIAL', 'M.P. 1101', ''),
  ('DR. OLIVERA AGUSTÍN', 'MÉDICO', 'M.P. 13952', ''),
  ('DR. MONDINO HORACIO', 'CLÍNICA MÉDICA', 'M.P. 6687', ''),
  ('DR. CASTAÑO DANIEL', 'CLÍNICA MÉDICA', 'M.P. 6305', ''),
  ('DRA. SOSA AGUSTINA', 'MÉDICA', 'M.P. 15685', '');

-- 5. Re-vincular perfiles conocidos por matrícula
UPDATE public.perfiles p
SET medico_id = m.id
FROM public.medicos m
WHERE (p.email = 'gatti@artpro.local' AND m.matricula = 'M.P. 10165')
   OR (p.email = 'hernandez@artpro.local' AND m.matricula = 'M.P. 7860')
   OR (p.email = 'chavarri@artpro.local' AND m.matricula = 'M.P. 12087')
   OR (p.email = 'fiorentino@artpro.local' AND m.matricula = 'M.P. 14386')
   OR (p.email = 'hermosa@artpro.local' AND m.matricula = 'M.P. 9978')
   OR (p.email = 'abagianos@artpro.local' AND m.matricula = 'M.P. 2850')
   OR (p.email = 'baez@artpro.local' AND m.matricula = 'M.P. 9437')
   OR (p.email = 'oliva@artpro.local' AND m.matricula = 'M.P. 6543')
   OR (p.email = 'lagunas@artpro.local' AND m.matricula = 'M.P. 10981')
   OR (p.email = 'sosa@artpro.local' AND m.matricula = 'M.P. 15685');

COMMIT;
