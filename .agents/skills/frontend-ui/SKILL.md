---
name: frontend-ui
description: Use when creating or editing anything in frontend/ (React components, Tailwind styling, API client, generated types). Defines stack, structure, UI rules, and API handling.
---

## References (read before writing UI)
- `docs/ui-design.md`: layout, behavior, palette. Owns visuals.
- `docs/ui-mocks/`: visual reference. No mock exists for the Task Details modal; follow the Add/Edit modal styling.
- `backend/openapi.yaml`: API contract. Owns data. Wins any conflict with the UI doc.

## Stack and structure
- React + TypeScript (`.tsx`) + Tailwind CSS. Function components and hooks only.
- `src/api/` fetch client, `src/components/`, `src/types/` generated, `src/utils/` pure helpers.
- API types are generated from the spec with `openapi-typescript`. Never hand-write them.
- API base URL comes from `VITE_API_BASE_URL`. Never hardcode it.
- Pre-approved dependencies: `tailwindcss`, `openapi-typescript`, `lucide-react`. Anything else: ask.
- Use `type` imports for types. Export named, not default.
- No `any`.

## UI rules
- Use only the palette in `ui-design.md`. No gradients, no emoji as icons, no decorative illustrations beyond the empty state.
- Match the mocks for layout and spacing.
- Stay inside v0.1.0 scope: no notifications, settings, filter, sort, or view toggle.
- Header and footer are fixed. The task list scrolls inside its own container (`overflow-y-auto`).

## Data rules
- Overdue = `dueDate` before local today AND status is not DONE. Compare `YYYY-MM-DD` strings; never parse with `new Date()`.
- Clearing a due date sends `dueDate: null` on PATCH, never `""`.
- DELETE returns 204 with no body.
- Errors: `{ error: { code, message, details? } }`. Show `details` next to the matching field, `message` otherwise.
- `GET /tasks` returns a bare array of all tasks. No pagination in v0.1.0.

## Code documentation
- Document exported functions, types, hooks, and components with concise TSDoc comments when their purpose, usage, or behavior is not self-evident.
- Include relevant parameter, return, and exception details when applicable.
- Add short `//` comments only for non-obvious reasoning (why, not what). Do not narrate obvious code.

## Checks (run in frontend/)
- Typecheck and build before reporting work done. Check `package.json` for the script names.