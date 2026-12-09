# Testing Guide

How to run the backend test suite locally. Tests cover the Express API only (routes, controllers, services, validation, error handling, and database queries against a test database). The React UI is out of scope.

## Prerequisites

- Node 22 or 24
- Docker (for the local PostgreSQL container)
- Dependencies installed: `cd backend && npm ci`

## Test layout

All tests live in `backend/tests/`:

| Folder | What it tests | Needs database? |
|---|---|---|
| `unit/` | Schemas, services, and middleware in isolation | No |
| `integration/` | Full HTTP requests through the app (Supertest) against a real database | Yes |
| `contract/` | API responses checked against `backend/openapi.yaml` | Yes |
| `helpers/` | Shared utilities (DB reset, routes, contract checks, CORS) | n/a |

## One-time setup

The test database (`taskmanagerdb_test`) lives in the same PostgreSQL container as the dev database, but nothing creates it automatically. The Compose `migrate` service only migrates `taskmanagerdb`, so the test DB needs its own setup.

### 1. Start the database

```bash
docker compose up -d db
```

### 2. Create the test database

```bash
docker compose exec db psql -U taskmanager -d taskmanagerdb -c "CREATE DATABASE taskmanagerdb_test;"
```

If it already exists, PostgreSQL reports an error. That is harmless.

### 3. Create `backend/.env.test`

```bash
cd backend
cp .env.test.example .env.test
```

Set `DATABASE_URL` to the test database:

```dotenv
DATABASE_URL="postgresql://taskmanager:taskmanager@localhost:5433/taskmanagerdb_test"
```

### 4. Generate the Prisma Client (first time only)

```bash
npx prisma generate
```

This builds the client code the tests import. It does not touch the database.

### 5. Apply migrations to the test database

```bash
npx dotenv run -f .env.test -- npx prisma migrate deploy
```

### 6. Verify the migrations were applied

```bash
npx dotenv run -f .env.test -- npx prisma migrate status
```

Expected output: `Database schema is up to date!`

You are now ready to run `npm run test`.

## After tearing down the database

`docker compose down -v` deletes the volume, including the test database. To recover, repeat steps 1, 2, 5, and 6 above. Step 3 (the `.env.test` file) and step 4 (client generation) don't need repeating. `docker compose down` without `-v` keeps your data.

## Running tests

From `backend/`:

```bash
npm run test             # run everything once
npm run coverage         # run everything with a coverage report
npm run typecheck        # TypeScript check, no tests
```

Run a subset:

```bash
npx vitest run tests/unit                              # one folder
npx vitest run tests/integration/tasks.post.test.ts    # one file
npx vitest run -t "title"                              # tests whose name matches
npx vitest                                             # watch mode
```

Unit tests need no database, so `npx vitest run tests/unit` works even when Docker is stopped.

## How the config works

`vitest.config.ts` does three things worth knowing:

- **Env loading:** Vitest runs in mode `test`, so it reads `.env.test` (falling back to `.env`).
- **Sequential files:** `fileParallelism: false`. Integration tests share one database, so running files in parallel would wipe each other's data.
- **`@src` alias:** maps to `backend/src/` so tests import the same way the source does.

## Coverage

The target is at least 80% line coverage (NFR3). `npm run coverage` prints a summary table in the terminal.

Excluded from measurement: `src/generated/**` (generated Prisma client), `src/server.ts` (process entry point), and `src/configs/features.ts` (reserved for v0.2.0 feature flags).

## Running what CI runs

CI runs the same steps against a throwaway PostgreSQL service container:

1. `npm ci`
2. `npx prisma generate`
3. `npx prisma migrate deploy`
4. `npm run typecheck`
5. `npm run test`

It also builds the Docker image and smoke-tests it. To reproduce that locally:

```bash
docker compose up --build -d
curl http://localhost:3000/health
curl http://localhost:3000/api/v1/tasks
```

Run this before opening a PR. Vitest runs TypeScript source directly, so only the compiled Docker build catches problems in the production output (for example, an unresolved path alias).

## Troubleshooting

| Symptom | Likely cause and fix |
|---|---|
| Connection refused on port 5433 | Database not running. Run `docker compose up -d db`. |
| `database "taskmanagerdb_test" does not exist` | Skipped setup step 2. |
| `relation "Task" does not exist` or similar | Migrations not applied to the test DB. Re-run setup step 4. |
| Tests pass alone but fail together | Another process is using the test DB, or a test is leaking data. |
| `dotenv run` fails with an unknown flag | Use the dotenv v18 syntax `-f <file>`. The old `-e` flag does not work. |
| Prisma client import errors | Run `npx prisma generate`. |
| Port 3000 already in use | `docker compose stop api` (the Compose API container holds it). |