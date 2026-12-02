# AGENTS.md

Task Manager monorepo: `backend/` (Express 5 + TypeScript ESM + Prisma 7 + PostgreSQL), `frontend/` (React + TypeScript + Tailwind). Work only in the directory the task names.

## Skills
Read the matching skill in `.agents/skills/` before writing code:
- `backend-layers`: routes, controllers, services, repositories, validation, errors
- `prisma-7`: schema, migrations, Prisma client usage
- `api-testing`: writing or changing tests
- `frontend-ui`: anything in `frontend/`

## Rules
- Do one layer or one task at a time, then show the diff, summarize, and stop. Do not move ahead.
- Do not add features, dependencies, or refactor working code. Ask first.
- Do not commit. The user commits (`type(scope): description`).
- Do not write tests unless the prompt asks for them.
- Never run `npm audit fix --force` or upgrade Prisma. Prisma is pinned to 7.10.1.
- Never start or stop Docker containers. If a task needs the database, ask the user to start it (setup is in `docs/docker.md`).
- Comments: only where the reason for the code isn't obvious.- Add short `//` comments only for non-obvious reasoning (why, not what). Do not narrate obvious code.
- DocStrings: Document the purpose, usage, and public contract of exported code. Keep descriptions concise and avoid restating the implementation.

## Contract
`backend/openapi.yaml` is the source of truth for the API and the Task shape. If any other doc disagrees on data, the spec wins.

## Commands
- Backend (run in `backend/`): `npx tsc --noEmit` typecheck. Test and Prisma commands are in their skills.
- Frontend: see the `frontend-ui` skill.