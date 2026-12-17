# Changelog

All notable changes to this project are documented here.
Format: Keep a Changelog. Versioning: Semantic Versioning.

## [Unreleased]

## [0.1.0] - 2026-12-16

### Added
- Task CRUD API (create, list, get, update, delete one, clear all).
- Request validation and a consistent JSON error shape.
- OpenAPI documentation and contract tests.
- Prisma Client for Task model.
- Zod schema for creating, updating, and retrieving by ID.
- Multi-stage Dockerfile for the backend API (non-root runtime user, production dependencies only).
- Docker Compose `migrate` and `api` services; `docker compose up` now starts the database, applies migrations, and runs the API.
- GitHub Actions CI workflow: typecheck and the Vitest suite on Node 22 and 24 against a PostgreSQL service container, plus a Docker build and smoke test of the compiled API.
- Single-page React frontend (Vite, TypeScript, Tailwind CSS) with a typed API client generated from `openapi.yaml`.
- Task list with status pills, priority indicators, overdue styling, and per-status footer counts.
- Add, Edit, Details, Delete, and Clear All modals with per-field API validation errors.
- Loading, error, and retry states, including a friendly message when the API is unreachable.
- Keyboard-accessible modals (Escape to close, focus trap, focus return) and visible keyboard focus for row actions.
- CORS support with a configurable `CORS_ORIGIN` environment variable (comma-separated origins).
- Deployment: frontend on Vercel, backend on Render (Docker `runtime` stage), database on Neon.
- Added pino library for in-memory logging.

### Fixed
- Production build crashed on startup because a `@src/` path alias was not resolved in compiled output.

[Unreleased]: https://github.com/thandy1/task-manager-app/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/thandy1/task-manager-app/releases/tag/v0.1.0
