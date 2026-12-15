export function calcularEdad(fechaNac) {
  if (!fechaNac) return '';
  const hoy = new Date();
  const nac = new Date(fechaNac + 'T00:00:00');
  if (isNaN(nac.getTime())) return '';
  let edad = hoy.getFullYear() - nac.getFullYear();
  const m = hoy.getMonth() - nac.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--;
  return edad >= 0 ? edad : '';
}

export function formatFechaAR(isoDate) {
  if (!isoDate) return '';
  const parts = String(isoDate).split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function fechaLargaHoy(isoDate) {
  const d = isoDate ? new Date(isoDate + 'T12:00:00') : new Date();
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('es-AR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatDniPuntos(dni) {
  if (!dni) return '';
  const clean = String(dni).replace(/\D/g, '');
  if (clean.length < 7) return dni;
  return clean.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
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
      region: cols[4] || '',
    });
  }
  return items.filter((it) => it.codigo && it.descripcion);
}

// Motor de coincidencia de memoria de protocolos quirúrgicos
export function buscarProtocoloEnMemoria(plantillas, codigoOyt, tipoCirugia) {
  if (!plantillas || plantillas.length === 0) return null;
  if (codigoOyt) {
    const exacto = plantillas.find(
      (p) => (p.codigoOyt || '').replace(/\./g, '').toUpperCase() === codigoOyt.replace(/\./g, '').toUpperCase()
    );
    if (exacto) return { plantilla: exacto, matchType: 'exacto' };
  }
  if (!tipoCirugia) return null;
  const tokens = tipoCirugia
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4);

  let best = null;
  let bestScore = 0;
  for (const p of plantillas) {
    const haystack = `${p.titulo} ${p.diagPre} ${p.diagPost} ${p.procedimiento}`
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    let score = 0;
    for (const t of tokens) {
      if (haystack.includes(t)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return bestScore >= 2 ? { plantilla: best, matchType: 'similar' } : null;
}


export function getDefaultPinFromMatricula(matricula) {
  const digits = String(matricula || '').replace(/\D/g, '');
  if (digits.length >= 4) return digits.slice(0, 5);
  return '1234';
}

export function compressImageToDataUrl(file, maxWidth = 600, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = (ev) => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        // Use PNG for logos/signatures with crisp lines, or JPEG if still big
        let out = canvas.toDataURL('image/png');
        if (out.length > 220000) {
          out = canvas.toDataURL('image/jpeg', quality);
        }
        resolve(out);
      };
      img.src = String(ev.target?.result || '');
    };
    reader.readAsDataURL(file);
  });
}
