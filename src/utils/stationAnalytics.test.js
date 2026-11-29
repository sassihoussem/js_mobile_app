import { describe, expect, it } from 'vitest';
import { INITIAL_STATIONS } from '../data/stations';
import {
  computeNetworkStats,
  filterStations,
  getUniqueCities,
  getUniqueConnectors,
} from './stationAnalytics';

describe('stationAnalytics (filter, reduce, map)', () => {
  it('calcule les indicateurs initiaux via reduce()', () => {
    const stats = computeNetworkStats(INITIAL_STATIONS);

    expect(stats.totalBornes).toBe(10);
    expect(stats.bornesDisponibles).toBe(6);
    expect(stats.bornesIndisponibles).toBe(4);
    expect(stats.tauxDisponibilite).toBe(60);
    expect(stats.puissanceTotaleKw).toBe(488);
    expect(stats.prixMoyenKwh).toBe(0.6);
    expect(stats.repartitionParVille.length).toBeGreaterThanOrEqual(8);
  });

  it('gère une liste vide sans erreur', () => {
    const stats = computeNetworkStats([]);
    expect(stats.totalBornes).toBe(0);
    expect(stats.puissanceTotaleKw).toBe(0);
    expect(stats.prixMoyenKwh).toBe(0);
  });

  it('filtre par nom ou ville via filter()', () => {
    const byCity = filterStations(INITIAL_STATIONS, { search: 'sousse' });
    expect(byCity).toHaveLength(1);
    expect(byCity[0].nom).toBe('Sousse Pearl Hub');

    const byTunis = filterStations(INITIAL_STATIONS, { search: 'Tunis' });
    expect(byTunis).toHaveLength(2);
  });

  it('filtre par disponibilité et puissance minimale', () => {
    const disponibles = filterStations(INITIAL_STATIONS, {
      availability: 'disponibles',
    });
    expect(disponibles).toHaveLength(6);
    expect(disponibles.every((s) => s.disponible)).toBe(true);

    const fast = filterStations(INITIAL_STATIONS, { minPower: 100 });
    expect(fast).toHaveLength(2);
    expect(fast.every((s) => s.puissanceKw >= 100)).toBe(true);
  });

  it('extrait les villes et connecteurs uniques', () => {
    const cities = getUniqueCities(INITIAL_STATIONS);
    expect(cities).toContain('Tunis');
    expect(cities).toContain('Bizerte');
    expect(cities).toContain('Sfax');

    const connectors = getUniqueConnectors(INITIAL_STATIONS);
    expect(connectors).toEqual(['CCS2', 'CHAdeMO', 'Type 2']);
  });
});
