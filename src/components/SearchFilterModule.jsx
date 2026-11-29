import { Filter, RotateCcw, Search, Zap } from 'lucide-react';

const AVAILABILITY_OPTIONS = [
  { value: 'toutes', label: 'Toutes' },
  { value: 'disponibles', label: 'Disponibles' },
  { value: 'indisponibles', label: 'Indisponibles' },
];

const POWER_OPTIONS = [
  { value: 0, label: 'Toutes' },
  { value: 22, label: '>= 22 kW' },
  { value: 50, label: '>= 50 kW' },
  { value: 100, label: '>= 100 kW' },
];

/**
 * Module de recherche et de filtrage (utilise filter() et map()).
 */
export default function SearchFilterModule({
  filters,
  onFilterChange,
  onReset,
  cities,
  connectors,
  resultCount,
  totalCount,
  compact = false,
}) {
  const hasActiveFilter =
    filters.search !== '' ||
    filters.availability !== 'toutes' ||
    filters.minPower !== 0 ||
    filters.city !== 'toutes' ||
    filters.connector !== 'tous';

  return (
    <section className={`search-module ${compact ? 'search-module-compact' : ''}`}>
      <div className="search-module-header">
        <div className="search-title-group">
          <Filter size={18} className="text-emerald" />
          <h2>Module de recherche &amp; filtrage</h2>
        </div>
        <div className="search-meta">
          <span className="result-badge">
            {resultCount} / {totalCount} borne{resultCount > 1 ? 's' : ''}
          </span>
          {hasActiveFilter && (
            <button type="button" className="btn-reset" onClick={onReset}>
              <RotateCcw size={14} />
              Réinitialiser
            </button>
          )}
        </div>
      </div>

      <div className="search-controls">
        <div className="search-input-wrap">
          <Search size={18} className="search-input-icon" />
          <input
            type="text"
            aria-label="Rechercher une borne par nom ou ville"
            placeholder="Rechercher une borne par nom ou ville (ex: Tunis, Sousse, Bizerte)..."
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-pills-row">
          <div className="filter-group">
            <span className="filter-group-label">Disponibilité</span>
            <div className="pill-group" role="group" aria-label="Filtrer par disponibilité">
              {AVAILABILITY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`pill-btn ${
                    filters.availability === opt.value ? 'active' : ''
                  }`}
                  onClick={() => onFilterChange('availability', opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <span className="filter-group-label">
              <Zap size={13} /> Puissance
            </span>
            <div className="pill-group" role="group" aria-label="Filtrer par puissance">
              {POWER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`pill-btn ${
                    filters.minPower === opt.value ? 'active' : ''
                  }`}
                  onClick={() => onFilterChange('minPower', opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {!compact && (
            <>
              <div className="filter-group">
                <label className="filter-group-label" htmlFor="city-select">
                  Ville
                </label>
                <select
                  id="city-select"
                  className="filter-select"
                  value={filters.city}
                  onChange={(e) => onFilterChange('city', e.target.value)}
                >
                  <option value="toutes">Toutes les villes</option>
                  {cities.map((ville) => (
                    <option key={ville} value={ville}>
                      {ville}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-group-label" htmlFor="connector-select">
                  Connecteur
                </label>
                <select
                  id="connector-select"
                  className="filter-select"
                  value={filters.connector}
                  onChange={(e) => onFilterChange('connector', e.target.value)}
                >
                  <option value="tous">Tous les connecteurs</option>
                  {connectors.map((conn) => (
                    <option key={conn} value={conn}>
                      {conn}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
