import { NavLink, Outlet } from 'react-router-dom';
import { apiMode } from '../api/client';

const NAV = [
  { to: '/', label: 'Accounts', end: true },
  { to: '/payments/new', label: 'Make a payment', end: false },
  { to: '/payments', label: 'Payments', end: true },
  { to: '/statements', label: 'Statements', end: false },
];

export function Layout() {
  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            A
          </span>
          <span>
            Aurenor <strong>Business Banking</strong>
          </span>
        </div>
        <nav aria-label="Main">
          <ul className="nav">
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.end} className={({ isActive }) => (isActive ? 'active' : undefined)}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="customer">
          <span>Brightwater Orchard Supply Co</span>
          {apiMode === 'mock' && <span className="badge badge-neutral">Demo data</span>}
        </div>
      </header>
      <main id="main" className="content">
        <Outlet />
      </main>
      <footer className="footer">
        Aurenor Bank, N.A. is a fictional bank. All data shown is synthetic.
      </footer>
    </div>
  );
}
