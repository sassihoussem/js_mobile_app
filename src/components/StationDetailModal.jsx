import {
  Building2,
  Clock,
  Coins,
  MapPin,
  Plug,
  Power,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';

/**
 * Modale affichant les caractéristiques techniques complètes d'une borne.
 */
export default function StationDetailModal({
  station,
  onClose,
  onToggleAvailability,
  onShowOnMap,
}) {
  if (!station) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span
              className={`status-pill ${
                station.disponible ? 'available' : 'unavailable'
              }`}
            >
              {station.disponible ? 'Disponible' : 'Indisponible'}
            </span>
            <h2 id="detail-modal-title">{station.nom}</h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Fermer"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <p className="modal-address">
            <MapPin size={16} className="text-emerald" />
            {station.adresse} — {station.ville} ({station.gouvernorat})
          </p>

          <div className="detail-grid">
            <div className="detail-item">
              <Zap size={18} className="text-emerald" />
              <div>
                <span>Puissance maximale</span>
                <strong>{station.puissanceKw} kW</strong>
              </div>
            </div>

            <div className="detail-item">
              <Coins size={18} className="text-emerald" />
              <div>
                <span>Tarif de recharge</span>
                <strong>{station.prixKwh.toFixed(2)} TND / kWh</strong>
              </div>
            </div>

            <div className="detail-item">
              <Plug size={18} className="text-emerald" />
              <div>
                <span>Points de charge</span>
                <strong>
                  {station.disponible ? station.pointsLibres : 0} libres sur{' '}
                  {station.nombrePoints}
                </strong>
              </div>
            </div>

            <div className="detail-item">
              <Clock size={18} className="text-emerald" />
              <div>
                <span>Horaires d&apos;accès</span>
                <strong>{station.horaires}</strong>
              </div>
            </div>

            <div className="detail-item">
              <Building2 size={18} className="text-emerald" />
              <div>
                <span>Opérateur</span>
                <strong>{station.operateur}</strong>
              </div>
            </div>

            <div className="detail-item">
              <MapPin size={18} className="text-emerald" />
              <div>
                <span>Coordonnées GPS</span>
                <strong>
                  {station.latitude.toFixed(4)}, {station.longitude.toFixed(4)}
                </strong>
              </div>
            </div>
          </div>

          <div className="detail-section">
            <h4>Connecteurs compatibles</h4>
            <div className="connector-chips">
              {station.connecteurs.map((conn) => (
                <span key={conn} className="connector-chip">
                  {conn}
                </span>
              ))}
            </div>
          </div>

          {station.services && station.services.length > 0 && (
            <div className="detail-section">
              <h4>Services sur place</h4>
              <div className="services-list">
                {station.services.map((srv) => (
                  <span key={srv} className="service-badge">
                    <ShieldCheck size={13} /> {srv}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn-outline"
            onClick={() => {
              onShowOnMap(station);
              onClose();
            }}
          >
            <MapPin size={15} /> Voir sur la carte
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => onToggleAvailability(station.id)}
          >
            <Power size={15} />{' '}
            {station.disponible
              ? 'Passer en Indisponible'
              : 'Passer en Disponible'}
          </button>
        </div>
      </div>
    </div>
  );
}
