import { useEffect, useState } from 'react';
import { api } from '../api/client';
import styles from './ReferralsPage.module.css';

type Referral = {
  id: string;
  patientId: string;
  referringProviderId: string;
  referredToProviderId: string;
  reason: string | null;
  status: string;
  priority: string;
  dueDate: string | null;
  patient?: { firstName: string; lastName: string; mrn: string };
};

export function ReferralsPage() {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<Referral[]>('/referrals')
      .then(setReferrals)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className={styles.loading}>Loading referrals…</div>;
  if (error) return <div className={styles.error}>{error}</div>;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Referrals</h1>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Patient</th>
              <th>Reason</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Due date</th>
            </tr>
          </thead>
          <tbody>
            {referrals.map((r) => (
              <tr key={r.id}>
                <td>
                  {r.patient
                    ? `${r.patient.firstName} ${r.patient.lastName} (${r.patient.mrn})`
                    : r.patientId}
                </td>
                <td>{r.reason || '—'}</td>
                <td><span className={styles.badge}>{r.priority}</span></td>
                <td>{r.status}</td>
                <td>{r.dueDate || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
