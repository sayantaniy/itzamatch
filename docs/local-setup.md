# Local Setup

## Prerequisites

- Python 3.13 or newer
- uv
- Node.js and npm
- PostgreSQL, or a PostgreSQL-compatible hosted database such as Neon
- A Google OAuth web client ID for Google sign-in

## Backend

Run all backend commands from the `backend` directory.

1. Install the Python dependencies:

   ```bash
   cd backend
   uv sync
   ```

2. Configure local environment variables.

   Create `backend/.env` and provide:

   ```dotenv
   DATABASE_URL=postgresql+psycopg://...
   JWT_SECRET_KEY=replace-with-a-long-random-secret
   GOOGLE_CLIENT_ID=your-google-oauth-web-client-id
   ```

   `DATABASE_URL` is also used by the Alembic migrations. Do not commit the
   `.env` file or real credentials.

3. Apply the database migrations:

   ```bash
   uv run alembic upgrade head
   ```

4. Start the API server:

   ```bash
   uv run uvicorn backend.main:app --reload
   ```

   The backend runs at `http://localhost:8000`. The interactive API
   documentation is available at `http://localhost:8000/docs`.

   The provided `dev.sh` script performs the same server start from the
   backend source layout:

   ```bash
   ./dev.sh
   ```

## Frontend

Run the frontend commands from the `frontend` directory in a separate terminal.

1. Install the Node.js dependencies:

   ```bash
   cd frontend
   npm install
   ```

2. Configure local frontend environment variables.

   Create `frontend/.env` and provide:

   ```dotenv
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-oauth-web-client-id
   BACKEND_API_URL=http://localhost:8000
   ```

   `BACKEND_API_URL` is optional and defaults to `http://localhost:8000`.
   `NEXT_PUBLIC_API_URL` is supported as a fallback for existing deployments.
   Do not commit the `.env` file or real credentials.

3. Start the Next.js development server:

   ```bash
   npm run dev
   ```

   The frontend runs at `http://localhost:3000`.

## Database Migration Workflow

From `backend`:

```bash
# Create a migration after changing SQLAlchemy models
uv run alembic revision --autogenerate -m "describe the change"

# Apply migrations
uv run alembic upgrade head
```

## Verification

With both applications running:

- Open `http://localhost:3000`.
- Open `http://localhost:8000/health` for the backend health response.
- Open `http://localhost:8000/docs` for the FastAPI endpoint documentation.

Run frontend checks from `frontend`:

```bash
npm run lint
npm test
npm run build
```