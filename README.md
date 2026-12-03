# ART PRO — Policlínica San Rafael A.M.E.G.

Sistema integral de gestión y coordinación de atención ART para Policlínica Privada de San Rafael (A.M.E.G.).

## Módulos incluidos
1. **Dashboard**: Resumen en vivo de ingresos, cirugías, ECG, especialistas y desglose por ART.
2. **Base de Ingresos**: Todos los campos operativos (sin columna SOBRE), con búsqueda instantánea por Siniestro, DNI o Apellido.
3. **Seguimiento de Cirugías**: Conectado al Nomenclador OYT 6ta Edición (con importador CSV). Al autorizar una cirugía habilita el botón directo **Generar ECG**.
4. **Informe de ECG**: Toma los datos de la cirugía autorizada, calcula edad automáticamente y al emitirlo carga el turno automáticamente en **Control Especialistas → Cardiología (Dr. Mora)**.
5. **Control con Especialistas**: Seguimiento unificado para Cardiología, Infectología, Clínica Médica, Traumatología, Neurocirugía y Oftalmología.
6. **RP + Vademécum + WhatsApp**: Generación de pedidos médicos/recetas con vademécum precargado, firma digital, impresión A4/PDF y envío directo por WhatsApp al paciente.
7. **Protocolo Quirúrgico (PQ)**: Con plantillas rápidas editables y firma digital del cirujano.
8. **Alta Médica SRT (PME)** y **PMI**: Constancias oficiales autocompletadas por N° de Siniestro con datos fijos de A.M.E.G.
9. **Logo y Firmas Digitales**: Gestor para subir el logo de la clínica y la firma digital de cada profesional (con transparencia automática en impresión).

## Cómo subir a GitHub y publicar en Vercel

1. Descomprimí el ZIP y abrí una terminal dentro de la carpeta `art-pro-san-rafael`.
2. Instalá dependencias y probalo local:
   ```bash
   npm install
   npm run dev
   ```
3. Subilo a tu repositorio de GitHub:
   ```bash
   git init
   git add .
   git commit -m "Inicio ART PRO Policlinica San Rafael"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/art-pro-san-rafael.git
   git push -u origin main
   ```
4. En **Vercel**, hacé clic en **Add New Project**, importá el repo de GitHub y dale **Deploy** (Vite se detecta automáticamente).
5. (Opcional) Para activar la base de datos compartida en tiempo real, pegá `supabase/schema.sql` en el SQL Editor de tu proyecto Supabase y cargá `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en las Environment Variables de Vercel.
