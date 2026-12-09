## Architecture

**Repository structure:** Monorepo

- `backend/` — Express + TypeScript REST API, Prisma, and PostgreSQL integration.
- `frontend/` — React + TypeScript + Tailwind CSS application.
- `.github/workflows/` — GitHub Actions CI workflows.
- `docker-compose.yml` — Local application and database orchestration.
- `README.md` — Project documentation and setup instructions.
- `.agents/skills` — Instructions and skills for agents

The frontend and backend are maintained in one Git repository but organized as separate applications.