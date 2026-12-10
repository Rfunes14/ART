export function formatFechaAR(isoDate) {
  if (!isoDate) return '';
  const str = String(isoDate).trim();
  const m = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  return str;
}

export function fechaLargaHoy(isoDate) {
  const base = isoDate ? new Date(`${String(isoDate).slice(0, 10)}T12:00:00`) : new Date();
  if (isNaN(base.getTime())) return '';
  return base.toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatDniPuntos(dni) {
  const digits = String(dni || '').replace(/\D/g, '');
  if (!digits) return '';
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function calcularEdad(fechaNac) {
  if (!fechaNac) return '';
  const nac = new Date(`${String(fechaNac).slice(0, 10)}T00:00:00`);
  if (isNaN(nac.getTime())) return '';
  const hoy = new Date();
  let edad = hoy.getFullYear() - nac.getFullYear();
  const m = hoy.getMonth() - nac.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--;
  return edad >= 0 ? edad : '';
}

export function limpiarTelefonoWhatsApp(tel) {
  let digits = String(tel || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) digits = digits.slice(1);
  if (!digits.startsWith('54')) digits = `549${digits}`;
  return digits;
}
