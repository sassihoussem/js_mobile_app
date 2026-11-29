import { BarChart3, Code2, Cpu, Gauge, MapPin, PlugZap } from 'lucide-react';

/**
 * Module statistique : visualise les indicateurs du réseau calculés avec reduce()
 * et rend les séries graphiques via map().
 */
export default function StatisticsModule({ stats }) {
  const maxCityPower = Math.max(
    1,
    ...stats.repartitionParVille.map((v) => v.puissanceKw)
  );
  const maxConnectorCount = Math.max(
    1,
    ...stats.repartitionParConnecteur.map((c) => c.count)
  );

  return (
    <section className="stats-module" aria-label="Module statistique">
      <div className="module-header">
        <div className="module-title-group">
          <BarChart3 size={19} className="text-emerald" />
          <div>
            <h2>Module statistique du réseau</h2>
            <p className="module-subtitle">
              Indicateurs calculés automatiquement en temps réel via{' '}
              <code>Array.prototype.reduce()</code>
            </p>
          </div>
        </div>
      </div>

      {/* Cartes de synthèse */}
      <div className="stats-summary-grid">
        <div className="stat-box">
          <Gauge size={20} className="text-emerald" />
          <div>
            <span className="stat-box-label">Taux de disponibilité</span>
            <strong className="stat-box-value">{stats.tauxDisponibilite}%</strong>
            <span className="stat-box-sub">
              {stats.bornesDisponibles} actives / {stats.bornesIndisponibles} hors
              ligne
            </span>
          </div>
        </div>

        <div className="stat-box">
          <Cpu size={20} className="text-emerald" />
          <div>
            <span className="stat-box-label">Points de charge libres</span>
            <strong className="stat-box-value">
              {stats.pointsLibresTotal} / {stats.totalPointsCharge}
            </strong>
            <span className="stat-box-sub">Prises utilisables immédiatement</span>
          </div>
        </div>

        <div className="stat-box">
          <PlugZap size={20} className="text-emerald" />
          <div>
            <span className="stat-box-label">Fourchette tarifaire</span>
            <strong className="stat-box-value">
              {stats.prixMinKwh.toFixed(2)} - {stats.prixMaxKwh.toFixed(2)} TND
            </strong>
            <span className="stat-box-sub">
              Moyenne réseau : {stats.prixMoyenKwh.toFixed(2)} TND/kWh
            </span>
          </div>
        </div>
      </div>

      <div className="stats-charts-grid">
        {/* Répartition par ville */}
        <article className="chart-card">
          <h3>
            <MapPin size={16} className="text-emerald" /> Puissance et bornes par
            ville
          </h3>
          <div className="bar-list">
            {stats.repartitionParVille.map((item) => {
              const pct = Math.round((item.puissanceKw / maxCityPower) * 100);
              return (
                <div key={item.ville} className="bar-row">
                  <div className="bar-row-top">
                    <span className="bar-label">
                      {item.ville}{' '}
                      <small>
                        ({item.disponibles}/{item.total} disp.)
                      </small>
                    </span>
                    <span className="bar-value">{item.puissanceKw} kW</span>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        {/* Répartition par tranche de puissance & connecteur */}
        <div className="chart-stack">
          <article className="chart-card">
            <h3>Répartition par niveau de puissance</h3>
            <div className="power-dist-list">
              {stats.repartitionParPuissance.map((tier) => {
                const pct =
                  stats.totalBornes > 0
                    ? Math.round((tier.count / stats.totalBornes) * 100)
                    : 0;
                return (
                  <div key={tier.categorie} className="bar-row">
                    <div className="bar-row-top">
                      <span className="bar-label">{tier.categorie}</span>
                      <span className="bar-value">
                        {tier.count} borne{tier.count > 1 ? 's' : ''} ({pct}%)
                      </span>
                    </div>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{ width: `${pct}%`, background: tier.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </article>

          <article className="chart-card">
            <h3>Connecteurs disponibles sur le réseau</h3>
            <div className="bar-list">
              {stats.repartitionParConnecteur.map((conn) => {
                const pct = Math.round((conn.count / maxConnectorCount) * 100);
                return (
                  <div key={conn.type} className="bar-row">
                    <div className="bar-row-top">
                      <span className="bar-label">{conn.type}</span>
                      <span className="bar-value">
                        {conn.count} station{conn.count > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="bar-track">
                      <div
                        className="bar-fill bar-fill-dark"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </article>
        </div>
      </div>

      {/* Bloc technique JavaScript map / filter / reduce */}
      <article className="tech-highlight-card">
        <div className="tech-highlight-head">
          <Code2 size={18} className="text-emerald" />
          <h3>Pipeline JavaScript fonctionnel</h3>
        </div>
        <div className="tech-pills-grid">
          <div className="tech-pill-box">
            <code>filter()</code>
            <p>
              Filtre en direct par nom, ville, disponibilité et puissance
              minimale.
            </p>
          </div>
          <div className="tech-pill-box">
            <code>reduce()</code>
            <p>
              Calcule la puissance totale ({stats.puissanceTotaleKw} kW), le
              prix moyen ({stats.prixMoyenKwh.toFixed(2)} TND) et les agrégats
              par ville.
            </p>
          </div>
          <div className="tech-pill-box">
            <code>map()</code>
            <p>
              Génère les fiches de bornes, les marqueurs cartographiques et les
              barres de statistiques.
            </p>
          </div>
        </div>
      </article>
    </section>
  );
}
