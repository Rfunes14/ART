-- =====================================================================
-- ART PRO v4.0 — ASIGNACIÓN DE ROLES EN public.perfiles
-- Ejecutar DESPUÉS de crear los usuarios en Authentication -> Users
-- (con Auto Confirm User tildado):
--   rodrigo@artpro.local   (Superusuario)
--   soledad@artpro.local   (Coordinación ART)
--   mauricio@artpro.local  (Coordinación ART)
--   art@artpro.local       (Solo Estadísticas)
--   gatti@artpro.local, hernandez@artpro.local, chavarri@artpro.local,
--   fiorentino@artpro.local, hermosa@artpro.local, abagianos@artpro.local,
--   baez@artpro.local, oliva@artpro.local, lagunas@artpro.local,
--   mora@artpro.local, correa@artpro.local, sosa@artpro.local
-- =====================================================================

INSERT INTO public.perfiles (id, email, nombre, rol, medico_id)
SELECT
  u.id,
  u.email,
  CASE u.email
    WHEN 'rodrigo@artpro.local' THEN 'Rodrigo'
    WHEN 'soledad@artpro.local' THEN 'Soledad'
    WHEN 'mauricio@artpro.local' THEN 'Mauricio'
    WHEN 'art@artpro.local' THEN 'ART'
    WHEN 'gatti@artpro.local' THEN 'DR. ANDRÉS GERMÁN GATTI'
    WHEN 'hernandez@artpro.local' THEN 'DR. JAVIER A. HERNÁNDEZ'
    WHEN 'chavarri@artpro.local' THEN 'DR. EDUARDO CHAVARRI'
    WHEN 'fiorentino@artpro.local' THEN 'DR. TAIEL FIORENTINO'
    WHEN 'hermosa@artpro.local' THEN 'DR. HERMOSA CECILIO OSCAR'
    WHEN 'abagianos@artpro.local' THEN 'DR. EMILIO ABAGIANOS'
    WHEN 'baez@artpro.local' THEN 'DRA. M. EUGENIA BAEZ'
    WHEN 'oliva@artpro.local' THEN 'DR. MARTÍN OLIVA'
    WHEN 'lagunas@artpro.local' THEN 'DRA. JENNIFER A. LAGUNAS ROLDÁN'
    WHEN 'mora@artpro.local' THEN 'DR. MORA'
    WHEN 'correa@artpro.local' THEN 'DR. FRANCISCO H. CORREA'
    WHEN 'sosa@artpro.local' THEN 'DRA. SOSA F. AGUSTINA'
    ELSE UPPER(SPLIT_PART(u.email, '@', 1))
  END,
  CASE u.email
    WHEN 'rodrigo@artpro.local' THEN 'superadmin'
    WHEN 'soledad@artpro.local' THEN 'admin'
    WHEN 'mauricio@artpro.local' THEN 'admin'
    WHEN 'art@artpro.local' THEN 'stats'
    ELSE 'medico'
  END,
  (
    SELECT m.id FROM public.medicos m
    WHERE (u.email = 'gatti@artpro.local' AND m.matricula ILIKE '%10165%')
       OR (u.email = 'hernandez@artpro.local' AND m.matricula ILIKE '%7860%')
       OR (u.email = 'chavarri@artpro.local' AND m.matricula ILIKE '%12087%')
       OR (u.email = 'fiorentino@artpro.local' AND m.matricula ILIKE '%14.386%')
       OR (u.email = 'hermosa@artpro.local' AND m.matricula ILIKE '%9978%')
       OR (u.email = 'abagianos@artpro.local' AND m.matricula ILIKE '%2850%')
       OR (u.email = 'baez@artpro.local' AND m.matricula ILIKE '%9437%')
       OR (u.email = 'oliva@artpro.local' AND m.matricula ILIKE '%6543%')
       OR (u.email = 'lagunas@artpro.local' AND m.matricula ILIKE '%10.981%')
       OR (u.email = 'mora@artpro.local' AND m.matricula ILIKE '%8420%')
       OR (u.email = 'correa@artpro.local' AND m.matricula ILIKE '%7107%')
       OR (u.email = 'sosa@artpro.local' AND m.matricula ILIKE '%15685%')
    LIMIT 1
  )
FROM auth.users u
ON CONFLICT (id) DO UPDATE
SET nombre = EXCLUDED.nombre,
    rol = EXCLUDED.rol,
    medico_id = EXCLUDED.medico_id;
