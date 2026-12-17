# Task Manager

![Backend CI](https://github.com/thandy1/task-manager-app/actions/workflows/backend-ci.yml/badge.svg)

A full-stack task manager. Create, view, edit, and delete tasks, each with a status, priority, and optional due date.

- **Live app:** https://task-manager-app-tawny-gamma.vercel.app/
- **Live API:** https://task-manager-app-6g5o.onrender.com/api/v1/tasks
- **Version:** 0.1.0 (see [CHANGELOG](CHANGELOG.md))
- **API design reflection:** [API_DESIGN_REFLECTION.md](docs/API_DESIGN_REFLECTION.md)

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Tailwind CSS, Vite |
| Backend | Express 5, TypeScript (ESM), Zod validation, Pino logging |
| Database | PostgreSQL, Prisma (ORM and migrations) |
| API docs | OpenAPI 3.1 (`backend/openapi.yaml`) |
| Testing | Vitest, Supertest, Ajv (contract tests) |
| Tooling | Docker Compose, GitHub Actions |
| Hosting | Vercel (frontend), Render (backend), Neon (database) |

## Repository structure

```
backend/                Express API, Prisma schema and migrations, tests
frontend/               React application
.github/workflows/      CI workflows
docker-compose.yml      Local database, migrations, and API
docs/                   Testing, Docker, Prisma guides and API design reflection
```

## Prerequisites

- Node 22 or 24
- Docker with Docker Compose

## Quick start

### 1. Start the database and API

```bash
docker compose up --build -d
```

This starts PostgreSQL, applies Prisma migrations, then starts the API. Check it:

```bash
curl http://localhost:3000/health
curl http://localhost:3000/api/v1/tasks
```

### 2. Start the frontend

```bash
cd frontend
cp .env.example .env
npm ci
npm run dev
```

Open http://localhost:5173.

The frontend reads the API address from `VITE_API_BASE_URL` (default `http://localhost:3000/api/v1`).

## Development workflow

For fast restarts, run the API on your host instead of in Docker:

```bash
docker compose stop api        # free port 3000
docker compose up -d db        # database only
cd backend
cp .env.example .env           # set DATABASE_URL
npm ci
npx prisma generate
npx prisma migrate deploy
npm run dev
```

If you used the Quick start above, migrations are already applied to the dev database, so you can skip `migrate deploy`.

The backend `.env` needs:

| Variable | Purpose |
|---|---|
| `PORT` | API port (default 3000) |
| `DATABASE_URL` | PostgreSQL connection string. This alone decides which database is used. |
| `CORS_ORIGIN` | Allowed browser origin(s), comma-separated. Must match the frontend origin. |

Never commit `.env` files or real credentials.

## API

Base path: `/api/v1`. The full contract is in [`backend/openapi.yaml`](backend/openapi.yaml).

| Method | Path | Description |
|---|---|---|
| POST | `/tasks` | Create a task |
| GET | `/tasks` | List all tasks |
| DELETE | `/tasks` | Delete all tasks |
| GET | `/tasks/{id}` | Get one task |
| PATCH | `/tasks/{id}` | Update a task |
| DELETE | `/tasks/{id}` | Delete one task |

A `GET /health` endpoint (outside `/api/v1`) returns the service status and is used for the Docker smoke test.

All errors use one JSON shape:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Validation failed", "details": [] } }
```

`code` is one of `VALIDATION_ERROR`, `INVALID_JSON`, `NOT_FOUND`, or `INTERNAL_ERROR`.

## Testing

```bash
cd backend
npm test               # run all tests
npm run coverage       # with coverage report
npm run typecheck
```

Integration and contract tests need a separate test database. Setup steps are in [docs/testing.md](docs/testing.md).

## Further documentation

- [Testing guide](docs/testing.md)
- [Docker guide](docs/docker.md)
- [Prisma guide](docs/prisma.md)

## Deployment

The frontend runs on Vercel, the backend on Render (built from the Dockerfile `runtime` stage), and the database on Neon. All configuration comes from environment variables set in each platform's dashboard. Secrets are never committed.

## CI

GitHub Actions runs on every pull request to `main` and on every push to `main`: typecheck and tests on Node 22 and 24 against a PostgreSQL service container, plus a Docker build and smoke test. `main` is protected, so changes land through pull requests.

## License

Proprietary. All rights reserved.