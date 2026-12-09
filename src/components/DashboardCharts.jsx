import React, { useState, useMemo, useEffect } from 'react';
import { Filter, CheckCircle2, Clock, XCircle, Stethoscope, Users, Scissors, AlertTriangle, CalendarX2, ArrowUpRight } from 'lucide-react';
import { formatFechaAR } from '../utils/helpers';
import { getArtBrand, DEFAULT_ART_CATALOG } from '../data/artLogos';

const APPLE_COLORS = [
  '#3D5AFE',
  '#34C759',
  '#FF9500',
  '#AF52DE',
  '#FF2D55',
  '#9B7BFF',
  '#FFCC00',
  '#5856D6',
];

const SPEC_COLORS = {
  CARDIOLOGIA: '#FF2D55',
  INFECTOLOGIA: '#AF52DE',
  'CLINICA MEDICA': '#3D5AFE',
  TRAUMATOLOGIA: '#34C759',
  NEUROCIRUGIA: '#5856D6',
  OFTALMOLOGIA: '#9B7BFF',
  'CIRUGIA GENERAL': '#FF9500',
};

export function ArtDistributionChart({ ingresos, artCatalog = DEFAULT_ART_CATALOG, darkMode }) {
  const [mode, setMode] = useState('ACTIVOS'); // 'ACTIVOS' | 'TOTAL'
  const [hovered, setHovered] = useState(null);
  const [mounted, setMounted] = useState(false);

  const filteredList = useMemo(() => {
    if (mode === 'ACTIVOS') {
      return ingresos.filter((i) => i.estado !== 'ALTA');
    }
    return ingresos;
  }, [ingresos, mode]);

  const porArt = useMemo(() => {
    const map = {};
    filteredList.forEach((i) => {
      const k = i.art || 'SIN ART';
      map[k] = (map[k] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [filteredList]);

  const totalCount = filteredList.length;

  useEffect(() => {
    setMounted(false);
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, [porArt.length, totalCount, mode]);

  const slices = useMemo(() => {
    if (!totalCount || porArt.length === 0) return [];
    let cumulative = 0;
    const radius = 64;
    const circumference = 2 * Math.PI * radius;
    return porArt.map(([art, count], idx) => {
      const pct = count / totalCount;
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
  }, [porArt, totalCount, artCatalog]);

  const activeSlice = hovered !== null ? slices[hovered] : null;

  return (
    <div className={`card-interactive rounded-2xl p-6 border transition-all ${
      darkMode ? 'bg-[#121826] border-white/10' : 'bg-white border-black/[0.06] shadow-sm'
    }`}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
        <div>
          <h2 className={`text-base font-bold tracking-tight flex items-center gap-2 ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
            <Users className="w-4 h-4 text-[#3D5AFE]" />
            {mode === 'ACTIVOS' ? 'Pacientes Activos por ART' : 'Ingresos Totales por ART'}
          </h2>
          <p className={`text-xs mt-0.5 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
            {mode === 'ACTIVOS' ? 'Excluye pacientes dados de alta' : 'Histórico completo de ingresos'}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <div className={`inline-flex p-0.5 rounded-xl border ${darkMode ? 'bg-black/40 border-white/10' : 'bg-[#F1F4FA] border-black/[0.06]'}`}>
            <button
              type="button"
              onClick={() => setMode('ACTIVOS')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                mode === 'ACTIVOS'
                  ? 'bg-[#3D5AFE] text-white shadow-sm'
                  : darkMode ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-black'
              }`}
            >
              Activos
            </button>
            <button
              type="button"
              onClick={() => setMode('TOTAL')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                mode === 'TOTAL'
                  ? 'bg-[#3D5AFE] text-white shadow-sm'
                  : darkMode ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-black'
              }`}
            >
              Todos
            </button>
          </div>
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
            darkMode ? 'bg-white/10 text-zinc-200' : 'bg-[#F1F4FA] text-[#0E1424]'
          }`}>
            {totalCount}
          </span>
        </div>
      </div>

      {slices.length === 0 ? (
        <div className={`text-xs py-12 text-center ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
          Sin pacientes en esta vista.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-5 flex items-center justify-center">
            <div className="relative w-44 h-44">
              <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90 drop-shadow-sm">
                <circle
                  cx="80"
                  cy="80"
                  r="64"
                  fill="none"
                  stroke={darkMode ? '#1A2234' : '#EEF1F8'}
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
                      transition: 'stroke-dasharray 0.85s cubic-bezier(0.16, 1, 0.3, 1), stroke-dashoffset 0.85s cubic-bezier(0.16, 1, 0.3, 1), stroke-width 0.22s ease, opacity 0.22s ease',
                      opacity: hovered !== null && hovered !== idx ? 0.35 : 1,
                    }}
                    className="cursor-pointer"
                    onMouseEnter={() => setHovered(idx)}
                    onMouseLeave={() => setHovered(null)}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3 pointer-events-none">
                <div
                  className={`text-2xl font-bold tracking-tight transition-transform duration-200 ${
                    activeSlice ? 'scale-110' : ''
                  } ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}
                  style={activeSlice ? { color: activeSlice.color } : undefined}
                >
                  {activeSlice ? `${activeSlice.pct}%` : totalCount}
                </div>
                <div className={`text-[10px] font-semibold truncate max-w-[104px] ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  {activeSlice ? activeSlice.art : mode === 'ACTIVOS' ? 'Activos' : 'Totales'}
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {slices.map((s, idx) => (
              <div
                key={s.art}
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
                className={`cursor-pointer rounded-xl p-1.5 -mx-1.5 transition-all duration-200 ${
                  hovered === idx
                    ? darkMode ? 'bg-white/[0.06] translate-x-1' : 'bg-[#F1F4FA] translate-x-1'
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
                    <span className={`font-semibold truncate ${darkMode ? 'text-zinc-200' : 'text-[#0E1424]'}`}>
                      {s.art}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`font-bold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>{s.count}</span>
                    <span className={`text-[11px] w-9 text-right ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                      {s.pct}%
                    </span>
                  </div>
                </div>
                <div className={`h-2 rounded-full overflow-hidden ${darkMode ? 'bg-white/10' : 'bg-[#EEF1F8]'}`}>
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: mounted ? `${Math.max(4, s.pct)}%` : '0%',
                      backgroundColor: s.color,
                      transition: `width 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${idx * 60}ms`,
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

export function SurgeriesByArtAndDoctorChart({ cirugias, findIngreso, artCatalog = DEFAULT_ART_CATALOG, darkMode }) {
  const [selectedDoc, setSelectedDoc] = useState('TODOS');
  const [onlyRealizadas, setOnlyRealizadas] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(false);
    const t = setTimeout(() => setMounted(true), 70);
    return () => clearTimeout(t);
  }, [cirugias.length, selectedDoc, onlyRealizadas]);

  const doctors = useMemo(() => {
    const set = new Set();
    cirugias.forEach((c) => {
      if (c.profesional) set.add(c.profesional);
    });
    return ['TODOS', ...Array.from(set).sort()];
  }, [cirugias]);

  const filteredList = useMemo(() => {
    return cirugias.filter((c) => {
      const matchDoc = selectedDoc === 'TODOS' || c.profesional === selectedDoc;
      const matchReal = !onlyRealizadas || c.cxEstado === 'REALIZADA';
      return matchDoc && matchReal;
    });
  }, [cirugias, selectedDoc, onlyRealizadas]);

  const byArtStats = useMemo(() => {
    const map = {};
    filteredList.forEach((c) => {
      const ing = findIngreso(c.nroSiniestro);
      const art = ing?.art || 'SIN ART';
      if (!map[art]) {
        const brand = getArtBrand(art, artCatalog);
        map[art] = {
          art,
          realizadas: 0,
          autorizadas: 0,
          pendientes: 0,
          total: 0,
          color: brand.color || '#3D5AFE',
          logoUrl: brand.logoUrl || '',
          darkBg: brand.darkBg || false,
        };
      }
      map[art].total += 1;
      if (c.cxEstado === 'REALIZADA') map[art].realizadas += 1;
      else if (c.estado === 'AUTORIZADA') map[art].autorizadas += 1;
      else map[art].pendientes += 1;
    });
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [filteredList, findIngreso, artCatalog]);

  const maxArtTotal = Math.max(1, ...byArtStats.map((x) => x.total));

  return (
    <div className={`card-interactive rounded-2xl p-6 border transition-all ${
      darkMode ? 'bg-[#121826] border-white/10' : 'bg-white border-black/[0.06] shadow-sm'
    }`}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className={`text-base font-bold tracking-tight flex items-center gap-2 ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
            <Scissors className="w-4 h-4 text-[#34C759]" />
            Cirugías Totales por ART
          </h2>
          <p className={`text-xs mt-0.5 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
            Filtrá por cirujano o estado · Total: <strong className={darkMode ? 'text-white' : 'text-[#0E1424]'}>{filteredList.length}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <Filter className={`w-3.5 h-3.5 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`} />
            <select
              value={selectedDoc}
              onChange={(e) => setSelectedDoc(e.target.value)}
              className={`text-xs font-semibold rounded-xl px-2.5 py-1.5 border outline-none transition ${
                darkMode
                  ? 'bg-[#1A2234] border-white/10 text-white'
                  : 'bg-[#F1F4FA] border-black/10 text-[#0E1424]'
              }`}
            >
              {doctors.map((d) => (
                <option key={d} value={d}>{d === 'TODOS' ? 'Todos los médicos' : d}</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => setOnlyRealizadas((v) => !v)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-xl transition active:scale-95 ${
              onlyRealizadas
                ? 'bg-[#34C759] text-white shadow-sm'
                : darkMode
                ? 'bg-[#1A2234] text-zinc-300 hover:bg-white/10'
                : 'bg-[#F1F4FA] text-zinc-600 hover:bg-black/5'
            }`}
          >
            Solo realizadas
          </button>
        </div>
      </div>

      {/* Barras apiladas por ART */}
      {byArtStats.length === 0 ? (
        <div className={`text-xs py-10 text-center ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
          No hay cirugías registradas para el filtro seleccionado.
        </div>
      ) : (
        <div className="space-y-3 mb-5 max-h-56 overflow-y-auto pr-1">
          {byArtStats.map((item, idx) => (
            <div
              key={item.art}
              className={`p-2.5 rounded-xl transition-all duration-200 ${
                darkMode ? 'bg-white/[0.03] hover:bg-white/[0.06]' : 'bg-[#F1F4FA]/70 hover:bg-[#F1F4FA]'
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {item.logoUrl ? (
                    <span
                      className="inline-flex items-center justify-center px-1 py-0.5 rounded shrink-0"
                      style={{ backgroundColor: item.darkBg ? '#0F2933' : '#FFFFFF' }}
                    >
                      <img src={item.logoUrl} alt={item.art} className="h-3.5 w-auto object-contain" />
                    </span>
                  ) : (
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  )}
                  <span className={`font-bold truncate ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>{item.art}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[11px] shrink-0">
                  <span className="text-[#34C759] font-semibold">{item.realizadas} real.</span>
                  <span className="text-[#3D5AFE] font-medium">{item.autorizadas} aut.</span>
                  <span className="text-[#FF9500] font-medium">{item.pendientes} pend.</span>
                  <span className={`font-bold px-1.5 py-0.5 rounded-md ${darkMode ? 'bg-white/10 text-white' : 'bg-white text-[#0E1424]'}`}>
                    {item.total}
                  </span>
                </div>
              </div>
              <div className={`h-2.5 rounded-full overflow-hidden flex ${darkMode ? 'bg-white/10' : 'bg-black/[0.06]'}`}>
                <div
                  className="bg-[#34C759] h-full"
                  style={{
                    width: mounted ? `${(item.realizadas / maxArtTotal) * 100}%` : '0%',
                    transition: `width 0.75s cubic-bezier(0.16, 1, 0.3, 1) ${idx * 65}ms`,
                  }}
                />
                <div
                  className="bg-[#3D5AFE] h-full"
                  style={{
                    width: mounted ? `${(item.autorizadas / maxArtTotal) * 100}%` : '0%',
                    transition: `width 0.75s cubic-bezier(0.16, 1, 0.3, 1) ${idx * 65 + 90}ms`,
                  }}
                />
                <div
                  className="bg-[#FF9500] h-full"
                  style={{
                    width: mounted ? `${(item.pendientes / maxArtTotal) * 100}%` : '0%',
                    transition: `width 0.75s cubic-bezier(0.16, 1, 0.3, 1) ${idx * 65 + 180}ms`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Listado filtrable debajo */}
      <div className={`border-t pt-3 ${darkMode ? 'border-white/10' : 'border-black/[0.06]'}`}>
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider mb-2 text-zinc-400">
          <span>Detalle quirúrgico ({filteredList.length})</span>
          <span>Estado</span>
        </div>
        <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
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
                    darkMode ? 'bg-white/[0.04] hover:bg-white/[0.08]' : 'bg-[#F1F4FA] hover:bg-[#EBEBF0]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className={`font-semibold truncate ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                      {ing?.apellidoNombre || cx.nroSiniestro}{' '}
                      <span className="font-normal text-[#3D5AFE]">· {ing?.art || '—'}</span>{' '}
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
                        ? 'bg-[#3D5AFE]/15 text-[#3D5AFE]'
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

export function SpecialistsVisualChart({ especialistas, findIngreso, artCatalog = DEFAULT_ART_CATALOG, darkMode }) {
  const [selectedEsp, setSelectedEsp] = useState('TODAS');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(false);
    const t = setTimeout(() => setMounted(true), 80);
    return () => clearTimeout(t);
  }, [especialistas.length, selectedEsp]);

  const bySpec = useMemo(() => {
    const map = {};
    especialistas.forEach((e) => {
      const sp = (e.especialidad || 'OTRA').toUpperCase();
      if (!map[sp]) {
        map[sp] = {
          especialidad: sp,
          count: 0,
          color: SPEC_COLORS[sp] || APPLE_COLORS[Object.keys(map).length % APPLE_COLORS.length],
        };
      }
      map[sp].count += 1;
    });
    return Object.values(map).sort((a, b) => b.count - a.count);
  }, [especialistas]);

  const maxSpec = Math.max(1, ...bySpec.map((x) => x.count));

  const filteredItems = useMemo(() => {
    return especialistas.filter((e) => selectedEsp === 'TODAS' || (e.especialidad || '').toUpperCase() === selectedEsp);
  }, [especialistas, selectedEsp]);

  const byArtForSpec = useMemo(() => {
    const map = {};
    filteredItems.forEach((e) => {
      const ing = findIngreso(e.nroSiniestro);
      const art = ing?.art || 'SIN ART';
      if (!map[art]) {
        const brand = getArtBrand(art, artCatalog);
        map[art] = {
          art,
          count: 0,
          color: brand.color || '#AF52DE',
          logoUrl: brand.logoUrl || '',
          darkBg: brand.darkBg || false,
        };
      }
      map[art].count += 1;
    });
    return Object.values(map).sort((a, b) => b.count - a.count);
  }, [filteredItems, findIngreso, artCatalog]);

  const maxArtSpec = Math.max(1, ...byArtForSpec.map((x) => x.count));

  return (
    <div className={`card-interactive rounded-2xl p-6 border transition-all ${
      darkMode ? 'bg-[#121826] border-white/10' : 'bg-white border-black/[0.06] shadow-sm'
    }`}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className={`text-base font-bold tracking-tight flex items-center gap-2 ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
            <Stethoscope className="w-4 h-4 text-[#AF52DE]" />
            Consultas con Especialistas (Infectología, Oftalmología, Cardio, Clínica y más)
          </h2>
          <p className={`text-xs mt-0.5 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
            Tocá una especialidad para filtrar su distribución por ART y ver el detalle
          </p>
        </div>
        <div className="flex items-center gap-2">
          {selectedEsp !== 'TODAS' && (
            <button
              type="button"
              onClick={() => setSelectedEsp('TODAS')}
              className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-[#AF52DE]/15 text-[#AF52DE] hover:bg-[#AF52DE]/25 transition"
            >
              Ver todas ({especialistas.length})
            </button>
          )}
          <span className={`text-xs font-bold px-3 py-1 rounded-full ${
            darkMode ? 'bg-white/10 text-zinc-200' : 'bg-[#F1F4FA] text-[#0E1424]'
          }`}>
            {filteredItems.length} turnos
          </span>
        </div>
      </div>

      {bySpec.length === 0 ? (
        <div className={`text-xs py-10 text-center ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
          Aún no hay turnos con especialistas registrados.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Izquierda: Barras horizontales por Especialidad */}
          <div className="lg:col-span-6 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
              Por Especialidad Médica
            </div>
            {bySpec.map((sp, idx) => {
              const active = selectedEsp === sp.especialidad;
              const pct = Math.round((sp.count / Math.max(1, especialistas.length)) * 100);
              return (
                <div
                  key={sp.especialidad}
                  onClick={() => setSelectedEsp(active ? 'TODAS' : sp.especialidad)}
                  className={`cursor-pointer p-2.5 rounded-xl border transition-all duration-200 ${
                    active
                      ? darkMode
                        ? 'bg-[#AF52DE]/20 border-[#AF52DE]'
                        : 'bg-[#AF52DE]/[0.07] border-[#AF52DE]/50'
                      : darkMode
                      ? 'bg-white/[0.03] border-transparent hover:bg-white/[0.06]'
                      : 'bg-[#F1F4FA]/70 border-transparent hover:bg-[#F1F4FA]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: sp.color }} />
                      <span className={`font-bold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>{sp.especialidad}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>{sp.count}</span>
                      <span className="text-[11px] text-zinc-500">({pct}%)</span>
                    </div>
                  </div>
                  <div className={`h-2.5 rounded-full overflow-hidden ${darkMode ? 'bg-white/10' : 'bg-black/[0.06]'}`}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: mounted ? `${Math.max(6, (sp.count / maxSpec) * 100)}%` : '0%',
                        backgroundColor: sp.color,
                        transition: `width 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${idx * 65}ms`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Derecha: Distribución por ART para la especialidad elegida + listado */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
                {selectedEsp === 'TODAS' ? 'Distribución por ART (Todas las especialidades)' : `ARTs derivadas a ${selectedEsp}`}
              </div>
              <div className="space-y-2">
                {byArtForSpec.map((a, idx) => (
                  <div key={a.art} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        {a.logoUrl ? (
                          <span
                            className="inline-flex items-center justify-center px-1 py-0.5 rounded shrink-0"
                            style={{ backgroundColor: a.darkBg ? '#0F2933' : '#FFFFFF' }}
                          >
                            <img src={a.logoUrl} alt={a.art} className="h-3.5 w-auto object-contain" />
                          </span>
                        ) : (
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: a.color }} />
                        )}
                        <span className={`font-semibold truncate ${darkMode ? 'text-zinc-200' : 'text-[#0E1424]'}`}>{a.art}</span>
                      </div>
                      <span className={`font-bold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>{a.count}</span>
                    </div>
                    <div className={`h-2 rounded-full overflow-hidden ${darkMode ? 'bg-white/10' : 'bg-[#EEF1F8]'}`}>
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: mounted ? `${Math.max(6, (a.count / maxArtSpec) * 100)}%` : '0%',
                          backgroundColor: a.color,
                          transition: `width 0.75s cubic-bezier(0.16, 1, 0.3, 1) ${idx * 60}ms`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className={`border-t pt-3 ${darkMode ? 'border-white/10' : 'border-black/[0.06]'}`}>
              <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
                Últimas derivaciones ({filteredItems.length})
              </div>
              <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1">
                {filteredItems.slice(0, 12).map((item) => {
                  const ing = findIngreso(item.nroSiniestro);
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl text-xs ${
                        darkMode ? 'bg-white/[0.04]' : 'bg-[#F1F4FA]'
                      }`}
                    >
                      <div className="min-w-0 truncate">
                        <span className="font-bold text-[#AF52DE]">{item.especialidad}</span> ·{' '}
                        <span className={`font-semibold ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                          {ing?.apellidoNombre || item.nroSiniestro}
                        </span>{' '}
                        <span className="text-zinc-500">({ing?.art || '—'})</span>
                      </div>
                      <span className="text-[11px] text-zinc-500 shrink-0">
                        {item.profesional} · {formatFechaAR(item.fechaAtencion)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


export function OperationalDelayAlertsCard({ cirugias, findIngreso, onGoToCirugias, darkMode }) {
  const [filterAlert, setFilterAlert] = useState('TODAS'); // 'TODAS' | 'DEMORA_ART' | 'SIN_FECHA'

  const alertsData = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const pendingOver7 = [];
    const authorizedNoDate = [];

    cirugias.forEach((cx) => {
      if (cx.cxEstado === 'REALIZADA' || cx.estado === 'RECHAZADA') return;

      // 1. Pendiente de autorización > 7 días desde fecha de solicitud
      if (cx.estado === 'PENDIENTE' && cx.solicitada) {
        const solDate = new Date(cx.solicitada + 'T00:00:00');
        if (!isNaN(solDate.getTime())) {
          const diffDays = Math.floor((today - solDate) / (1000 * 60 * 60 * 24));
          if (diffDays > 7) {
            pendingOver7.push({
              ...cx,
              alertType: 'DEMORA_ART',
              daysWaiting: diffDays,
            });
          }
        }
      }

      // 2. Autorizada pero sin fecha de quirófano asignada
      if (cx.estado === 'AUTORIZADA' && !cx.fechaCx) {
        authorizedNoDate.push({
          ...cx,
          alertType: 'SIN_FECHA',
          daysWaiting: null,
        });
      }
    });

    pendingOver7.sort((a, b) => (b.daysWaiting || 0) - (a.daysWaiting || 0));

    return {
      pendingOver7,
      authorizedNoDate,
      all: [...pendingOver7, ...authorizedNoDate],
    };
  }, [cirugias]);

  const visibleAlerts =
    filterAlert === 'DEMORA_ART'
      ? alertsData.pendingOver7
      : filterAlert === 'SIN_FECHA'
      ? alertsData.authorizedNoDate
      : alertsData.all;

  return (
    <div
      className={`card-interactive rounded-2xl p-6 border transition-all ${
        darkMode ? 'bg-[#121826] border-white/10' : 'bg-white border-black/[0.06] shadow-sm'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#FF9500]/15 text-[#FF9500] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h2 className={`text-base font-bold tracking-tight ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
              Alertas de Demora Operativa
            </h2>
            <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
              Seguimiento automático de autorizaciones ART demoradas (+7 días) y cirugías autorizadas sin fecha de quirófano
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilterAlert('TODAS')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              filterAlert === 'TODAS'
                ? 'bg-[#3D5AFE] text-white shadow-sm'
                : darkMode
                ? 'bg-[#1A2234] text-zinc-300'
                : 'bg-[#F1F4FA] text-zinc-600'
            }`}
          >
            Todas ({alertsData.all.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterAlert('DEMORA_ART')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              filterAlert === 'DEMORA_ART'
                ? 'bg-[#FF3B30] text-white shadow-sm'
                : 'bg-[#FF3B30]/10 text-[#FF3B30] hover:bg-[#FF3B30]/20'
            }`}
          >
            +7 días sin autorizar ({alertsData.pendingOver7.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterAlert('SIN_FECHA')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              filterAlert === 'SIN_FECHA'
                ? 'bg-[#FF9500] text-white shadow-sm'
                : 'bg-[#FF9500]/15 text-[#C93400] dark:text-[#FF9F0A] hover:bg-[#FF9500]/25'
            }`}
          >
            Autorizadas sin fecha CX ({alertsData.authorizedNoDate.length})
          </button>
        </div>
      </div>

      {visibleAlerts.length === 0 ? (
        <div
          className={`flex items-center justify-center gap-2 py-6 rounded-xl text-xs font-semibold ${
            darkMode ? 'bg-[#34C759]/10 text-[#30D158]' : 'bg-[#34C759]/[0.08] text-[#248A3D]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>¡Al día! No hay demoras de autorización ni cirugías autorizadas sin fecha asignada.</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-64 overflow-y-auto pr-1">
          {visibleAlerts.map((cx) => {
            const ing = findIngreso(cx.nroSiniestro);
            const firstLine = String(cx.tipoCirugia || '').split('\n')[0];
            const isDelay = cx.alertType === 'DEMORA_ART';
            return (
              <div
                key={`${cx.id}_${cx.alertType}`}
                className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2 transition ${
                  isDelay
                    ? darkMode
                      ? 'bg-[#FF3B30]/10 border-[#FF3B30]/30'
                      : 'bg-[#FF3B30]/[0.05] border-[#FF3B30]/25'
                    : darkMode
                    ? 'bg-[#FF9500]/10 border-[#FF9500]/30'
                    : 'bg-[#FF9500]/[0.06] border-[#FF9500]/25'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        isDelay
                          ? 'bg-[#FF3B30] text-white'
                          : 'bg-[#FF9500] text-white'
                      }`}
                    >
                      {isDelay ? (
                        <>
                          <Clock className="w-3 h-3" /> {cx.daysWaiting} días pendiente
                        </>
                      ) : (
                        <>
                          <CalendarX2 className="w-3 h-3" /> Sin fecha CX
                        </>
                      )}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-[#3D5AFE]">{cx.nroSiniestro}</span>
                  </div>
                  <div className={`text-xs font-bold truncate ${darkMode ? 'text-white' : 'text-[#0E1424]'}`}>
                    {ing?.apellidoNombre || 'Paciente'} · <span className="text-[#3D5AFE]">{ing?.art || '—'}</span>
                  </div>
                  <div className="text-[11px] text-zinc-500 line-clamp-2">
                    {cx.codigo ? `[${cx.codigo}] ` : ''}{firstLine}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-black/[0.06] dark:border-white/10 text-[11px]">
                  <span className="text-zinc-500 truncate">{cx.profesional || 'Sin cirujano'}</span>
                  {onGoToCirugias && (
                    <button
                      type="button"
                      onClick={() => onGoToCirugias(cx.nroSiniestro)}
                      className="inline-flex items-center gap-0.5 font-bold text-[#3D5AFE] hover:underline shrink-0"
                    >
                      Gestionar <ArrowUpRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
