import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import styles from './Layout.module.css';

const nav = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/patients', label: 'Patients' },
  { to: '/referrals', label: 'Referrals' },
  { to: '/appointments', label: 'Scheduling' },
  { to: '/billing', label: 'Billing' },
  { to: '/reporting', label: 'Reporting' },
  { to: '/ehr', label: 'EHR' },
];

export function Layout() {
  const { logout } = useAuth();
  return (
    <div className={styles.wrapper}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>Healthcare Coordination</div>
        <nav className={styles.nav}>
          {nav.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => (isActive ? styles.navItemActive : styles.navItem)}
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <button type="button" className={styles.logout} onClick={logout}>
          Sign out
        </button>
      </aside>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
