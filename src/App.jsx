import React, { useState } from 'react';
import {
  INITIAL_INGRESOS,
  INITIAL_MEDICOS,
  INITIAL_CIRUGIAS,
  INITIAL_ESPECIALISTAS,
} from './data/initialData';
import { DEFAULT_ART_CATALOG } from './data/artLogos';
import { NOMENCLADOR_OYT_6TA } from './data/nomencladorOYT';
import { VADEMECUM_ARGENTINO } from './data/vademecumArgentino';
import {
  ArtDistributionChart,
  SurgeriesByArtAndDoctorChart,
  SpecialistsVisualChart,
  OperationalDelayAlertsCard,
} from './components/DashboardCharts';
import RpModule from './components/RpModule';
import SobreCirugiaModal from './components/SobreCirugiaModal';
import PmiScannerModal from './components/PmiScannerModal';

export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [ingresos, setIngresos] = useState(INITIAL_INGRESOS);
  const [medicos] = useState(INITIAL_MEDICOS);
  const [cirugias, setCirugias] = useState(INITIAL_CIRUGIAS);
  const [especialistas] = useState(INITIAL_ESPECIALISTAS);
  const [vademecum, setVademecum] = useState(VADEMECUM_ARGENTINO);
  const [rpSiniestro, setRpSiniestro] = useState(INITIAL_INGRESOS[0]?.nroSiniestro || '');
  const [rpMedicoId, setRpMedicoId] = useState(INITIAL_MEDICOS[0]?.id || 'm1');
  const [selectedCx, setSelectedCx] = useState(null);
  const [showPmiScanner, setShowPmiScanner] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const findIngreso = (nro) =>
    ingresos.find((i) => String(i.nroSiniestro || '').trim() === String(nro || '').trim()) || null;

  const findMedico = (id) => medicos.find((m) => m.id === id) || null;

  const cardCls = darkMode
    ? 'bg-[#121826] border border-white/10 rounded-2xl text-white'
    : 'bg-white border border-black/[0.06] rounded-2xl text-[#0E1424] shadow-sm';

  const inputCls = darkMode
    ? 'bg-[#1A2234] border-white/10 text-white rounded-xl border outline-none'
    : 'bg-[#F1F4FA] border-black/10 text-[#0E1424] rounded-xl border outline-none';

  const btnPrimary =
    'bg-[#3D5AFE] hover:bg-[#304FFE] text-white font-semibold rounded-xl transition';

  const btnSecondary = darkMode
    ? 'bg-white/10 hover:bg-white/15 text-zinc-200 font-semibold rounded-xl transition'
    : 'bg-[#F1F4FA] hover:bg-black/5 text-[#0E1424] font-semibold rounded-xl transition';

  return (
    <div className={darkMode ? 'min-h-screen bg-[#0B0F19] text-white p-4' : 'min-h-screen bg-[#F5F7FB] text-[#0E1424] p-4'}>
      <div className="max-w-7xl mx-auto space-y-4">
        <header className={`${cardCls} p-4 flex flex-wrap items-center justify-between gap-3`}>
          <div>
            <h1 className="text-lg font-bold">ART PRO · Policlínica San Rafael A.M.E.G.</h1>
            <p className="text-xs text-zinc-400">Gestión clínica y administrativa ART · v4.15</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setActiveTab('dashboard')} className={`${activeTab === 'dashboard' ? btnPrimary : btnSecondary} px-3 py-1.5 text-xs`}>
              Dashboard
            </button>
            <button type="button" onClick={() => setActiveTab('rp')} className={`${activeTab === 'rp' ? btnPrimary : btnSecondary} px-3 py-1.5 text-xs`}>
              RP / Pedidos
            </button>
            <button type="button" onClick={() => setActiveTab('cirugias')} className={`${activeTab === 'cirugias' ? btnPrimary : btnSecondary} px-3 py-1.5 text-xs`}>
              Cirugías ({cirugias.length})
            </button>
            <button type="button" onClick={() => setShowPmiScanner(true)} className={`${btnSecondary} px-3 py-1.5 text-xs`}>
              Escáner PMI
            </button>
            <button type="button" onClick={() => setDarkMode((d) => !d)} className={`${btnSecondary} px-3 py-1.5 text-xs`}>
              {darkMode ? 'Modo Claro' : 'Modo Oscuro'}
            </button>
          </div>
        </header>

        {toast && (
          <div className="bg-[#3D5AFE] text-white text-xs font-semibold px-4 py-2.5 rounded-xl">
            {toast}
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-4">
            <OperationalDelayAlertsCard
              cirugias={cirugias}
              findIngreso={findIngreso}
              onGoToCirugias={() => setActiveTab('cirugias')}
              darkMode={darkMode}
            />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <ArtDistributionChart ingresos={ingresos} artCatalog={DEFAULT_ART_CATALOG} darkMode={darkMode} />
              <SurgeriesByArtAndDoctorChart cirugias={cirugias} findIngreso={findIngreso} artCatalog={DEFAULT_ART_CATALOG} darkMode={darkMode} />
            </div>
            <SpecialistsVisualChart especialistas={especialistas} findIngreso={findIngreso} artCatalog={DEFAULT_ART_CATALOG} darkMode={darkMode} />
          </div>
        )}

        {activeTab === 'rp' && (
          <RpModule
            ingresos={ingresos}
            medicos={medicos}
            nomenclador={NOMENCLADOR_OYT_6TA}
            vademecum={vademecum}
            setVademecum={setVademecum}
            logoUrl=""
            lockedMedicoId=""
            rpSiniestro={rpSiniestro}
            setRpSiniestro={setRpSiniestro}
            rpMedicoId={rpMedicoId}
            setRpMedicoId={setRpMedicoId}
            findIngreso={findIngreso}
            findMedico={findMedico}
            onSaveCustomVad={(med) => {
              setVademecum((prev) => [{ ...med, id: `custom_${Date.now()}` }, ...prev]);
              showToast('Medicamento guardado en el vademécum');
            }}
            showToast={showToast}
            darkMode={darkMode}
            cardCls={cardCls}
            inputCls={inputCls}
            btnPrimary={btnPrimary}
            btnSecondary={btnSecondary}
          />
        )}

        {activeTab === 'cirugias' && (
          <div className={`${cardCls} p-4 space-y-3`}>
            <h2 className="text-base font-bold">Cirugías registradas</h2>
            <div className="space-y-2">
              {cirugias.map((cx) => {
                const ing = findIngreso(cx.nroSiniestro);
                return (
                  <div key={cx.id} className="p-3 rounded-xl border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold">{ing?.apellidoNombre || cx.nroSiniestro} · {cx.codigo}</div>
                      <div className="text-zinc-400">{cx.tipoCirugia}</div>
                    </div>
                    <button type="button" onClick={() => setSelectedCx(cx)} className={`${btnPrimary} px-3 py-1.5 text-xs`}>
                      Sobre Quirúrgico
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {selectedCx && (
          <SobreCirugiaModal
            cirugia={selectedCx}
            ingreso={findIngreso(selectedCx.nroSiniestro)}
            logoUrl=""
            defaultLogoB64=""
            onClose={() => setSelectedCx(null)}
            onSaveOrtopedia={(id, val) => {
              setCirugias((prev) => prev.map((c) => (c.id === id ? { ...c, ortopedia: val } : c)));
              showToast('Ortopedia actualizada');
            }}
            darkMode={darkMode}
            cardCls={cardCls}
            inputCls={inputCls}
            btnPrimary={btnPrimary}
            btnSecondary={btnSecondary}
          />
        )}

        {showPmiScanner && (
          <PmiScannerModal
            onClose={() => setShowPmiScanner(false)}
            onCreateIngresos={(drafts) => {
              const nuevos = drafts.map((d, idx) => ({
                ...d,
                id: `ocr_${Date.now()}_${idx}`,
              }));
              setIngresos((prev) => [...nuevos, ...prev]);
              showToast(`Se cargaron ${nuevos.length} ingreso(s)`);
            }}
            artCatalog={DEFAULT_ART_CATALOG}
            darkMode={darkMode}
            cardCls={cardCls}
            inputCls={inputCls}
            btnPrimary={btnPrimary}
            btnSecondary={btnSecondary}
            showToast={showToast}
          />
        )}
      </div>
    </div>
  );
}
