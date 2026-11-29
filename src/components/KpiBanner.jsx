import { BatteryCharging, CheckCircle2, Coins, Zap } from 'lucide-react';

/**
 * Affiche les 4 indicateurs clés du réseau EV Tunisia calculés automatiquement via reduce().
 */
export default function KpiBanner({ stats }) {
  const kpis = [
    {
      id: 'total',
      label: 'Bornes en Tunisie',
      value: `${stats.totalBornes}`,
      sub: `${stats.totalPointsCharge} points de charge`,
      icon: BatteryCharging,
      accent: 'emerald',
    },
    {
      id: 'power',
      label: 'Puissance totale',
      value: `${stats.puissanceTotaleKw} kW`,
      sub: `Moyenne ${stats.puissanceMoyenneKw} kW / borne`,
      icon: Zap,
      accent: 'teal',
    },
    {
      id: 'available',
      label: 'Bornes disponibles',
      value: `${stats.bornesDisponibles}`,
      sub: `${stats.tauxDisponibilite}% du réseau actif`,
      icon: CheckCircle2,
      accent: 'green',
    },
    {
      id: 'price',
      label: 'Prix moyen par kWh',
      value: `${stats.prixMoyenKwh.toFixed(2).replace('.', ',')} TND`,
      sub: `De ${stats.prixMinKwh.toFixed(2)} à ${stats.prixMaxKwh.toFixed(2)} TND`,
      icon: Coins,
      accent: 'slate',
    },
  ];

  return (
    <section className="kpi-grid" aria-label="Indicateurs clés du réseau">
      {kpis.map((item) => {
        const Icon = item.icon;
        return (
          <article key={item.id} className={`kpi-card kpi-${item.accent}`}>
            <div className="kpi-icon-wrap">
              <Icon size={22} />
            </div>
            <div className="kpi-content">
              <span className="kpi-value">{item.value}</span>
              <span className="kpi-label">{item.label}</span>
              <span className="kpi-sub">{item.sub}</span>
            </div>
          </article>
        );
      })}
    </section>
  );
}
