---
missionId: ~
---

# React Todo Client

**Author:** Josh  **Date:** 2026-03-28  **Status:** Draft

## 1. Problem Statement

The test harness exposes a fully functional todo CRUD API, but there is no visual interface to interact with it. Managing todos currently requires manual HTTP requests (curl, Postman, or test files), which slows down day-to-day use and makes it harder to visually verify API behavior during plugin development.

## 2. Scope

### In Scope
- Single-page React app that connects to the existing `/api/todos` API
- Full todo lifecycle: create, view, toggle completion, edit title, delete
- Black-and-white professional design using Tailwind CSS
- Runs as a separate Vite dev server proxying API requests to port 3333

### Out of Scope
- Authentication or multi-user support
- Routing (single page only)
- Persistent storage beyond what the existing in-memory API provides
- Mobile-specific responsive design
- Dark mode or theming

## 3. Requirements

### Functional Requirements

1. The app shall display all todos from `GET /api/todos` in a list on load.
2. The app shall provide a text input and submit action to create a new todo via `POST /api/todos`.
3. Each todo shall display its title and completion status.
4. The user shall be able to toggle a todo's completed state via `PATCH /api/todos/:id`.
5. The user shall be able to edit a todo's title inline via `PATCH /api/todos/:id`.
6. The user shall be able to delete a todo via `DELETE /api/todos/:id`, with a confirmation step.
7. The app shall display an empty state message when no todos exist.
8. The app shall show visual feedback for API errors (e.g. failed create, failed delete).

### Non-Functional Requirements

1. The app shall be a plain React SPA bootstrapped with Vite — no additional frameworks or routers.
2. The app shall use Tailwind CSS with a strictly black-and-white color palette.
3. The design shall look clean and professional — clear typography, appropriate spacing, and minimal visual noise.
4. The Vite dev server shall proxy `/api` requests to the Hono server on port 3333.

### Edge Cases & Error States

- Creating a todo with an empty or whitespace-only title shall show a client-side validation error before hitting the API.
- If the API is unreachable, the app shall display a clear connection error rather than failing silently.
- Deleting the last todo shall transition to the empty state.
