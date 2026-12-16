# Booking application

This repository contains a React/Vite frontend in `Frontend` and a FastAPI backend in `Backend`.

## Local development

### Backend

1. Create a PostgreSQL database and copy the backend environment values into `Backend/.env`:

   ```env
   DATABASE_HOSTNAME=localhost
   DATABASE_PORT=5432
   DATABASE_NAME=booking
   DATABASE_USERNAME=postgres
   DATABASE_PASSWORD=your-password
   SECRET_KEY=replace-with-a-long-random-value
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   ```

2. Install and start the API:

   ```bash
   cd Backend
   python -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   alembic upgrade head
   uvicorn raw.main:app --reload --port 8000
   ```

Migrations must run before the API starts. To create a migration after changing the SQLAlchemy models, use `alembic revision --autogenerate -m "describe change"`, review it, then apply it with `alembic upgrade head`.

### Frontend

Create `Frontend/.env.local`:

```env
VITE_API_URL=http://localhost:8000
```

Then run:

```bash
cd Frontend
npm ci
npm run dev
```

The frontend also supports `npm test`, `npm run lint`, and `npm run build`.

## Deployment

For Render, use the included `Backend/render.yaml` blueprint (or configure `Backend` as the root directory), install with `pip install -r requirements.txt`, and start with:

```bash
alembic upgrade head && uvicorn raw.main:app --host 0.0.0.0 --port $PORT
```

Set the backend environment variables above in Render and set `CORS_ORIGINS` to the deployed frontend origin(s).
The frontend sends cookies with every API request, so the API must allow the exact frontend origin, `allow_credentials` must remain enabled, and production login cookies require HTTPS. Do not use `*` for a credentialed CORS origin.

For Vercel, use `Frontend` as the project root, set `VITE_API_URL` to the deployed API URL, and use `npm run build` with `dist` as the output directory.
Vercel Git integration can deploy this project directly from the repository and is independent of the optional GitHub Actions deployment workflow. If both are enabled, configure only one production deployment path to avoid duplicate deploys.
The GitHub Actions deployment job requires the repository/environment secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID`; it fails with an explicit error when any are missing. No secret values are stored in the repository.

## Data and access rules

Services shown on the public homepage come from the API; an empty or unavailable catalog is shown as such. Booking, Dashboard, and My Bookings require an authenticated account. Cancelled bookings remain in the database as history and are returned in the customer booking history without a cancel action.
