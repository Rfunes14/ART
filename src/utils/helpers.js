export function calcularEdad(fechaNac) {
  if (!fechaNac) return '';
  const hoy = new Date();
  const nac = new Date(fechaNac + 'T00:00:00');
  if (isNaN(nac.getTime())) return '';
  let edad = hoy.getFullYear() - nac.getFullYear();
  const m = hoy.getMonth() - nac.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) {
    edad--;
  }
  return edad >= 0 ? edad : '';
}

export function formatFechaAR(isoDate) {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function fechaLargaHoy() {
  return new Date().toLocaleDateString('es-AR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function limpiarTelefonoWhatsApp(tel) {
  if (!tel) return '';
  const digits = String(tel).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('549')) return digits;
  if (digits.startsWith('54')) return '549' + digits.slice(2);
  if (digits.startsWith('0')) return '549' + digits.slice(1);
  return '549' + digits;
}

export function parseCSVNomenclador(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const items = [];
  for (let i = 0; i < lines.length; i++) {
    const sep = lines[i].includes(';') ? ';' : ',';
    const cols = lines[i].split(sep).map((c) => c.replace(/^"|"$/g, '').trim());
    if (cols.length < 2) continue;
    if (i === 0 && cols[0].toLowerCase().includes('cod')) continue;
    items.push({
      codigo: cols[0] || '',
      codigoSist: cols[1] || '',
      descripcion: cols[2] || cols[1] || '',
      complejidad: cols[3] || '',
    });
  }
  return items.filter((it) => it.codigo && it.descripcion);
}
