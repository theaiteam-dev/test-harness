# Test Harness

A minimal Hono API app paired with a React todo client, used to test A(i)-Team plugin iterations.

## Overview

The test harness consists of two parts:

1. **Backend**: A Hono API server (`src/`) providing a complete todo CRUD API
2. **Client**: A React SPA (`client/`) offering a visual interface to manage todos

## Backend Stack

- **Runtime**: Bun
- **Framework**: Hono
- **Tests**: Vitest

## Backend Commands

- `bun run dev` — Start API server with hot reload (port 3333)
- `bun run test` — Run backend tests
- `bun run typecheck` — Type check backend

## Backend Structure

- `src/index.ts` — App entry point and Hono app export
- `src/routes/` — Route modules
- `src/__tests__/` — Test files

## Client Stack

- **Framework**: React 18
- **Build**: Vite
- **Styling**: Tailwind CSS (black-and-white palette)
- **Tests**: Vitest + React Testing Library
- **Dev Server**: Vite with API proxy to backend

## Client Features

- **Todo Lifecycle**: Create, read, toggle, edit, and delete todos
- **State Management**: Custom `useTodos` hook with API integration
- **Form Validation**: Client-side validation with error feedback
- **Error Handling**: Visual error banners for API failures
- **Empty State**: Dedicated UI for when no todos exist
- **Responsive Design**: Clean, professional interface built with Tailwind CSS

## Client Commands

```bash
cd client

# Development
npm install
npm run dev          # Start Vite dev server (port 5173)
npm run build        # Build for production
npm run preview      # Preview production build
npm run test         # Run tests
npm run test:watch   # Watch mode for tests
```

## Client Architecture

### API Client (`client/src/api/todos.ts`)
Thin wrapper around the backend API, providing typed methods:
- `listTodos()` - GET /api/todos
- `createTodo(title)` - POST /api/todos
- `updateTodo(id, fields)` - PATCH /api/todos/:id
- `deleteTodo(id)` - DELETE /api/todos/:id

### State Hook (`client/src/hooks/useTodos.ts`)
Manages todo list state and API interactions. Handles:
- Loading/error states
- Optimistic updates
- Error recovery

### Components
- **AddTodo** - Form for creating new todos with validation
- **TodoItem** - Individual todo with toggle, edit, and delete actions
- **TodoList** - Container displaying all todos with empty state
- **App** - Main shell wiring everything together

## Development Workflow

1. **Start the backend** (from project root):
   ```bash
   bun run dev
   ```
   API runs on `http://localhost:3333`

2. **Start the client** (from `client/` directory):
   ```bash
   npm run dev
   ```
   Client runs on `http://localhost:5173` and proxies API requests to the backend

3. **Run tests**:
   ```bash
   # Backend tests
   bun run test

   # Client tests
   cd client && npm run test
   ```

## Configuration

The client Vite dev server proxies `/api` requests to `http://localhost:3333/api` via the `vite.config.ts` proxy configuration. Make sure the backend is running before starting the client dev server.

## A(i)-Team Integration

This project uses the A(i)-Team plugin for PRD-driven development.

### When to Use A(i)-Team

Use the A(i)-Team workflow when:
- Implementing features from a PRD document
- Working on multi-file changes that benefit from TDD
- Building features that need structured test → implement → review flow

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

**Do NOT** work on PRD features directly without using `/ai-team:plan` first.
