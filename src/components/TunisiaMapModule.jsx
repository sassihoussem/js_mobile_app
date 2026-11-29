import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Compass,
  Info,
  Layers,
  MapPin,
  Power,
  Zap,
} from 'lucide-react';

// Limites géographiques de la Tunisie pour la projection SVG schématique
const TUNISIA_BOUNDS = {
  minLat: 30.2,
  maxLat: 37.55,
  minLon: 7.45,
  maxLon: 11.75,
};

function projectToSvg(lat, lon) {
  const x =
    ((lon - TUNISIA_BOUNDS.minLon) /
      (TUNISIA_BOUNDS.maxLon - TUNISIA_BOUNDS.minLon)) *
      320 +
    40;
  const y =
    ((TUNISIA_BOUNDS.maxLat - lat) /
      (TUNISIA_BOUNDS.maxLat - TUNISIA_BOUNDS.minLat)) *
      460 +
    20;
  return { x, y };
}

/**
 * Module cartographique : visualisation des bornes sur la carte de Tunisie.
 * Propose une carte Leaflet (OpenStreetMap) et une carte SVG schématique interactive.
 */
export default function TunisiaMapModule({
  stations,
  selectedStation,
  onSelectStation,
  onOpenDetails,
  onToggleAvailability,
  height = 460,
}) {
  const [mapMode, setMapMode] = useState('leaflet');
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);

  // Initialisation de la carte Leaflet
  useEffect(() => {
    if (mapMode !== 'leaflet' || !mapContainerRef.current) return;

    let map;
    try {
      map = L.map(mapContainerRef.current, {
        center: [35.35, 9.9],
        zoom: 7,
        minZoom: 6,
        maxZoom: 16,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);

      const markersLayer = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
      markersLayerRef.current = markersLayer;
    } catch {
      // Repli automatique vers la carte SVG si Leaflet ne peut pas s'initialiser
      setMapMode('svg');
    }

    return () => {
      if (map) {
        map.remove();
      }
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, [mapMode]);

  // Mise à jour dynamique des marqueurs via map()
  useEffect(() => {
    if (mapMode !== 'leaflet' || !markersLayerRef.current) return;

    const layer = markersLayerRef.current;
    layer.clearLayers();

    stations.map((station) => {
      const isSelected = selectedStation?.id === station.id;
      const color = station.disponible ? '#10b981' : '#ef4444';
      const icon = L.divIcon({
        className: 'custom-ev-marker-wrapper',
        html: `<div class="ev-pin ${station.disponible ? 'available' : 'unavailable'} ${
          isSelected ? 'selected' : ''
        }" style="background:${color}">⚡</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      });

      const marker = L.marker([station.latitude, station.longitude], { icon });
      marker.bindTooltip(
        `<strong>${station.nom}</strong><br/>${station.ville} • ${station.puissanceKw} kW<br/>${
          station.disponible ? 'Disponible' : 'Indisponible'
        }`,
        { direction: 'top', offset: [0, -14] }
      );
      marker.on('click', () => {
        onSelectStation(station);
      });
      marker.addTo(layer);
      return marker;
    });
  }, [stations, selectedStation, mapMode, onSelectStation]);

  // Centrage doux sur la station sélectionnée
  useEffect(() => {
    if (
      mapMode === 'leaflet' &&
      mapInstanceRef.current &&
      selectedStation &&
      typeof mapInstanceRef.current.flyTo === 'function'
    ) {
      mapInstanceRef.current.flyTo(
        [selectedStation.latitude, selectedStation.longitude],
        Math.max(mapInstanceRef.current.getZoom(), 8),
        { duration: 0.6 }
      );
    }
  }, [selectedStation, mapMode]);

  return (
    <section className="map-module" aria-label="Module cartographique de Tunisie">
      <div className="module-header">
        <div className="module-title-group">
          <MapPin size={19} className="text-emerald" />
          <div>
            <h2>Module cartographique — Tunisie</h2>
            <p className="module-subtitle">
              Localisation interactive de {stations.length} borne
              {stations.length > 1 ? 's' : ''} sur le territoire tunisien
            </p>
          </div>
        </div>

        <div className="map-toolbar">
          <div className="legend-inline">
            <span className="legend-dot available" /> Disponible
            <span className="legend-dot unavailable" /> Indisponible
          </div>
          <div className="mode-switch" role="group" aria-label="Mode d'affichage de la carte">
            <button
              type="button"
              className={`mode-btn ${mapMode === 'leaflet' ? 'active' : ''}`}
              onClick={() => setMapMode('leaflet')}
            >
              <Layers size={14} /> Carte OSM
            </button>
            <button
              type="button"
              className={`mode-btn ${mapMode === 'svg' ? 'active' : ''}`}
              onClick={() => setMapMode('svg')}
            >
              <Compass size={14} /> Carte Tunisie
            </button>
          </div>
        </div>
      </div>

      <div className="map-layout">
        <div className="map-canvas-wrap" style={{ minHeight: `${height}px` }}>
          {mapMode === 'leaflet' ? (
            <div
              ref={mapContainerRef}
              className="leaflet-container-box"
              style={{ height: `${height}px` }}
            />
          ) : (
            <div className="svg-map-box" style={{ height: `${height}px` }}>
              <svg
                viewBox="0 0 400 500"
                className="tunisia-svg"
                role="img"
                aria-label="Carte schématique des bornes de recharge en Tunisie"
              >
                <defs>
                  <linearGradient id="seaGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#e0f2fe" />
                    <stop offset="100%" stopColor="#ecfeff" />
                  </linearGradient>
                  <linearGradient id="landGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0f172a" />
                    <stop offset="100%" stopColor="#1e3a5f" />
                  </linearGradient>
                </defs>
                <rect width="400" height="500" rx="16" fill="url(#seaGrad)" />
                {/* Silhouette stylisée de la Tunisie */}
                <path
                  d="M195,28 L235,34 L256,52 L268,68 L244,82 L252,102 L272,118 L278,150 L288,175 L292,202 L278,225 L270,248 L254,272 L245,292 L265,310 L295,320 L306,338 L292,356 L272,374 L256,408 L240,455 L218,476 L198,448 L184,405 L168,365 L145,328 L135,285 L126,232 L118,175 L126,118 L142,68 L168,42 Z"
                  fill="url(#landGrad)"
                  stroke="#10b981"
                  strokeWidth="2.5"
                />
                {/* Île de Djerba */}
                <ellipse
                  cx="296"
                  cy="315"
                  rx="13"
                  ry="9"
                  fill="url(#landGrad)"
                  stroke="#10b981"
                  strokeWidth="1.8"
                />
                <text x="292" y="88" className="svg-sea-label">
                  Mer Méditerranée
                </text>

                {/* Marqueurs générés dynamiquement via map() */}
                {stations.map((station) => {
                  const { x, y } = projectToSvg(
                    station.latitude,
                    station.longitude
                  );
                  const isSelected = selectedStation?.id === station.id;
                  const fill = station.disponible ? '#10b981' : '#ef4444';
                  return (
                    <g
                      key={station.id}
                      transform={`translate(${x}, ${y})`}
                      className="svg-marker-group"
                      onClick={() => onSelectStation(station)}
                    >
                      {isSelected && (
                        <circle
                          r="18"
                          fill={fill}
                          opacity="0.28"
                          className="pulse-ring"
                        />
                      )}
                      <circle
                        r={isSelected ? 11 : 8.5}
                        fill={fill}
                        stroke="#ffffff"
                        strokeWidth="2.2"
                      />
                      <text
                        x="13"
                        y="4"
                        className={`svg-city-label ${isSelected ? 'selected' : ''}`}
                      >
                        {station.ville}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </div>

        {/* Panneau latéral de la borne sélectionnée */}
        <aside className="map-side-panel">
          {selectedStation ? (
            <div className="selected-station-card">
              <div className="selected-card-top">
                <span
                  className={`status-pill ${
                    selectedStation.disponible ? 'available' : 'unavailable'
                  }`}
                >
                  {selectedStation.disponible ? 'Disponible' : 'Indisponible'}
                </span>
                <span className="operator-tag">{selectedStation.operateur}</span>
              </div>

              <h3>{selectedStation.nom}</h3>
              <p className="selected-location">
                <MapPin size={15} /> {selectedStation.ville} —{' '}
                {selectedStation.adresse}
              </p>

              <div className="selected-metrics">
                <div className="metric-box">
                  <Zap size={16} className="text-emerald" />
                  <div>
                    <strong>{selectedStation.puissanceKw} kW</strong>
                    <span>Puissance</span>
                  </div>
                </div>
                <div className="metric-box">
                  <span className="tnd-badge">TND</span>
                  <div>
                    <strong>{selectedStation.prixKwh.toFixed(2)} TND/kWh</strong>
                    <span>Tarif</span>
                  </div>
                </div>
              </div>

              <div className="connector-chips">
                {selectedStation.connecteurs.map((conn) => (
                  <span key={conn} className="connector-chip">
                    {conn}
                  </span>
                ))}
              </div>

              <div className="selected-meta-row">
                <span>
                  Points libres :{' '}
                  <strong>
                    {selectedStation.disponible
                      ? selectedStation.pointsLibres
                      : 0}{' '}
                    / {selectedStation.nombrePoints}
                  </strong>
                </span>
                <span>Horaires : {selectedStation.horaires}</span>
              </div>

              <div className="selected-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onOpenDetails(selectedStation)}
                >
                  <Info size={15} /> Caractéristiques
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onToggleAvailability(selectedStation.id)}
                >
                  <Power size={15} />{' '}
                  {selectedStation.disponible
                    ? 'Marquer occupée'
                    : 'Rendre disponible'}
                </button>
              </div>
            </div>
          ) : (
            <div className="empty-selection-box">
              <MapPin size={28} className="text-emerald" />
              <p>
                Cliquez sur une borne de la carte pour consulter ses
                informations en temps réel.
              </p>
            </div>
          )}

          {/* Mini-liste rapide générée via map() */}
          <div className="quick-station-list">
            <h4>Bornes affichées ({stations.length})</h4>
            <div className="quick-list-scroll">
              {stations.length === 0 ? (
                <p className="empty-hint">Aucune borne ne correspond aux filtres.</p>
              ) : (
                stations.map((station) => (
                  <button
                    key={station.id}
                    type="button"
                    className={`quick-station-item ${
                      selectedStation?.id === station.id ? 'active' : ''
                    }`}
                    onClick={() => onSelectStation(station)}
                  >
                    <span
                      className={`dot ${
                        station.disponible ? 'available' : 'unavailable'
                      }`}
                    />
                    <span className="quick-name">{station.nom}</span>
                    <span className="quick-power">{station.puissanceKw} kW</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
