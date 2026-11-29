import { useMemo, useState } from 'react';
import { ArrowRight, Leaf, ShieldCheck, Zap } from 'lucide-react';
import { INITIAL_STATIONS } from './data/stations';
import {
  computeNetworkStats,
  filterStations,
  getUniqueCities,
  getUniqueConnectors,
} from './utils/stationAnalytics';
import Navbar from './components/Navbar';
import KpiBanner from './components/KpiBanner';
import SearchFilterModule from './components/SearchFilterModule';
import TunisiaMapModule from './components/TunisiaMapModule';
import StationsListModule from './components/StationsListModule';
import StatisticsModule from './components/StatisticsModule';
import StationDetailModal from './components/StationDetailModal';
import AddStationModal from './components/AddStationModal';

const DEFAULT_FILTERS = {
  search: '',
  availability: 'toutes',
  minPower: 0,
  city: 'toutes',
  connector: 'tous',
};

export default function App() {
  const [stations, setStations] = useState(INITIAL_STATIONS);
  const [activeTab, setActiveTab] = useState('accueil');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [selectedStationId, setSelectedStationId] = useState(
    INITIAL_STATIONS[0]?.id ?? null
  );
  const [detailStationId, setDetailStationId] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Calculs via filter(), reduce() et map()
  const filteredStations = useMemo(
    () => filterStations(stations, filters),
    [stations, filters]
  );

  const networkStats = useMemo(
    () => computeNetworkStats(stations),
    [stations]
  );

  const cities = useMemo(() => getUniqueCities(stations), [stations]);
  const connectors = useMemo(() => getUniqueConnectors(stations), [stations]);

  const selectedStation = useMemo(() => {
    const matchInFiltered = filteredStations.find(
      (s) => s.id === selectedStationId
    );
    return matchInFiltered || filteredStations[0] || null;
  }, [filteredStations, selectedStationId]);

  const detailStation = useMemo(
    () => stations.find((s) => s.id === detailStationId) || null,
    [stations, detailStationId]
  );

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const handleToggleAvailability = (stationId) => {
    setStations((prev) =>
      prev.map((station) => {
        if (station.id !== stationId) return station;
        const nextDisponible = !station.disponible;
        return {
          ...station,
          disponible: nextDisponible,
          pointsLibres: nextDisponible
            ? Math.max(1, station.pointsLibres || station.nombrePoints)
            : 0,
        };
      })
    );
  };

  const handleAddStation = (newStation) => {
    setStations((prev) => [newStation, ...prev]);
    setSelectedStationId(newStation.id);
  };

  const handleSelectOnMap = (station) => {
    setSelectedStationId(station.id);
    setActiveTab('carte');
  };

  return (
    <div className="app-shell">
      <Navbar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onOpenAddModal={() => setIsAddModalOpen(true)}
      />

      <main className="main-container">
        {activeTab === 'accueil' && (
          <>
            <section className="hero-banner">
              <div className="hero-content">
                <span className="hero-pill">
                  <Leaf size={14} /> Une Tunisie plus verte, ensemble !
                </span>
                <h1>
                  Trouvez facilement les bornes de recharge pour voitures
                  électriques <span>en Tunisie</span>
                </h1>
                <p>
                  Votre compagnon mobilité électrique : localisez les stations
                  sur la carte interactive, vérifiez la disponibilité en temps
                  réel et consultez les indicateurs du réseau national.
                </p>
                <div className="hero-actions">
                  <button
                    type="button"
                    className="btn-hero-primary"
                    onClick={() => setActiveTab('carte')}
                  >
                    Explorer la carte <ArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    className="btn-hero-secondary"
                    onClick={() => {
                      handleFilterChange('availability', 'disponibles');
                      setActiveTab('bornes');
                    }}
                  >
                    Voir les bornes disponibles ({networkStats.bornesDisponibles})
                  </button>
                </div>
              </div>

              <div className="hero-architecture-card">
                <div className="arch-head">
                  <Zap size={18} className="text-emerald" />
                  <span>4 modules interconnectés</span>
                </div>
                <ul className="arch-list">
                  <li>
                    <button
                      type="button"
                      onClick={() => setActiveTab('carte')}
                    >
                      <strong>Module cartographique</strong>
                      <span>Carte interactive de la Tunisie</span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setActiveTab('bornes')}
                    >
                      <strong>Module des bornes</strong>
                      <span>Consultation &amp; fiches techniques</span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setActiveTab('statistiques')}
                    >
                      <strong>Module statistique</strong>
                      <span>Indicateurs calculés avec reduce()</span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setActiveTab('bornes')}
                    >
                      <strong>Module de recherche</strong>
                      <span>Filtrage intelligent avec filter()</span>
                    </button>
                  </li>
                </ul>
              </div>
            </section>

            <KpiBanner stats={networkStats} />

            <SearchFilterModule
              filters={filters}
              onFilterChange={handleFilterChange}
              onReset={handleResetFilters}
              cities={cities}
              connectors={connectors}
              resultCount={filteredStations.length}
              totalCount={stations.length}
            />

            <TunisiaMapModule
              stations={filteredStations}
              selectedStation={selectedStation}
              onSelectStation={(st) => setSelectedStationId(st.id)}
              onOpenDetails={(st) => setDetailStationId(st.id)}
              onToggleAvailability={handleToggleAvailability}
              height={420}
            />

            <StationsListModule
              title="Aperçu des bornes en Tunisie"
              stations={filteredStations}
              limit={6}
              onSelectOnMap={handleSelectOnMap}
              onOpenDetails={(st) => setDetailStationId(st.id)}
              onToggleAvailability={handleToggleAvailability}
              onOpenAddModal={() => setIsAddModalOpen(true)}
            />

            {filteredStations.length > 6 && (
              <div className="view-all-wrap">
                <button
                  type="button"
                  className="btn-outline-lg"
                  onClick={() => setActiveTab('bornes')}
                >
                  Afficher toutes les {filteredStations.length} bornes{' '}
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </>
        )}

        {activeTab === 'carte' && (
          <>
            <SearchFilterModule
              filters={filters}
              onFilterChange={handleFilterChange}
              onReset={handleResetFilters}
              cities={cities}
              connectors={connectors}
              resultCount={filteredStations.length}
              totalCount={stations.length}
              compact
            />
            <TunisiaMapModule
              stations={filteredStations}
              selectedStation={selectedStation}
              onSelectStation={(st) => setSelectedStationId(st.id)}
              onOpenDetails={(st) => setDetailStationId(st.id)}
              onToggleAvailability={handleToggleAvailability}
              height={540}
            />
          </>
        )}

        {activeTab === 'bornes' && (
          <>
            <KpiBanner stats={networkStats} />
            <SearchFilterModule
              filters={filters}
              onFilterChange={handleFilterChange}
              onReset={handleResetFilters}
              cities={cities}
              connectors={connectors}
              resultCount={filteredStations.length}
              totalCount={stations.length}
            />
            <StationsListModule
              stations={filteredStations}
              onSelectOnMap={handleSelectOnMap}
              onOpenDetails={(st) => setDetailStationId(st.id)}
              onToggleAvailability={handleToggleAvailability}
              onOpenAddModal={() => setIsAddModalOpen(true)}
            />
          </>
        )}

        {activeTab === 'statistiques' && (
          <>
            <KpiBanner stats={networkStats} />
            <StatisticsModule stats={networkStats} />
          </>
        )}
      </main>

      <footer className="app-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <ShieldCheck size={16} className="text-emerald" />
            <span>
              <strong>EV Tunisia</strong> — Plateforme de localisation et de
              gestion des bornes de recharge
            </span>
          </div>
          <span className="footer-tech">
            React JS • map() • filter() • reduce()
          </span>
        </div>
      </footer>

      <StationDetailModal
        station={detailStation}
        onClose={() => setDetailStationId(null)}
        onToggleAvailability={handleToggleAvailability}
        onShowOnMap={handleSelectOnMap}
      />

      <AddStationModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddStation={handleAddStation}
      />
    </div>
  );
}
