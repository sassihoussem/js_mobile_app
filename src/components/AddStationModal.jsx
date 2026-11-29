import { useState } from 'react';
import { Plus, X } from 'lucide-react';

const CITY_PRESETS = {
  Tunis: { lat: 36.8065, lon: 10.1815, gouv: 'Tunis' },
  Ariana: { lat: 36.8665, lon: 10.1647, gouv: 'Ariana' },
  Bizerte: { lat: 37.2744, lon: 9.8739, gouv: 'Bizerte' },
  Nabeul: { lat: 36.4561, lon: 10.7376, gouv: 'Nabeul' },
  Hammamet: { lat: 36.4, lon: 10.6167, gouv: 'Nabeul' },
  Sousse: { lat: 35.8256, lon: 10.6369, gouv: 'Sousse' },
  Monastir: { lat: 35.7643, lon: 10.8113, gouv: 'Monastir' },
  Kairouan: { lat: 35.6781, lon: 10.0963, gouv: 'Kairouan' },
  Sfax: { lat: 34.7406, lon: 10.7603, gouv: 'Sfax' },
  Gabès: { lat: 33.8815, lon: 10.0982, gouv: 'Gabès' },
  Tozeur: { lat: 33.9197, lon: 8.1335, gouv: 'Tozeur' },
  Djerba: { lat: 33.875, lon: 10.8575, gouv: 'Médenine' },
};

const CONNECTOR_TYPES = ['CCS2', 'Type 2', 'CHAdeMO'];

/**
 * Modale de création d'une nouvelle borne de recharge dans le réseau EV Tunisia.
 */
export default function AddStationModal({ isOpen, onClose, onAddStation }) {
  const [nom, setNom] = useState('');
  const [ville, setVille] = useState('Tunis');
  const [adresse, setAdresse] = useState('');
  const [puissanceKw, setPuissanceKw] = useState(50);
  const [prixKwh, setPrixKwh] = useState(0.6);
  const [nombrePoints, setNombrePoints] = useState(2);
  const [disponible, setDisponible] = useState(true);
  const [connecteurs, setConnecteurs] = useState(['CCS2', 'Type 2']);
  const [operateur, setOperateur] = useState('EV Tunisia Réseau');

  if (!isOpen) return null;

  const toggleConnector = (type) => {
    setConnecteurs((prev) =>
      prev.includes(type) ? prev.filter((c) => c !== type) : [...prev, type]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nom.trim()) return;

    const preset = CITY_PRESETS[ville] || CITY_PRESETS.Tunis;
    // Léger décalage aléatoire pour éviter la superposition exacte de marqueurs
    const jitterLat = (Math.random() - 0.5) * 0.03;
    const jitterLon = (Math.random() - 0.5) * 0.03;

    onAddStation({
      id: `ev-tn-${Date.now()}`,
      nom: nom.trim(),
      ville,
      gouvernorat: preset.gouv,
      adresse: adresse.trim() || `Centre Ville, ${ville}`,
      puissanceKw: Number(puissanceKw) || 22,
      prixKwh: Number(prixKwh) || 0.6,
      disponible,
      connecteurs: connecteurs.length > 0 ? connecteurs : ['Type 2'],
      nombrePoints: Number(nombrePoints) || 2,
      pointsLibres: disponible ? Number(nombrePoints) || 2 : 0,
      operateur: operateur.trim() || 'EV Tunisia Réseau',
      horaires: '24h/24 - 7j/7',
      latitude: Number((preset.lat + jitterLat).toFixed(4)),
      longitude: Number((preset.lon + jitterLon).toFixed(4)),
      services: ['Parking accessible', 'Support 24/7'],
    });

    setNom('');
    setAdresse('');
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="add-modal-title">Ajouter une borne de recharge</h2>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Fermer"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-grid">
            <div className="form-field form-full">
              <label htmlFor="station-name">Nom de la station *</label>
              <input
                id="station-name"
                type="text"
                required
                placeholder="Ex: Tozeur Oasis FastCharge"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="station-city">Ville</label>
              <select
                id="station-city"
                value={ville}
                onChange={(e) => setVille(e.target.value)}
              >
                {Object.keys(CITY_PRESETS).map((cityName) => (
                  <option key={cityName} value={cityName}>
                    {cityName}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="station-operator">Opérateur</label>
              <input
                id="station-operator"
                type="text"
                value={operateur}
                onChange={(e) => setOperateur(e.target.value)}
              />
            </div>

            <div className="form-field form-full">
              <label htmlFor="station-address">Adresse</label>
              <input
                id="station-address"
                type="text"
                placeholder="Avenue / Rue / Zone..."
                value={adresse}
                onChange={(e) => setAdresse(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="station-power">Puissance (kW)</label>
              <select
                id="station-power"
                value={puissanceKw}
                onChange={(e) => setPuissanceKw(Number(e.target.value))}
              >
                <option value={22}>22 kW (Normale AC)</option>
                <option value={50}>50 kW (Rapide DC)</option>
                <option value={100}>100 kW (Ultra-rapide)</option>
                <option value={150}>150 kW (Haute puissance)</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="station-price">Prix (TND / kWh)</label>
              <input
                id="station-price"
                type="number"
                step="0.05"
                min="0.1"
                max="3"
                value={prixKwh}
                onChange={(e) => setPrixKwh(Number(e.target.value))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="station-points">Nombre de points</label>
              <input
                id="station-points"
                type="number"
                min="1"
                max="12"
                value={nombrePoints}
                onChange={(e) => setNombrePoints(Number(e.target.value))}
              />
            </div>

            <div className="form-field checkbox-field">
              <label>
                <input
                  type="checkbox"
                  checked={disponible}
                  onChange={(e) => setDisponible(e.target.checked)}
                />
                Borne immédiatement disponible
              </label>
            </div>

            <div className="form-field form-full">
              <span>Connecteurs</span>
              <div className="pill-group">
                {CONNECTOR_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={`pill-btn ${
                      connecteurs.includes(type) ? 'active' : ''
                    }`}
                    onClick={() => toggleConnector(type)}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-outline" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="btn-primary">
              <Plus size={15} /> Enregistrer la borne
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
