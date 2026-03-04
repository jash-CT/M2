import { useEffect, useState } from 'react';
import { api } from '../api/client';
import styles from './DashboardPage.module.css';

type Dashboard = {
  patients: { total: number; intakePending: number; active: number };
  appointments: { total: number; upcoming: number; completedToday: number };
  referrals: { total: number; pending: number; completed: number };
  billing: { claimsSubmitted: number; claimsPaid: number; totalRevenue: number };
};

export function DashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<Dashboard>('/clinical-reporting/dashboard')
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className={styles.loading}>Loading dashboard…</div>;
  if (error) return <div className={styles.error}>{error}</div>;
  if (!data) return null;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Dashboard</h1>
      <div className={styles.grid}>
        <section className={styles.card}>
          <h2>Patients</h2>
          <p><strong>{data.patients.total}</strong> total</p>
          <p>{data.patients.intakePending} intake pending</p>
          <p>{data.patients.active} active</p>
        </section>
        <section className={styles.card}>
          <h2>Appointments</h2>
          <p><strong>{data.appointments.upcoming}</strong> upcoming</p>
          <p>{data.appointments.completedToday} completed today</p>
          <p>{data.appointments.total} in period</p>
        </section>
        <section className={styles.card}>
          <h2>Referrals</h2>
          <p><strong>{data.referrals.pending}</strong> pending</p>
          <p>{data.referrals.completed} completed</p>
          <p>{data.referrals.total} total in period</p>
        </section>
        <section className={styles.card}>
          <h2>Billing</h2>
          <p><strong>{data.billing.claimsPaid}</strong> claims paid</p>
          <p>{data.billing.claimsSubmitted} submitted</p>
          <p>Revenue: ${Number(data.billing.totalRevenue).toLocaleString()}</p>
        </section>
      </div>
    </div>
  );
}
