import { BarChart3, BatteryCharging, Home, Map, Plus, Zap } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'accueil', label: 'Accueil', icon: Home },
  { id: 'carte', label: 'Carte', icon: Map },
  { id: 'bornes', label: 'Bornes', icon: BatteryCharging },
  { id: 'statistiques', label: 'Statistiques', icon: BarChart3 },
];

/**
 * Barre de navigation principale (desktop) et barre inférieure (mobile).
 */
export default function Navbar({ activeTab, onChangeTab, onOpenAddModal }) {
  return (
    <>
      <header className="top-navbar">
        <div className="navbar-inner">
          <button
            type="button"
            className="brand-btn"
            onClick={() => onChangeTab('accueil')}
          >
            <div className="brand-logo">
              <Zap size={20} />
            </div>
            <div className="brand-text">
              <span className="brand-name">EV Tunisia</span>
              <span className="brand-tagline">
                Localisez • Trouvez • Rechargez
              </span>
            </div>
          </button>

          <nav className="desktop-nav" aria-label="Navigation principale">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-tab ${activeTab === item.id ? 'active' : ''}`}
                  onClick={() => onChangeTab(item.id)}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            className="btn-primary nav-add-btn"
            onClick={onOpenAddModal}
          >
            <Plus size={16} /> Nouvelle borne
          </button>
        </div>
      </header>

      <nav className="mobile-bottom-nav" aria-label="Navigation mobile">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              className={`mobile-nav-item ${
                activeTab === item.id ? 'active' : ''
              }`}
              onClick={() => onChangeTab(item.id)}
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
