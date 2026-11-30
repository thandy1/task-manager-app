# Docker Guide

How Docker is used in this project for local development and CI.

## Services

`docker-compose.yml` defines three services:

| Service   | Purpose                                              | Image target |
|-----------|------------------------------------------------------|--------------|
| `db`      | PostgreSQL. Holds `taskmanagerdb` and `taskmanagerdb_test`. | postgres image |
| `migrate` | Runs `prisma migrate deploy`, then exits.            | Dockerfile `build` stage |
| `api`     | The Express API.                                     | Dockerfile `runtime` stage |

Startup order: `db` → `migrate` → `api`.

Compose is for local use only. Its credentials are hardcoded dev values and
must never be used in production.

## Ports and connection URLs

A port mapping `HOST:CONTAINER` forwards traffic from the host to the container.

| Who is connecting        | Address          |
|--------------------------|------------------|
| Host (dev server, tests, Postman, psql) | `localhost:5433` |
| Another container (`api`, `migrate`)    | `db:5432`        |
| API from the host                       | `localhost:3000` |

The database used is decided only by `DATABASE_URL`, not by `NODE_ENV`.

## Dockerfile stages

- `build`: full dependencies, `prisma generate`, `tsc`. Used by `migrate`.
- `runtime`: production dependencies and `dist/` only, runs as non-root `node`,
  `NODE_ENV=production`. Used by `api`.

## Daily workflows

### Develop with a host dev server (fast restarts)

```bash
docker compose stop api      # free port 3000
docker compose up -d db      # database only
cd backend && npm run dev
```

### Verify the production image before a PR

```bash
docker compose up --build -d
curl http://localhost:3000/health
curl http://localhost:3000/api/v1/tasks
```

## Common commands

### Start and stop

```bash
docker compose up -d              # start everything in the background
docker compose up --build -d      # rebuild images first
docker compose stop               # stop containers, keep them
docker compose start              # start stopped containers
docker compose down               # remove containers and network, KEEP data
docker compose down -v            # also delete volumes (DELETES ALL DB DATA)
```

### Inspect

```bash
docker compose ps                 # service status
docker compose logs -f api        # follow API logs
docker compose logs migrate       # see migration output
docker compose config             # print the resolved compose file
docker ps -a                      # all containers
docker images                     # all images
docker volume ls                  # all volumes
```

### Run commands inside a container

```bash
docker compose exec db psql -U taskmanager -d taskmanagerdb 
docker compose exec api sh
docker compose run --rm migrate   # re-run migrations once
```

### Rebuild a single service

```bash
docker compose build api
docker compose up -d --no-deps api
```

### Clean up

```bash
docker image prune                # remove dangling (untagged) images
docker builder prune              # clear the build cache
docker system df                  # see what is using disk space
```

## Notes

- `--build` rebuilds images, but unchanged layers come from cache, so it is
  fast when only source files changed.
- Rebuilding leaves old untagged images behind. Prune them occasionally.
- The test database (`taskmanagerdb_test`) is in the same container, so
  `down -v` deletes it too. Re-run migrations afterwards.
- Query logging (`prisma:query`) appears in `docker compose logs` because the
  Prisma client logs queries outside `NODE_ENV=test`. Tracked separately.

## Deployment (later)

Production does not use Compose. Render builds the `runtime` stage from the
same Dockerfile, and `DATABASE_URL` points to Neon and is set in the Render
dashboard, never committed. Neon has its own credentials and shares nothing
with the local dev database.