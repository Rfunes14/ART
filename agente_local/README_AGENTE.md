# Agente Local de Control de Evoluciones (Conexia + Thunderbird) — ART PRO

Este agente corre en tu PC de la Policlínica (Windows) usando tus sesiones activas de **Conexia** (Provincia ART, Prevención ART, La Segunda ART) y los correos locales de **Mozilla Thunderbird** (Asociart, Andina ART y Compañías de Seguros) para verificar automáticamente si los especialistas (ej. Oftalmología: Dr. Martín Oliva / Dra. Jennifer Lagunas Roldán) ya cargaron la evolución y actualizar `controles_especialistas` en Supabase.

## Requisitos en tu PC
1. Python 3.10+ instalado.
2. Instalar dependencias del agente:
   ```bash
   pip install playwright supabase python-dotenv
   playwright install chromium
   ```
3. Configurar variables de entorno (o archivo `.env` en esta carpeta):
   - `SUPABASE_URL=https://tqrfuktulzatqqridfur.supabase.co`
   - `SUPABASE_SERVICE_ROLE_KEY=...` (o usuario autenticado)
   - `THUNDERBIRD_PROFILE_DIR=...` (opcional; si se omite, detecta automáticamente `%APPDATA%\Thunderbird\Profiles`)

## Cómo funciona
1. **Conexia (Provincia ART, Prevención ART, La Segunda ART):** abre Chromium con perfil persistente (`./perfil_conexia`) donde iniciás sesión una vez en cada portal de Conexia, entra a *Consultas -> Siniestros del trabajador*, busca por **DNI**, revisa las atenciones y detecta evoluciones firmadas por el especialista (ej. `OLIVA` o `LAGUNAS`).
2. **Thunderbird (Asociart, Andina ART y Seguros):** lee las carpetas locales `mbox` / `Mail` / `ImapMail` de Thunderbird en modo solo lectura buscando el DNI, N° de Siniestro o apellido del paciente junto con informes o evoluciones médicas recibidas por correo.
3. **Actualización automática en ART PRO:** marca el control como `EVOLUCION CARGADA` y deja en `observaciones` la fecha, canal (`Conexia` o `Thunderbird`) y profesional detectado.
