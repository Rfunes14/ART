# ART PRO v2 — Policlínica San Rafael A.M.E.G. (Apple / iOS Minimalist Edition)

## Novedades de la Versión 2
- **Interfaz minimalista estilo Apple / iOS** con modo claro translúcido (`#F5F5F7`) y botón para alternar a **iOS Dark Mode**.
- **Dashboard con gráficas interactivas**:
  - Gráfica Donut + barras de **ARTs más atendidas**.
  - Gráfica y detalle de **Cirugías realizadas filtrables por médico**.
- **Alta Médica / Fin de Tratamiento SRT Real** (`DocumentAltaReal`): réplica exacta con doble columna, checkboxes Res. SRT 886/17 y 3/21, textos legales y sello AMEG.
- **PMI Real** (`DocumentPMIReal`): réplica exacta del Parte Médico de Ingreso SRT con empleador, lugar del accidente, prestador AMEG, horarios y sello.
- **Protocolos Quirúrgicos con Memoria/Aprendizaje**: al elegir el paciente copia automáticamente su cirugía, busca el protocolo en memoria (`plantillas_protocolos` en Supabase), permite guardar protocolos nuevos para que el sistema aprenda, y tiene botón de búsqueda técnica online.
- **Nomenclador Único Nacional OYT 6ta Edición 2022 completo**: los **668 códigos** extraídos del PDF oficial AAOT con filtro por región y botón para subirlos a Supabase.
- **Vademécum Argentino (ANMAT)**: 100 medicamentos, marcas comerciales argentinas, insumos y estudios frecuentes con filtro por categoría y envío directo por WhatsApp.

## Cómo actualizar tu repo en GitHub
1. Ejecutá `supabase/schema_v2.sql` en Supabase → SQL Editor → Run (para crear las tablas `plantillas_protocolos` y `vademecum`).
2. Reemplazá los archivos en tu repo de GitHub (conservando tu clave `eyJ...` en `src/lib/supabase.js` o en las variables de Vercel).
3. Vercel desplegará la v2 automáticamente.
