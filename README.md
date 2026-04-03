# Test Harness

A minimal full-stack todo app for testing A(i)-Team plugin iterations.

**Backend**: Hono API server  
**Frontend**: React single-page client with Vite + TypeScript + Tailwind CSS

## Stack

### API Server
- **Runtime**: Bun
- **Framework**: Hono
- **Tests**: Vitest

### React Client
- **Framework**: React 18 with TypeScript
- **Bundler**: Vite
- **Styling**: Tailwind CSS
- **Testing**: Vitest + React Testing Library
- **Package Manager**: Bun

## Getting Started

### Run the API Server

```bash
bun run dev
```

Starts the Hono server on [http://localhost:3333](http://localhost:3333)

Available endpoints:
- `GET /api/todos` — Retrieve all todos
- `POST /api/todos` — Create new todo
- `PATCH /api/todos/:id` — Toggle todo or update title
- `DELETE /api/todos/:id` — Delete todo

### Run the React Client

In a separate terminal:

```bash
cd client
bun run dev
```

Opens the React app on [http://localhost:5173](http://localhost:5173)

The client proxies API requests to `http://localhost:3333` (requires the API server to be running).

## Client Features

- **View all todos** — Displays current todos with completion status
- **Create todo** — Add new todos with title validation
- **Toggle completion** — Mark todos done/incomplete with single click
- **Edit title inline** — Update todo title directly on the item
- **Delete with confirmation** — Remove todos with confirmation dialog
- **Error handling** — Dismissible error banner for API failures
- **Empty state** — Visual feedback when todo list is empty
- **Keyboard navigation** — Use keyboard for editing and form submission

## Project Structure

### API Server
- `src/index.ts` — App entry point and Hono app export
- `src/routes/` — Route modules
- `src/__tests__/` — Test files

### React Client
- `client/src/App.tsx` — Root component wiring all features
- `client/src/api/todos.ts` — HTTP client for todo API
- `client/src/components/` — Reusable UI components
  - `ErrorBanner.tsx` — Error message display
  - `EmptyState.tsx` — Empty list placeholder
  - `TodoInput.tsx` — Create todo form
  - `TodoItem.tsx` — Individual todo with edit/delete
- `client/src/__tests__/` — Component and integration tests

## Commands

### API Server
- `bun run dev` — Start dev server with hot reload (port 3333)
- `bun run test` — Run tests
- `bun run typecheck` — Type check

### React Client
- `cd client && bun run dev` — Start dev server with hot reload (port 5173)
- `cd client && bun run test` — Run component tests
- `cd client && bun run typecheck` — Type check
- `cd client && bun run build` — Build for production

## A(i)-Team Integration

This project uses the A(i)-Team plugin for PRD-driven development.

### Commands

- `/ai-team:plan <prd-file>` - Decompose a PRD into tracked work items
- `/ai-team:run` - Execute the mission with parallel agents
- `/ai-team:status` - Check current progress
- `/ai-team:resume` - Resume an interrupted mission

### Workflow

1. Place your PRD in the `prd/` directory
2. Run `/ai-team:plan prd/your-feature.md`
3. Run `/ai-team:run` to execute

The A(i)-Team will:
- Break down the PRD into testable units
- Write tests first (TDD)
- Implement to pass tests
- Review each feature
- Probe for bugs
- Update documentation and commit
