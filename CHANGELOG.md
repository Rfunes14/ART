## v4.17.0 (2026-12-10)
- **Sobre de Trazabilidad Quirúrgica:** Reducción de escala/dimensiones de impresión (`scale(0.95)`, `280mm x 194mm`) y margen superior en `0mm` para evitar cortes en el borde al imprimir.
- **URLs oficiales de Conexia actualizadas:**
  - Provincia ART: `https://provart.conexia.com.ar:8443/ProvinciaWeb/app/Main.py`
  - Prevención ART: `https://prevencionart.conexia.com.ar/PrevencionART/app/Main.py`
  - La Segunda ART: `https://lasegunda.conexia.com.ar/La_Segunda_Web/init.do`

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
