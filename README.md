# MediMetrics – Hospital Operations Analytics

A full-stack **MERN** application for analyzing hospital resources and operational efficiency.

## Features

- **Patient Admission Trends** – Daily admission charts over selectable time ranges
- **Doctor Availability Analytics** – By specialization & department, with toggle
- **Bed Occupancy Reports** – Real-time status by department and bed type
- **Department-wise Performance** – Patients, doctors, beds & occupancy comparison
- **Admit Patient** – Full form with department, doctor, available bed assignment
- **Discharge Patient** – One-click discharge that frees the assigned bed
- **CSV Export** – Download filtered patient list as CSV
- Dashboard with key KPIs and demographic breakdowns
- JWT authentication
- Seed data with realistic Indian hospital names & data

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 18 + Vite + Recharts + Lucide |
| Backend   | Node.js + Express                   |
| Database  | MongoDB + Mongoose                 |
| Auth      | JWT + bcrypt                        |

## Project Structure

```
MediMetrics/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/seed.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
└── README.md
```

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB running locally (or MongoDB Atlas URI)

### 1. Backend

```bash
cd backend
cp .env.example .env          # edit MONGO_URI if needed
npm install
npm run seed                  # populate sample data
npm run dev                   # starts on http://localhost:5001
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                   # starts on http://localhost:5173
```

Open **http://localhost:5173**

### Login Credentials

```
Email:    admin@medimetrics.com
Password: admin123
```

## API Endpoints

| Method | Endpoint                          | Description                    |
|--------|-----------------------------------|--------------------------------|
| POST   | /api/auth/login                   | Login                          |
| GET    | /api/analytics/dashboard          | KPI summary                    |
| GET    | /api/analytics/admissions         | Admission trends               |
| GET    | /api/analytics/doctors            | Doctor availability            |
| GET    | /api/analytics/beds               | Bed occupancy                  |
| GET    | /api/analytics/departments        | Dept performance               |
| GET    | /api/patients                     | List patients (filters)        |
| GET    | /api/doctors                      | List doctors                   |
| GET    | /api/departments                  | List departments               |
| GET    | /api/beds                         | List beds                      |

All routes except `/api/auth/*` and `/api/health` require a Bearer token.

## Environment Variables

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medimetrics
JWT_SECRET=your_secret_here
NODE_ENV=development
```
