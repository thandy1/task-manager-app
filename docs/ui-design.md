# UI Design (v0.1.0)

Reference for the frontend build. Scope is defined in `mvp/v0.1.0.md`; the API contract is `backend/openapi.yaml`.
If this file and the OpenAPI spec disagree on data, the spec wins. This file owns visuals and layout.

## Scope

Single page task manager. Layout: header with logo, task list, add/edit/view/delete/clear-all modals, footer counts.

Do NOT build (deferred to v0.2.0): notification bell and panel, settings gear, activity log,
filter/sort dropdowns, view toggle (Table/Kanban/Calendar/Card).

## Layout

### Header
Fixed top header, full width. Left: app icon and title "Task Manager". Nothing on the right.

### Controls row
- A small muted date line showing today's full weekday, month, day, and year appears above the controls.
- Above the task list. Left: heading "All Tasks" with a badge showing the TOTAL task count.
- Right, in order: red outlined "Clear All" button, filled green "Add" button.

### Task list
Not a table. Each task is a horizontal row strip, similar to an email inbox.
- Left: title. Right: optional due date.
- Far right, visible on hover only: edit (pencil, yellow background, white icon) and delete (trash, red background, white icon).
- Clicking a strip (not the icon buttons) opens the Task Details modal.
- Strip hover: light gray highlight.
- The list scrolls inside its own container (`overflow-y-auto`). Header and footer stay fixed.
  The API returns all tasks in one array; no pagination in v0.1.0.
- Under the title, show the description in smaller gray text (`text-muted`), truncated to one line. Omit the line when the description is null or empty.

### Footer
Fixed at the bottom. Single line showing the count per status only (the total lives in the header badge).
Example: `2 Todo · 2 In Progress · 2 Done`
Computed on the client from the task list. There is no overdue count in the footer.

## Indicators

Status badge (colored pill):
- TODO: blue
- IN PROGRESS: orange
- DONE: purple

Priority (small colored circle with a letter):
- LOW: green, "L"
- MEDIUM: yellow, "M"
- HIGH: red, "H"

Overdue: a task is overdue when `dueDate` is before today (local date) AND status is not DONE.
Show the due date text in red. DONE tasks never show red. Compare `YYYY-MM-DD` strings; do not parse with `new Date()`.

## Empty state
No tasks: centered message "No tasks yet. Click Add to get started." with a subtle icon or illustration.

## Modals
All modals: white card centered on screen, dark semi-transparent overlay, subtle drop shadow.

### Add Task
Fields:
- Title (text, required)
- Description (textarea, optional)
- Status (dropdown, default TODO)
- Priority (dropdown, default LOW)
- Due Date (date picker, optional)

Buttons: Cancel, green filled "Create".
Note: the Add mock shows MEDIUM as the default priority. This is outdated; the default is LOW (FR7).

### Edit Task
Same layout as Add, fields pre-filled with the task's data. Submit button says "Update".

### Task Details
Read-only view of one task: title, description, status, priority, due date, createdAt, updatedAt.
Buttons: Close (and optionally Edit).

### Delete confirmation
Small centered modal: "Are you sure you want to delete this task? This action cannot be undone."
Buttons: Cancel, red filled "Delete".

### Clear All confirmation
Same layout as Delete. Message: "Are you sure you want to delete all tasks? This action cannot be undone."
Buttons: Cancel, red filled "Delete All".

## Data and behavior notes
- Types come from the OpenAPI spec (openapi-typescript); do not hand-write API types.
- API base URL is read from an environment variable; never hardcode it.
- Send `dueDate` as `YYYY-MM-DD`. Timestamps from the API are ISO strings.
- Show API validation errors (`error.details`) next to the relevant field; show `error.message` for other errors.
- Overdue is computed on the client by comparing `dueDate` to today.

## Color palette
| Use | Color |
|---|---|
| Background | #f8f8f8 |
| Cards and strips | #ffffff |
| Text | #1a1a1a |
| Borders and dividers | #e0e0e0 |
| Primary green | #22c55e |
| Edit yellow | #eab308 |
| Delete red | #ef4444 |

## Typography
Clean sans-serif. Bold headings, regular weight body text.

## Hover and interaction
Buttons and icon buttons have subtle hover states. Strips get a light gray hover highlight.
Edit and delete icons appear only on row hover.

## Frames (Figma reference)
Default with sample tasks, empty state, add modal, edit modal, delete confirmation, clear all confirmation.
(Task Details modal has no Figma frame; follow the Add/Edit modal styling.)
