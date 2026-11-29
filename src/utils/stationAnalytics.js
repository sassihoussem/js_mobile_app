/**
 * Utilitaires d'analyse, de filtrage et de calcul statistique pour EV Tunisia.
 * Exploite les méthodes JavaScript filter(), reduce() et map().
 */

/**
 * Filtre les bornes de recharge selon la recherche textuelle, la disponibilité,
 * la puissance minimale, la ville et le type de connecteur.
 * Utilise Array.prototype.filter().
 */
export function filterStations(stations, filters = {}) {
  const {
    search = '',
    availability = 'toutes',
    minPower = 0,
    city = 'toutes',
    connector = 'tous',
  } = filters;

  const normalizedQuery = search.trim().toLowerCase();

  return stations.filter((station) => {
    const matchesSearch =
      normalizedQuery === '' ||
      station.nom.toLowerCase().includes(normalizedQuery) ||
      station.ville.toLowerCase().includes(normalizedQuery) ||
      station.gouvernorat.toLowerCase().includes(normalizedQuery) ||
      station.adresse.toLowerCase().includes(normalizedQuery);

    const matchesAvailability =
      availability === 'toutes' ||
      (availability === 'disponibles' && station.disponible) ||
      (availability === 'indisponibles' && !station.disponible);

    const matchesPower = station.puissanceKw >= Number(minPower || 0);

    const matchesCity = city === 'toutes' || station.ville === city;

    const matchesConnector =
      connector === 'tous' || station.connecteurs.includes(connector);

    return (
      matchesSearch &&
      matchesAvailability &&
      matchesPower &&
      matchesCity &&
      matchesConnector
    );
  });
}

/**
 * Calcule automatiquement les indicateurs statistiques du réseau via Array.prototype.reduce()
 * et formate les répartitions via Array.prototype.map().
 */
export function computeNetworkStats(stations) {
  if (!stations || stations.length === 0) {
    return {
      totalBornes: 0,
      bornesDisponibles: 0,
      bornesIndisponibles: 0,
      tauxDisponibilite: 0,
      puissanceTotaleKw: 0,
      puissanceMoyenneKw: 0,
      prixMoyenKwh: 0,
      prixMinKwh: 0,
      prixMaxKwh: 0,
      totalPointsCharge: 0,
      pointsLibresTotal: 0,
      repartitionParVille: [],
      repartitionParPuissance: [
        { categorie: 'Normale (<= 22 kW)', count: 0, color: '#3b82f6' },
        { categorie: 'Rapide (23 - 99 kW)', count: 0, color: '#10b981' },
        { categorie: 'Ultra-rapide (>= 100 kW)', count: 0, color: '#059669' },
      ],
      repartitionParConnecteur: [],
    };
  }

  const summary = stations.reduce(
    (acc, station) => {
      acc.totalBornes += 1;
      if (station.disponible) {
        acc.bornesDisponibles += 1;
      } else {
        acc.bornesIndisponibles += 1;
      }

      acc.puissanceTotaleKw += station.puissanceKw;
      acc.sommePrix += station.prixKwh;
      acc.prixMinKwh = Math.min(acc.prixMinKwh, station.prixKwh);
      acc.prixMaxKwh = Math.max(acc.prixMaxKwh, station.prixKwh);
      acc.totalPointsCharge += station.nombrePoints;
      acc.pointsLibresTotal += station.disponible ? station.pointsLibres : 0;

      // Agrégation par ville
      if (!acc.parVille[station.ville]) {
        acc.parVille[station.ville] = {
          ville: station.ville,
          total: 0,
          disponibles: 0,
          puissanceKw: 0,
        };
      }
      acc.parVille[station.ville].total += 1;
      acc.parVille[station.ville].disponibles += station.disponible ? 1 : 0;
      acc.parVille[station.ville].puissanceKw += station.puissanceKw;

      // Agrégation par tranche de puissance
      if (station.puissanceKw <= 22) {
        acc.parPuissance.normale += 1;
      } else if (station.puissanceKw < 100) {
        acc.parPuissance.rapide += 1;
      } else {
        acc.parPuissance.ultra += 1;
      }

      // Agrégation par type de connecteur
      station.connecteurs.reduce((connAcc, conn) => {
        connAcc[conn] = (connAcc[conn] || 0) + 1;
        return connAcc;
      }, acc.parConnecteur);

      return acc;
    },
    {
      totalBornes: 0,
      bornesDisponibles: 0,
      bornesIndisponibles: 0,
      puissanceTotaleKw: 0,
      sommePrix: 0,
      prixMinKwh: Infinity,
      prixMaxKwh: -Infinity,
      totalPointsCharge: 0,
      pointsLibresTotal: 0,
      parVille: {},
      parPuissance: { normale: 0, rapide: 0, ultra: 0 },
      parConnecteur: {},
    }
  );

  const repartitionParVille = Object.values(summary.parVille)
    .map((item) => ({
      ...item,
      tauxDisponibilite: Math.round((item.disponibles / item.total) * 100),
    }))
    .sort((a, b) => b.puissanceKw - a.puissanceKw || b.total - a.total);

  const repartitionParConnecteur = Object.entries(summary.parConnecteur)
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count);

  return {
    totalBornes: summary.totalBornes,
    bornesDisponibles: summary.bornesDisponibles,
    bornesIndisponibles: summary.bornesIndisponibles,
    tauxDisponibilite: Math.round(
      (summary.bornesDisponibles / summary.totalBornes) * 100
    ),
    puissanceTotaleKw: summary.puissanceTotaleKw,
    puissanceMoyenneKw: Math.round(summary.puissanceTotaleKw / summary.totalBornes),
    prixMoyenKwh: Number((summary.sommePrix / summary.totalBornes).toFixed(2)),
    prixMinKwh: Number(summary.prixMinKwh.toFixed(2)),
    prixMaxKwh: Number(summary.prixMaxKwh.toFixed(2)),
    totalPointsCharge: summary.totalPointsCharge,
    pointsLibresTotal: summary.pointsLibresTotal,
    repartitionParVille,
    repartitionParPuissance: [
      {
        categorie: 'Normale (<= 22 kW)',
        count: summary.parPuissance.normale,
        color: '#3b82f6',
      },
      {
        categorie: 'Rapide (23 - 99 kW)',
        count: summary.parPuissance.rapide,
        color: '#10b981',
      },
      {
        categorie: 'Ultra-rapide (>= 100 kW)',
        count: summary.parPuissance.ultra,
        color: '#047857',
      },
    ],
    repartitionParConnecteur,
  };
}

/**
 * Extrait la liste triée des villes uniques via map() + reduce().
 */
export function getUniqueCities(stations) {
  return stations
    .map((s) => s.ville)
    .reduce((acc, ville) => (acc.includes(ville) ? acc : [...acc, ville]), [])
    .sort((a, b) => a.localeCompare(b, 'fr'));
}

/**
 * Extrait la liste triée des connecteurs uniques via reduce().
 */
export function getUniqueConnectors(stations) {
  return stations
    .reduce((acc, station) => {
      station.connecteurs.forEach((conn) => {
        if (!acc.includes(conn)) {
          acc.push(conn);
        }
      });
      return acc;
    }, [])
    .sort((a, b) => a.localeCompare(b, 'fr'));
}
