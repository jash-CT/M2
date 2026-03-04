import { useEffect, useState } from 'react';
import { api } from '../api/client';
import styles from './PatientsPage.module.css';

type Patient = {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  mrn: string;
  email: string;
  phone: string;
  status: string;
};

export function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  const load = () => {
    api
      .get<Patient[]>('/patients')
      .then(setPatients)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  if (loading) return <div className={styles.loading}>Loading patients…</div>;
  if (error) return <div className={styles.error}>{error}</div>;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Patients</h1>
        <button type="button" className={styles.btnPrimary} onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'New patient'}
        </button>
      </div>
      {showForm && (
        <PatientForm
          onSuccess={() => {
            setShowForm(false);
            load();
          }}
          onCancel={() => setShowForm(false)}
        />
      )}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>MRN</th>
              <th>Name</th>
              <th>DOB</th>
              <th>Contact</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => (
              <tr key={p.id}>
                <td><code>{p.mrn}</code></td>
                <td>{p.firstName} {p.lastName}</td>
                <td>{p.dateOfBirth}</td>
                <td>{p.email} · {p.phone}</td>
                <td><span className={styles.badge}>{p.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PatientForm({
  onSuccess,
  onCancel,
}: {
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState('');
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: 'unknown',
    email: '',
    phone: '',
    addressLine1: '',
    city: '',
    state: '',
    zip: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setSubmitting(true);
    try {
      await api.post('/patients', form);
      onSuccess();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to create patient');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.formGrid}>
        <label>First name <input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required /></label>
        <label>Last name <input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required /></label>
        <label>DOB <input type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} required /></label>
        <label>Gender <input value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} /></label>
        <label>Email <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
        <label>Phone <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></label>
        <label className={styles.full}>Address <input value={form.addressLine1} onChange={(e) => setForm({ ...form, addressLine1: e.target.value })} /></label>
        <label>City <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></label>
        <label>State <input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} /></label>
        <label>ZIP <input value={form.zip} onChange={(e) => setForm({ ...form, zip: e.target.value })} /></label>
      </div>
      {err && <p className={styles.formError}>{err}</p>}
      <div className={styles.formActions}>
        <button type="button" onClick={onCancel}>Cancel</button>
        <button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save patient'}</button>
      </div>
    </form>
  );
}
