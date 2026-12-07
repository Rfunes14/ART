import React, { useState, useMemo, useEffect } from 'react';
import { Filter, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { formatFechaAR } from '../utils/helpers';
import { getArtBrand, DEFAULT_ART_CATALOG } from '../data/artLogos';

const APPLE_COLORS = [
  '#0071E3', // Apple Blue
  '#34C759', // iOS Green
  '#FF9500', // iOS Orange
  '#AF52DE', // iOS Purple
  '#FF2D55', // iOS Pink
  '#5AC8FA', // iOS Teal
  '#FFCC00', // iOS Yellow
  '#5856D6', // iOS Indigo
];

export function ArtDistributionChart({ porArt, totalIngresos, artCatalog = DEFAULT_ART_CATALOG, darkMode }) {
  const [hovered, setHovered] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, [porArt.length, totalIngresos]);

  const slices = useMemo(() => {
    if (!totalIngresos || porArt.length === 0) return [];
    let cumulative = 0;
    const radius = 64;
    const circumference = 2 * Math.PI * radius;
    return porArt.map(([art, count], idx) => {
      const pct = count / totalIngresos;
      const dash = pct * circumference;
      const offset = -cumulative * circumference;
      cumulative += pct;
      const brand = getArtBrand(art, artCatalog);
      return {
        art,
        count,
        pct: Math.round(pct * 100),
        color: brand.color || APPLE_COLORS[idx % APPLE_COLORS.length],
        logoUrl: brand.logoUrl || '',
        darkBg: brand.darkBg || false,
        dash,
        circumference,
        offset,
      };
    });
  }, [porArt, totalIngresos]);

  const activeSlice = hovered !== null ? slices[hovered] : null;

  return (
    <div className={`card-interactive rounded-2xl p-6 border transition-all ${
      darkMode ? 'bg-[#1C1C1E] border-white/10' : 'bg-white border-black/[0.06] shadow-sm'
    }`}>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className={`text-base font-semibold tracking-tight ${darkMode ? 'text-white' : 'text-[#1D1D1F]'}`}>
            ARTs más atendidas
          </h2>
          <p className={`text-xs mt-0.5 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
            Pasá el mouse para explorar cada aseguradora
          </p>
        </div>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full transition-transform ${
          darkMode ? 'bg-white/10 text-zinc-200' : 'bg-[#F5F5F7] text-[#1D1D1F]'
        }`}>
          {totalIngresos} total
        </span>
      </div>

      {slices.length === 0 ? (
        <div className={`text-xs py-10 text-center ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
          Cargá ingresos para visualizar la gráfica de ARTs.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* SVG Donut Chart Dinámico */}
          <div className="md:col-span-5 flex items-center justify-center">
            <div className="relative w-44 h-44 group">
              <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90 drop-shadow-sm">
                <circle
                  cx="80"
                  cy="80"
                  r="64"
                  fill="none"
                  stroke={darkMode ? '#2C2C2E' : '#F2F2F7'}
                  strokeWidth="18"
                />
                {slices.map((s, idx) => (
                  <circle
                    key={s.art}
                    cx="80"
                    cy="80"
                    r="64"
                    fill="none"
                    stroke={s.color}
                    strokeWidth={hovered === idx ? '23' : '18'}
                    strokeDasharray={`${mounted ? Math.max(0, s.dash - 2) : 0} ${s.circumference}`}
                    strokeDashoffset={mounted ? s.offset : 0}
                    strokeLinecap="round"
                    style={{
                      transition: 'stroke-dasharray 0.85s cubic-bezier(0.22, 1, 0.36, 1), stroke-dashoffset 0.85s cubic-bezier(0.22, 1, 0.36, 1), stroke-width 0.22s ease, opacity 0.22s ease',
                      opacity: hovered !== null && hovered !== idx ? 0.35 : 1,
                    }}
                    className="cursor-pointer"
                    onMouseEnter={() => setHovered(idx)}
                    onMouseLeave={() => setHovered(null)}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3 pointer-events-none transition-all duration-200">
                <div
                  className={`text-2xl font-bold tracking-tight transition-transform duration-200 ${
                    activeSlice ? 'scale-110' : ''
                  } ${darkMode ? 'text-white' : 'text-[#1D1D1F]'}`}
                  style={activeSlice ? { color: activeSlice.color } : undefined}
                >
                  {activeSlice ? `${activeSlice.pct}%` : totalIngresos}
                </div>
                <div className={`text-[10px] font-medium truncate max-w-[104px] ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  {activeSlice ? activeSlice.art : 'Pacientes'}
                </div>
              </div>
            </div>
          </div>

          {/* Ranked Bars Animadas */}
          <div className="md:col-span-7 space-y-3">
            {slices.slice(0, 6).map((s, idx) => (
              <div
                key={s.art}
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
                className={`cursor-pointer rounded-xl p-1.5 -mx-1.5 transition-all duration-200 ${
                  hovered === idx
                    ? darkMode ? 'bg-white/[0.06] translate-x-1' : 'bg-[#F5F5F7] translate-x-1'
                    : ''
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 transition-transform duration-200 ${hovered === idx ? 'scale-125' : ''}`}
                      style={{ backgroundColor: s.color }}
                    />
                    {s.logoUrl && (
                      <span
                        className="inline-flex items-center justify-center px-1 py-0.5 rounded shrink-0"
                        style={{ backgroundColor: s.darkBg ? '#0F2933' : '#FFFFFF' }}
                      >
                        <img src={s.logoUrl} alt={s.art} className="h-3.5 w-auto object-contain" />
                      </span>
                    )}
                    <span className={`font-medium truncate ${darkMode ? 'text-zinc-200' : 'text-[#1D1D1F]'}`}>
                      {s.art}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`font-semibold ${darkMode ? 'text-white' : 'text-[#1D1D1F]'}`}>{s.count}</span>
                    <span className={`text-[11px] w-9 text-right ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                      {s.pct}%
                    </span>
                  </div>
                </div>
                <div className={`h-2 rounded-full overflow-hidden ${darkMode ? 'bg-white/10' : 'bg-[#F2F2F7]'}`}>
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: mounted ? `${Math.max(4, s.pct)}%` : '0%',
                      backgroundColor: s.color,
                      transition: `width 0.8s cubic-bezier(0.22, 1, 0.36, 1) ${idx * 70}ms`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function SurgeriesByDoctorChart({ cirugias, findIngreso, darkMode }) {
  const [selectedDoc, setSelectedDoc] = useState('TODOS');
  const [onlyRealizadas, setOnlyRealizadas] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 80);
    return () => clearTimeout(t);
  }, [cirugias.length, selectedDoc, onlyRealizadas]);

  const doctors = useMemo(() => {
    const set = new Set();
    cirugias.forEach((c) => {
      if (c.profesional) set.add(c.profesional);
    });
    return ['TODOS', ...Array.from(set).sort()];
  }, [cirugias]);

  const byDoctorStats = useMemo(() => {
    const map = {};
    cirugias.forEach((c) => {
      const doc = c.profesional || 'SIN ASIGNAR';
      if (!map[doc]) map[doc] = { doc, realizadas: 0, programadas: 0, pendientes: 0, total: 0 };
      map[doc].total += 1;
      if (c.cxEstado === 'REALIZADA') map[doc].realizadas += 1;
      else if (c.estado === 'AUTORIZADA') map[doc].programadas += 1;
      else map[doc].pendientes += 1;
    });
    return Object.values(map).sort((a, b) => b.realizadas - a.realizadas || b.total - a.total);
  }, [cirugias]);

  const maxTotal = Math.max(1, ...byDoctorStats.map((d) => d.total));

  const filteredList = useMemo(() => {
    return cirugias.filter((c) => {
      const matchDoc = selectedDoc === 'TODOS' || c.profesional === selectedDoc;
      const matchReal = !onlyRealizadas || c.cxEstado === 'REALIZADA';
      return matchDoc && matchReal;
    });
  }, [cirugias, selectedDoc, onlyRealizadas]);

  return (
    <div className={`card-interactive rounded-2xl p-6 border transition-all ${
      darkMode ? 'bg-[#1C1C1E] border-white/10' : 'bg-white border-black/[0.06] shadow-sm'
    }`}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className={`text-base font-semibold tracking-tight ${darkMode ? 'text-white' : 'text-[#1D1D1F]'}`}>
            Cirugías por Médico
          </h2>
          <p className={`text-xs mt-0.5 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
            Tocá un médico para filtrar sus cirugías en vivo
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <Filter className={`w-3.5 h-3.5 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`} />
            <select
              value={selectedDoc}
              onChange={(e) => setSelectedDoc(e.target.value)}
              className={`text-xs font-medium rounded-lg px-2.5 py-1.5 border outline-none transition ${
                darkMode
                  ? 'bg-[#2C2C2E] border-white/10 text-white'
                  : 'bg-[#F5F5F7] border-black/10 text-[#1D1D1F]'
              }`}
            >
              {doctors.map((d) => (
                <option key={d} value={d}>{d === 'TODOS' ? 'Todos los médicos' : d}</option>
              ))}
            </select>
          </div>
          <button
            onClick={() => setOnlyRealizadas((v) => !v)}
            className={`text-xs font-medium px-3 py-1.5 rounded-lg transition active:scale-95 ${
              onlyRealizadas
                ? 'bg-[#34C759] text-white shadow-sm'
                : darkMode
                ? 'bg-[#2C2C2E] text-zinc-300 hover:bg-white/10'
                : 'bg-[#F5F5F7] text-zinc-600 hover:bg-black/5'
            }`}
          >
            Solo realizadas
          </button>
        </div>
      </div>

      {/* Stacked Bar Chart per Doctor */}
      {byDoctorStats.length === 0 ? (
        <div className={`text-xs py-10 text-center ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
          No hay cirugías registradas todavía.
        </div>
      ) : (
        <div className="space-y-3 mb-5">
          {byDoctorStats
            .filter((d) => selectedDoc === 'TODOS' || d.doc === selectedDoc)
            .map((d, idx) => (
              <div
                key={d.doc}
                onClick={() => setSelectedDoc(selectedDoc === d.doc ? 'TODOS' : d.doc)}
                className={`p-2.5 rounded-xl cursor-pointer transition-all duration-200 ${
                  selectedDoc === d.doc
                    ? darkMode ? 'bg-[#0071E3]/20 ring-1 ring-[#0071E3]' : 'bg-[#0071E3]/5 ring-1 ring-[#0071E3]/40'
                    : darkMode ? 'hover:bg-white/5 hover:translate-x-0.5' : 'hover:bg-[#F5F5F7] hover:translate-x-0.5'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className={`font-semibold ${darkMode ? 'text-white' : 'text-[#1D1D1F]'}`}>{d.doc}</span>
                  <div className="flex items-center gap-3 text-[11px]">
                    <span className="text-[#34C759] font-semibold">{d.realizadas} realizadas</span>
                    <span className="text-[#0071E3] font-medium">{d.programadas} aut.</span>
                    <span className="text-[#FF9500] font-medium">{d.pendientes} pend.</span>
                  </div>
                </div>
                <div className={`h-2.5 rounded-full overflow-hidden flex ${darkMode ? 'bg-white/10' : 'bg-[#F2F2F7]'}`}>
                  <div
                    className="bg-[#34C759] h-full"
                    style={{
                      width: mounted ? `${(d.realizadas / maxTotal) * 100}%` : '0%',
                      transition: `width 0.75s cubic-bezier(0.22, 1, 0.36, 1) ${idx * 70}ms`,
                    }}
                  />
                  <div
                    className="bg-[#0071E3] h-full"
                    style={{
                      width: mounted ? `${(d.programadas / maxTotal) * 100}%` : '0%',
                      transition: `width 0.75s cubic-bezier(0.22, 1, 0.36, 1) ${idx * 70 + 100}ms`,
                    }}
                  />
                  <div
                    className="bg-[#FF9500] h-full"
                    style={{
                      width: mounted ? `${(d.pendientes / maxTotal) * 100}%` : '0%',
                      transition: `width 0.75s cubic-bezier(0.22, 1, 0.36, 1) ${idx * 70 + 200}ms`,
                    }}
                  />
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Filtered list */}
      <div className={`border-t pt-3 ${darkMode ? 'border-white/10' : 'border-black/[0.06]'}`}>
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider mb-2 text-zinc-400">
          <span>Detalle ({filteredList.length} cirugías)</span>
          <span>Estado</span>
        </div>
        <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
          {filteredList.length === 0 ? (
            <div className="text-xs text-zinc-400 py-3 text-center">Sin resultados para este filtro.</div>
          ) : (
            filteredList.map((cx) => {
              const ing = findIngreso(cx.nroSiniestro);
              const firstLine = String(cx.tipoCirugia || '').split('\n')[0];
              return (
                <div
                  key={cx.id}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs transition-all duration-150 ${
                    darkMode ? 'bg-white/[0.04] hover:bg-white/[0.08]' : 'bg-[#F5F5F7] hover:bg-[#EBEBF0]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className={`font-semibold truncate ${darkMode ? 'text-white' : 'text-[#1D1D1F]'}`}>
                      {ing?.apellidoNombre || cx.nroSiniestro}{' '}
                      <span className="font-normal text-zinc-400">· {cx.profesional}</span>
                    </div>
                    <div className="text-[11px] text-zinc-500 truncate">
                      {cx.codigo ? `[${cx.codigo}] ` : ''}{firstLine} · {formatFechaAR(cx.fechaCx) || 'Sin fecha'}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      cx.cxEstado === 'REALIZADA'
                        ? 'bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]'
                        : cx.estado === 'AUTORIZADA'
                        ? 'bg-[#0071E3]/15 text-[#0071E3]'
                        : cx.estado === 'RECHAZADA'
                        ? 'bg-[#FF3B30]/15 text-[#FF3B30]'
                        : 'bg-[#FF9500]/15 text-[#C93400] dark:text-[#FF9F0A]'
                    }`}
                  >
                    {cx.cxEstado === 'REALIZADA' ? (
                      <><CheckCircle2 className="w-3 h-3" /> Realizada</>
                    ) : cx.estado === 'RECHAZADA' ? (
                      <><XCircle className="w-3 h-3" /> Rechazada</>
                    ) : (
                      <><Clock className="w-3 h-3" /> {cx.estado}</>
                    )}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
