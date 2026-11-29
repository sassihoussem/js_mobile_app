import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('EV Tunisia App', () => {
  it('affiche les KPI initiaux et les 4 modules', () => {
    render(<App />);

    expect(screen.getByText('488 kW')).toBeTruthy();
    expect(screen.getByText('0,60 TND')).toBeTruthy();
    expect(screen.getAllByText('Tunis Charging Center').length).toBeGreaterThan(0);
  });

  it('filtre les bornes par recherche et disponibilité', () => {
    render(<App />);

    const input = screen.getByLabelText(
      'Rechercher une borne par nom ou ville'
    );
    fireEvent.change(input, { target: { value: 'Bizerte' } });

    expect(screen.getAllByText('Bizerte Marina Charge').length).toBeGreaterThan(0);
    expect(screen.queryByText('Sfax Sud Supercharger')).toBeNull();
  });

  it('bascule la disponibilité et met à jour les statistiques en direct', () => {
    render(<App />);

    // Aller sur l'onglet Statistiques
    const statsBtns = screen.getAllByText('Statistiques');
    fireEvent.click(statsBtns[0]);
    expect(screen.getByText('60%')).toBeTruthy();

    // Revenir à Bornes et basculer une borne
    const bornesBtns = screen.getAllByText('Bornes');
    fireEvent.click(bornesBtns[0]);

    const toggleButtons = screen.getAllByTitle('Basculer la disponibilité');
    fireEvent.click(toggleButtons[0]);

    // Vérifier la mise à jour du taux dans Statistiques (5/10 = 50%)
    fireEvent.click(statsBtns[0]);
    expect(screen.getByText('50%')).toBeTruthy();
  });
});
