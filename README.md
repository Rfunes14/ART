# ART PRO v4.0 — Policlínica San Rafael A.M.E.G.

## Novedades de la Versión 4.0 (Seguridad y Trazabilidad)
- **Autenticación real con Supabase Auth (`signInWithPassword`)**: se eliminan los PINs en el código fuente y las sesiones editables en el navegador.
- **Row Level Security (RLS) activo en todas las tablas** y revocación total de acceso al rol público `anon`:
  - `superadmin` (Rodrigo) y `admin` (Soledad, Mauricio): gestión integral.
  - `medico`: acceso exclusivo a sus cirugías, RP (formato recetario exacto 11 × 17 cm) y Protocolos Quirúrgicos.
  - `stats` (ART): acceso de solo lectura (`SELECT`) al Dashboard estadístico.
- **Auditoría inmutable (`audit_log`) y borrado lógico (`deleted_at`)** en `ingresos` y `cirugias`.
- **Memoria inteligente en Ingresos**: autocompletado por DNI y memoria de Empresas/CUIT, más catálogo oficial de 10 ART/Seguros con logos y colores.

## Despliegue
1. Ejecutar `supabase/schema_v4_seguridad.sql` en Supabase → SQL Editor.
2. Crear los usuarios en Supabase → Authentication → Users (`rodrigo@artpro.local`, `soledad@artpro.local`, `mauricio@artpro.local`, `art@artpro.local` y médicos) y ejecutar `supabase/asignar_perfiles_v4.sql`.
3. Configurar `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en Vercel y desplegar.
