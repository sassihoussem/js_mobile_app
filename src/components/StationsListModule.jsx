import {
  BatteryCharging,
  Clock,
  Info,
  MapPin,
  Plus,
  Power,
  Zap,
} from 'lucide-react';

/**
 * Module des bornes : génère dynamiquement les cartes de stations via Array.prototype.map().
 */
export default function StationsListModule({
  stations,
  onSelectOnMap,
  onOpenDetails,
  onToggleAvailability,
  onOpenAddModal,
  title = 'Module des bornes de recharge',
  limit,
}) {
  const displayedStations = limit ? stations.slice(0, limit) : stations;

  return (
    <section className="stations-module" aria-label={title}>
      <div className="module-header">
        <div className="module-title-group">
          <BatteryCharging size={19} className="text-emerald" />
          <div>
            <h2>{title}</h2>
            <p className="module-subtitle">
              {stations.length} borne{stations.length > 1 ? 's' : ''} correspondante
              {stations.length > 1 ? 's' : ''} — générées dynamiquement avec{' '}
              <code>map()</code>
            </p>
          </div>
        </div>

        {onOpenAddModal && (
          <button type="button" className="btn-primary" onClick={onOpenAddModal}>
            <Plus size={16} /> Ajouter une borne
          </button>
        )}
      </div>

      {displayedStations.length === 0 ? (
        <div className="empty-state">
          <BatteryCharging size={36} className="text-muted" />
          <h3>Aucune borne trouvée</h3>
          <p>
            Modifiez vos critères de recherche ou réinitialisez les filtres pour
            afficher les bornes disponibles en Tunisie.
          </p>
        </div>
      ) : (
        <div className="stations-grid">
          {displayedStations.map((station) => (
            <article
              key={station.id}
              className={`station-card ${
                station.disponible ? 'card-available' : 'card-unavailable'
              }`}
            >
              <div className="station-card-header">
                <span
                  className={`status-pill ${
                    station.disponible ? 'available' : 'unavailable'
                  }`}
                >
                  {station.disponible ? 'Disponible' : 'Indisponible'}
                </span>
                <span className="power-badge">
                  <Zap size={13} /> {station.puissanceKw} kW
                </span>
              </div>

              <h3 className="station-name">{station.nom}</h3>
              <p className="station-city">
                <MapPin size={14} /> {station.ville} ({station.gouvernorat})
              </p>
              <p className="station-address">{station.adresse}</p>

              <div className="station-specs-grid">
                <div className="spec-item">
                  <span className="spec-label">Tarif</span>
                  <strong className="spec-value">
                    {station.prixKwh.toFixed(2)} TND/kWh
                  </strong>
                </div>
                <div className="spec-item">
                  <span className="spec-label">Points libres</span>
                  <strong className="spec-value">
                    {station.disponible ? station.pointsLibres : 0} /{' '}
                    {station.nombrePoints}
                  </strong>
                </div>
              </div>

              <div className="connector-chips">
                {station.connecteurs.map((conn) => (
                  <span key={conn} className="connector-chip">
                    {conn}
                  </span>
                ))}
              </div>

              <div className="station-hours">
                <Clock size={13} /> {station.horaires} • {station.operateur}
              </div>

              <div className="station-card-actions">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => onOpenDetails(station)}
                >
                  <Info size={14} /> Détails
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => onSelectOnMap(station)}
                >
                  <MapPin size={14} /> Carte
                </button>
                <button
                  type="button"
                  className="btn-toggle"
                  title="Basculer la disponibilité"
                  onClick={() => onToggleAvailability(station.id)}
                >
                  <Power size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
