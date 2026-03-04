import { useEffect, useState } from 'react';
import { api } from '../api/client';
import styles from './EhrPage.module.css';

type Connection = {
  id: string;
  name: string;
  vendor: string;
  baseUrl: string;
  isActive: boolean;
  lastSyncAt: string | null;
};

export function EhrPage() {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<Connection[]>('/ehr/connections')
      .then(setConnections)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className={styles.loading}>Loading EHR connections…</div>;
  if (error) return <div className={styles.error}>{error}</div>;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>EHR integrations</h1>
      <p className={styles.subtitle}>
        Configure connections to Epic, Cerner, Athena, or custom FHIR endpoints. Sync and fetch are available via API.
      </p>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Vendor</th>
              <th>Base URL</th>
              <th>Active</th>
              <th>Last sync</th>
            </tr>
          </thead>
          <tbody>
            {connections.length === 0 ? (
              <tr>
                <td colSpan={5} className={styles.empty}>
                  No EHR connections yet. Add one via API <code>POST /ehr/connections</code>.
                </td>
              </tr>
            ) : (
              connections.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td><span className={styles.badge}>{c.vendor}</span></td>
                  <td><code className={styles.url}>{c.baseUrl}</code></td>
                  <td>{c.isActive ? 'Yes' : 'No'}</td>
                  <td>{c.lastSyncAt ? new Date(c.lastSyncAt).toLocaleString() : '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
