import { useEffect, useState } from 'react';
import { api } from '../api/client';
import styles from './BillingPage.module.css';

type Claim = {
  id: string;
  patientId: string;
  providerId: string;
  dateOfService: string;
  amount: string;
  status: string;
  cptCode: string | null;
  paidAmount: string | null;
  paidAt: string | null;
  patient?: { firstName: string; lastName: string; mrn: string };
};

export function BillingPage() {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<Claim[]>('/billing/claims')
      .then(setClaims)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className={styles.loading}>Loading claims…</div>;
  if (error) return <div className={styles.error}>{error}</div>;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Billing &amp; Claims</h1>
      <p className={styles.subtitle}>Insurance eligibility can be checked per patient via API; claims list below.</p>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Patient</th>
              <th>Date of service</th>
              <th>Amount</th>
              <th>CPT</th>
              <th>Status</th>
              <th>Paid</th>
            </tr>
          </thead>
          <tbody>
            {claims.map((c) => (
              <tr key={c.id}>
                <td>
                  {c.patient
                    ? `${c.patient.firstName} ${c.patient.lastName}`
                    : c.patientId}
                </td>
                <td>{c.dateOfService}</td>
                <td>${Number(c.amount).toLocaleString()}</td>
                <td>{c.cptCode || '—'}</td>
                <td><span className={styles.badge}>{c.status}</span></td>
                <td>
                  {c.paidAmount != null
                    ? `$${Number(c.paidAmount).toLocaleString()} ${c.paidAt ? new Date(c.paidAt).toLocaleDateString() : ''}`
                    : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
