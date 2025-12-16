import type { PropsWithChildren } from 'react'
import { NavLink } from 'react-router-dom'

const navItems = [
  { to: '/', label: 'Дашборд', emoji: '📍' },
  { to: '/?view=map', label: 'Мапи та маршрути', emoji: '🗺️' },
]

export const MainLayout = ({ children }: PropsWithChildren) => (
  <div className="app-shell">
    <aside className="app-sidebar">
      <div>
        <p className="sidebar-eyebrow">Collective planning</p>
        <h1 className="sidebar-title">Travel Fusion</h1>
        <p className="sidebar-subtitle">Колективне планування подорожей</p>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            end={item.to === '/'}
          >
            <span>{item.emoji}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-card">
        <p className="sidebar-card-title">Запроси команду</p>
        <p className="sidebar-card-text">
          Надішли посилання на подорож і дозволь друзям голосувати за точки маршруту в реальному
          часі.
        </p>
        <div className="sidebar-card-badge">Live sync</div>
      </div>
    </aside>
    <main className="app-content">{children}</main>
  </div>
)

