import { useEffect, useState } from 'react';
import { api } from '../api/client';
import styles from './ReportingPage.module.css';

type CensusRow = { status: string; count: string };
type ReferralRow = { status: string; count: string };
type ClaimRow = { status: string; count: string; totalamount: string };

export function ReportingPage() {
  const [census, setCensus] = useState<CensusRow[]>([]);
  const [referrals, setReferrals] = useState<ReferralRow[]>([]);
  const [claims, setClaims] = useState<ClaimRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get<CensusRow[]>('/clinical-reporting/patient-census'),
      api.get<ReferralRow[]>('/clinical-reporting/referral-summary'),
      api.get<ClaimRow[]>('/clinical-reporting/claims-summary'),
    ])
      .then(([c, r, cl]) => {
        setCensus(c);
        setReferrals(r);
        setClaims(cl);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className={styles.loading}>Loading reports…</div>;
  if (error) return <div className={styles.error}>{error}</div>;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Clinical Reporting</h1>
      <div className={styles.grid}>
        <section className={styles.card}>
          <h2>Patient census by status</h2>
          <table className={styles.miniTable}>
            <thead>
              <tr>
                <th>Status</th>
                <th>Count</th>
              </tr>
            </thead>
            <tbody>
              {census.map((row) => (
                <tr key={row.status}>
                  <td>{row.status}</td>
                  <td>{row.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className={styles.card}>
          <h2>Referrals by status</h2>
          <table className={styles.miniTable}>
            <thead>
              <tr>
                <th>Status</th>
                <th>Count</th>
              </tr>
            </thead>
            <tbody>
              {referrals.map((row) => (
                <tr key={row.status}>
                  <td>{row.status}</td>
                  <td>{row.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className={styles.card}>
          <h2>Claims by status</h2>
          <table className={styles.miniTable}>
            <thead>
              <tr>
                <th>Status</th>
                <th>Count</th>
                <th>Total amount</th>
              </tr>
            </thead>
            <tbody>
              {claims.map((row) => (
                <tr key={row.status}>
                  <td>{row.status}</td>
                  <td>{row.count}</td>
                  <td>${Number(row.totalamount || 0).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
