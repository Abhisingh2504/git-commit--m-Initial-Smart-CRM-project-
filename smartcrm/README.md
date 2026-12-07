# SmartCRM — React + FastAPI + PostgreSQL

A runnable starter CRM with:
- React + Vite frontend
- FastAPI REST backend
- PostgreSQL database
- SQLAlchemy ORM
- Leads CRUD (create, list, update, delete)
- Dashboard summary metrics
- Docker Compose for PostgreSQL

## Requirements
- Python 3.10+
- Node.js 18+
- Docker Desktop (recommended), OR a local PostgreSQL installation

## 1. Start PostgreSQL
From the project root:

```bash
docker compose up -d db
```

This starts PostgreSQL on `localhost:5432` with:
- Database: `smartcrm`
- Username: `smartcrm`
- Password: `smartcrm_dev_password`

For a real deployment, change these credentials.

## 2. Start the FastAPI backend

Open a terminal:

```bash
cd backend
python -m venv .venv
```

Windows PowerShell:
```powershell
.venv\Scripts\Activate.ps1
```

Windows CMD:
```cmd
.venv\Scripts\activate.bat
```

macOS/Linux:
```bash
source .venv/bin/activate
```

Install dependencies and run:

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend:
- API root: http://127.0.0.1:8000/
- Swagger docs: http://127.0.0.1:8000/docs

Tables are created automatically on first startup for this starter project.

## 3. Start the React frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173).

## 4. Use the CRM
- Open the Dashboard to see live metrics from the API.
- Open Leads to add, search, edit, and delete lead records.
- Lead statuses: New, Contacted, Qualified, Proposal, Negotiation, Converted, Lost.

## API endpoints
- `GET /api/dashboard/stats`
- `GET /api/leads`
- `POST /api/leads`
- `GET /api/leads/{lead_id}`
- `PUT /api/leads/{lead_id}`
- `DELETE /api/leads/{lead_id}`

## Configuration
Backend environment variables are in `backend/.env`. The default URL matches the Docker Compose database.

If using your own PostgreSQL server, update `DATABASE_URL` in `backend/.env`.

## Troubleshooting
- **Docker command not found:** install/start Docker Desktop, or install PostgreSQL locally and update `DATABASE_URL`.
- **Port 5432 already in use:** stop the other PostgreSQL service or change the host port in `docker-compose.yml`.
- **Backend cannot connect:** ensure the database container is healthy with `docker compose ps`.
- **Frontend API errors:** ensure FastAPI is running at `http://127.0.0.1:8000`.
- **PowerShell activation blocked:** use CMD activation or allow script activation for the current terminal session.

This is a development starter, not production-hardened. Before deployment add proper authentication/authorization, migrations (Alembic), tests, rate limiting, secure secrets, backups, and audit logging.
