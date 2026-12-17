# ART PRO v4.31 — Policlínica San Rafael A.M.E.G.

Sistema integral de gestión clínica y administrativa para Aseguradoras de Riesgos del Trabajo (ART), cirugías, laboratorio bioquímico NBU, recetas electrónicas, comunicación interna y agenda diaria.

## Novedades y Módulos Completados (v4.31)

### 1. Seguridad, Roles y Auditoría con Ventana Emergente de Pendientes
- **Autenticación con Supabase Auth (`signInWithPassword`)** y control de acceso por rol (`superadmin`, `admin`, `medico`, `medico_secre`, `stats`).
- **Row Level Security (RLS)** habilitado en todas las tablas y revocación del acceso público `anon`.
- **Auditoría inmutable (`audit_log`) y borrado lógico (`deleted_at`)** en `ingresos` y `cirugias`.
- **Ventana emergente de auditoría / pendientes para Soledad y Mauricio:** detecta automáticamente los ingresos activos con datos faltantes y abre el modal de auditoría con acceso directo (`Completar ahora`) para cerrar los pendientes sin dejar expedientes a medio terminar.

### 2. Sección Trabajo Diario Operativa (Agenda 30 Días)
- Vista **`Trabajo Diario`** conectada a `TrabajoDiarioModule.jsx` y `schema_v9_trabajo_diario.sql`, con guardas defensivas para evitar pantallas en blanco.
- Carga rápida por médico, filtro por día o últimos 30 días, estado `PENDIENTE` / `EVOLUCIONADO`, responsable de evolución (`Soledad`, `Mauricio`, `Rodrigo`), lugar de rehabilitación/FKT y acceso directo a `RP`.

### 3. Ingresos, Escáner PMI y Memoria Inteligente
- **Escáner OCR por lotes de PDFs PMI** (`PmiScannerModal.jsx`) en memoria, sin `externa` ni `interna`, extrayendo HC manuscrita arriba a la derecha, número de siniestro debajo de la ART y médico del sello inferior.
- **Memoria inteligente** por DNI normalizado a 8 dígitos y memoria de Empresas/CUIT, más catálogo editable de ART/Seguros con logos, edición y borrado.

### 4. Cirugías, Protocolos Quirúrgicos y Sobres
- **Nomenclador OYT 6ta Edición** (`nomencladorOYT.js`) con múltiples códigos por siniestro, estados y ortopedia.
- **Protocolos quirúrgicos** con soporte para **2do Ayudante**, anatomía patológica y edición directa de hallazgos intraoperatorios.
- **Sobre de trazabilidad quirúrgica** (`SobreCirugiaModal.jsx`) y documentos imprimibles (`PrintDocuments.jsx`: SRT Alta Médica, ECG, protocolos).

### 5. RP + Vademécum y Consultorio Privado (Dr. Gatti)
- **Recetario RP (`RpModule.jsx`)** en formato `11 × 17 cm` con Vademécum Argentino separado por droga y marca comercial.
- **Consultorio privado (`GattiPrivatePatientsModule.jsx` + `schema_v5_gatti_privado.sql`)** aislado por `medico_id` con conmutación automática según el prestador.

### 6. Laboratorio NBU 2012, Chat Interno y Agente Local
- **Laboratorio NBU (`LaboratorioNBU.jsx` + `nbu2012Catalog.js`)** con aranceles por ART, control de pedidos y exportación a Excel (`exportExcel.js`).
- **Chat interno estilo Slack (`SlackChatModule.jsx`)** y alerta flotante (`FloatingChatAlert.jsx`) con Supabase Realtime (`schema_v7_chat_interno.sql`, `schema_v8_realtime.sql`).
- **Agente local (`agente_local/agente_conexia_thunderbird.py`)** para verificación en Conexia y Thunderbird.

## Despliegue en GitHub y Vercel
1. Ejecutar los scripts SQL correspondientes en Supabase (`schema_v4_seguridad.sql` hasta `schema_v9_trabajo_diario.sql` y parches `fix_*`).
2. Configurar en Vercel → Settings → Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Compilar y desplegar:
   ```bash
   npm install
   npm run build
   ```
   (`vercel.json` mantiene el rewrite SPA hacia `/index.html`).
