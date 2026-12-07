# Changelog — ART PRO

## [4.0.0] - 2026-12-07
### Seguridad
- Migración completa a Supabase Auth (`signInWithPassword`) eliminando PINs hardcodeados del frontend.
- Activación de Row Level Security (RLS) en todas las tablas y revocación de permisos al rol `anon`.
- Creación de tabla `public.perfiles` con roles `superadmin`, `admin`, `medico` y `stats`.
- Creación de tabla `public.audit_log` con triggers automáticos y borrado lógico (`deleted_at`) en `ingresos` y `cirugias`.

## [3.6.0] - 2026-12-07
- Alta de usuarios Rodrigo, Soledad, Mauricio y perfil ART de solo estadísticas.
- Tipografía +1pt y firma ampliada en recetario RP 11x17 cm.
- Validación de DNI único con memoria de paciente y memoria automática Empresa/CUIT.
- Catálogo oficial con los 10 logos y colores de ART y Compañías de Seguros.
