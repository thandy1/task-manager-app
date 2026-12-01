# Changelog

All notable changes to this project are documented here.
Format: Keep a Changelog. Versioning: Semantic Versioning.

## [Unreleased]

## [0.1.0] - 2026-12-XX

### Added
- Task CRUD API (create, list, get, update, delete one, clear all).
- Request validation and a consistent JSON error shape.
- OpenAPI documentation and contract tests.
- Prisma Client for Task model.
- Zod schema for creating, updating, and retrieving by ID.
- Multi-stage Dockerfile for the backend API (non-root runtime user, production dependencies only).
- Docker Compose `migrate` and `api` services; `docker compose up` now starts the database, applies migrations, and runs the API.
- GitHub Actions CI workflow: installs dependencies, runs typecheck and the Vitest suite with coverage against a PostgreSQL service container.

### Changed
### Fixed
- Production build crashed on startup because a `@src/` path alias was not resolved in compiled output.

[Unreleased]: https://github.com/thandy1/task-manager-app/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/thandy1/task-manager-app/releases/tag/v0.1.0
