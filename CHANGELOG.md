## v4.18.0 (2026-12-10)
- **Base Privada de Pacientes / Obras Sociales del Dr. Gatti (`pacientes_gatti` + RLS):** Aislada por `medico_id` para que solo el Dr. Gatti y su secretaria accedan a sus pacientes de consultorio y obras sociales.
- **Conmutación automática por Prestador:** Al tener seleccionado *Policlínica San Rafael · A.M.E.G.* usa la base ART; al cambiar a otro prestador/consultorio habilita la gestión de pacientes con Obra Social y los usa en RP.
- **Perfil Secretaría (`medico_secre`):** Acceso a pacientes/obras sociales del consultorio, cirugías de Gatti y recetas RP (`secre.gatti@artpro.local`).

# Changelog — ART PRO

## [4.13.0] - Rediseño visual y transiciones
### Interfaz
- Nueva paleta (azul índigo con acento violeta) y tipografía Plus Jakarta Sans; modo claro y oscuro actualizados.
- Menú lateral flotante de vidrio con indicador deslizante entre secciones y etiquetas en minúsculas.
- Pantalla de login rediseñada (panel de marca + formulario, mostrar/ocultar contraseña, estado de carga).
- Fondo ambiente suave, tarjetas y botones con respuesta táctil, foco visible para teclado.
### Movimiento
- Transición al cambiar de pestaña (aparición escalonada de bloques), modales con entrada elástica y desenfoque de fondo, toasts con animación.
- Contadores animados en los KPIs del Dashboard.
- Se respeta "reducir movimiento" del sistema operativo.
### Sin cambios
- Impresión (recetario RP 11x17, sobres, SRT, ECG, protocolos) y lógica de datos/seguridad intactas.
- Se definieron las clases `animate-tab-enter`, `animate-modal-enter`, `animate-expand`, `card-interactive` y `nav-item-modern`, que el código ya usaba pero no estaban en `index.css`.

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
