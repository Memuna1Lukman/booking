# Booking application

This repository contains a customer booking application with a FastAPI,
SQLAlchemy, Alembic, and PostgreSQL backend and a React/Vite frontend.

## Prerequisites

- Python 3.12+
- Node.js 22+ and npm
- PostgreSQL 14+ (local or hosted)

## Local setup

### Backend

```bash
cd Backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env with local PostgreSQL values and a random SECRET_KEY.
alembic upgrade head
uvicorn raw.main:app --reload --port 8000
```

Create a database before running migrations, for example:

```sql
CREATE DATABASE booking;
```

To create the first administrator, run this from `Backend` after migrations:

```bash
python scripts/bootstrap_admin.py
```

The command prompts for the email, username, and password, hashes the password,
and creates an administrator without putting credentials in source control. It
refuses to run when an administrator already exists unless you explicitly pass
`--promote-existing`. It also accepts `ADMIN_BOOTSTRAP_EMAIL`,
`ADMIN_BOOTSTRAP_USERNAME`, and `ADMIN_BOOTSTRAP_PASSWORD` from a secret manager.

### Frontend

```bash
cd Frontend
cp .env.example .env.local
npm ci
npm run dev
```

The frontend uses `VITE_API_URL` to select the backend. It sends HTTP-only
cookies with requests, so local and production API CORS settings must allow the
exact frontend origin with credentials enabled. Never use `*` for a
credentialed CORS policy.

## Tests and checks

```bash
cd Backend
python -m unittest discover -s tests -p 'test_*.py'
python -m compileall -q raw alembic scripts

cd ../Frontend
npm test
npm run lint
npm run build
```

Migrations are applied with `alembic upgrade head`. Review generated migration
files before applying them. The cancelled-slot migration intentionally refuses
to downgrade if duplicate booking history would make the old unique constraint
unsafe to restore.

## Deployment

### Render

Use `Backend` as the service root, install with `pip install -r requirements.txt`,
and start with:

```bash
alembic upgrade head && uvicorn raw.main:app --host 0.0.0.0 --port $PORT
```

Configure the backend variables from `Backend/.env.example` in the Render
dashboard. Set `CORS_ORIGINS` to the exact Vercel origin(s). Keep database,
secret, and bootstrap values in Render environment secrets only.

### Vercel

Use `Frontend` as the project root, set `VITE_API_URL` to the deployed API URL,
run `npm run build`, and publish `dist`. Vercel Git integration is independent
of the optional GitHub Actions deployment workflow; use one production deploy
path to avoid duplicate releases.

## Access and safety rules

Booking, dashboard, My Bookings, and admin routes require authentication in the
frontend, while the backend enforces authentication and administrator checks on
protected mutations. Cancelled bookings remain as history and are not shown as
cancellable. Services and slots with confirmed booking dependencies cannot be
edited or deleted by administrators.
