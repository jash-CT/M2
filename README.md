# Healthcare Coordination System

Production-ready healthcare coordination platform: **patient intake**, **EHR integrations**, **referral management**, **scheduling** across providers, **billing & insurance eligibility**, and **clinical reporting**.

## Stack

- **Backend:** NestJS (TypeScript), PostgreSQL, TypeORM, JWT auth, Swagger
- **Frontend:** React 18, TypeScript, Vite, React Router
- **Security:** Role-based access, audit logging (HIPAA-aware), encrypted secrets in config

## Features

| Area | Capabilities |
|------|---------------|
| **Patient intake** | Create patient, MRN auto-generation, intake form completion, status workflow |
| **EHR** | Connection config (Epic, Cerner, Athena, custom FHIR), sync logging, fetch placeholder for FHIR |
| **Referrals** | Create/update referrals, priority & status, link to patients & providers |
| **Scheduling** | Appointments with conflict checks, availability by provider, status lifecycle |
| **Billing** | Claims CRUD, insurance eligibility checks & history |
| **Clinical reporting** | Dashboard metrics, patient census, referral summary, claims summary |
| **Audit** | Logs for key actions (who, what, when, IP) for compliance |

## Quick start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+

### 1. Database

```bash
createdb healthcare_coordination
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your DB and JWT_SECRET
npm install
npm run build
npm run start
```

API: `http://localhost:3000/api`  
Swagger: `http://localhost:3000/docs`

### 3. Create first user

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"SecurePass123","firstName":"Admin","lastName":"User","role":"admin"}'
```

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
```

App: `http://localhost:5173`  
Log in with the user you created.

### 5. Run both (from repo root)

```bash
npm run install:all
npm run dev
```

Backend runs on port 3000, frontend on 5173 with proxy to `/api`.

## Project layout

```
backend/
  src/
    auth/           # JWT, login, register, roles
    audit/          # Audit log entity & service
    patient/        # Patient intake & CRUD
    ehr/            # EHR connections & sync
    referral/       # Referral management
    scheduling/     # Appointments & availability
    billing/        # Claims & insurance eligibility
    clinical-reporting/  # Dashboard & reports
frontend/
  src/
    auth/           # Auth context & login
    api/            # API client (Bearer token)
    layout/         # Sidebar layout
    pages/          # Dashboard, Patients, Referrals, Scheduling, Billing, Reporting, EHR
```

## API overview

- `POST /api/auth/login` — Login (email, password)
- `POST /api/auth/register` — Register user (admin or seed only in prod)
- `GET /api/auth/me` — Current user (Bearer)
- `GET|POST|PATCH /api/patients` — Patient intake & list
- `POST /api/patients/:id/intake/complete` — Complete intake
- `GET|POST|PATCH /api/ehr/connections` — EHR connections
- `POST /api/ehr/sync` — Record sync
- `GET|POST|PATCH /api/referrals` — Referrals
- `GET|POST|PATCH /api/appointments` — Scheduling
- `GET /api/appointments/availability` — Provider availability
- `GET|POST|PATCH /api/billing/claims` — Claims
- `POST /api/billing/eligibility` — Check eligibility
- `GET /api/billing/eligibility/:patientId` — Eligibility history
- `GET /api/clinical-reporting/dashboard` — Dashboard metrics
- `GET /api/clinical-reporting/patient-census` — Census
- `GET /api/clinical-reporting/referral-summary` — Referral summary
- `GET /api/clinical-reporting/claims-summary` — Claims summary
- `GET /api/audit/logs` — Audit logs (Bearer)

## Production notes

- Set `NODE_ENV=production`, use a strong `JWT_SECRET`, and disable `synchronize` (use migrations).
- Store EHR client secrets encrypted; use a secrets manager.
- Enforce HTTPS and restrict CORS.
- Consider FHIR R4 client for real EHR reads/writes (e.g. Patient, Appointment, Claim).
- Integrate with a real eligibility API (e.g. X12 270/271 or payer APIs) for insurance checks.
- Add rate limiting and input sanitization; keep dependencies updated.

## License

MIT
