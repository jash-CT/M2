import { useEffect, useState } from 'react';
import { api } from '../api/client';
import styles from './AppointmentsPage.module.css';

type Appointment = {
  id: string;
  patientId: string;
  providerId: string;
  startAt: string;
  endAt: string;
  status: string;
  appointmentType: string | null;
  patient?: { firstName: string; lastName: string; mrn: string };
};

export function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<Appointment[]>('/appointments')
      .then(setAppointments)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className={styles.loading}>Loading appointments…</div>;
  if (error) return <div className={styles.error}>{error}</div>;

  const formatDt = (s: string) => new Date(s).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' });

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Scheduling</h1>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Patient</th>
              <th>Start</th>
              <th>End</th>
              <th>Type</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((a) => (
              <tr key={a.id}>
                <td>
                  {a.patient
                    ? `${a.patient.firstName} ${a.patient.lastName}`
                    : a.patientId}
                </td>
                <td>{formatDt(a.startAt)}</td>
                <td>{formatDt(a.endAt)}</td>
                <td>{a.appointmentType || '—'}</td>
                <td><span className={styles.badge}>{a.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
