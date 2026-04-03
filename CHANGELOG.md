# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Added

- React single-page client app with Vite + TypeScript + Tailwind CSS (#WI-083)
  - Connects to existing Hono todo API at `/api/todos`
  - Full CRUD lifecycle: create, toggle, edit title, delete with confirmation
  - Black-and-white design with responsive layout
- Vitest + React Testing Library test suite for client (#WI-084)
  - 56 tests covering all components and API integration
- Todo API client module with full HTTP methods (#WI-085)
  - `fetchTodos()` — Retrieve all todos
  - `createTodo(title)` — Create new todo
  - `toggleTodo(id)` — Toggle todo completion status
  - `updateTodoTitle(id, title)` — Edit todo title inline
  - `deleteTodo(id)` — Delete todo with confirmation
- ErrorBanner component for dismissible error messages (#WI-086)
  - Accessible with `role="alert"`
  - Auto-dismiss and manual close button
- EmptyState component for zero-todos display (#WI-087)
- TodoInput component with client-side validation (#WI-088)
- TodoItem component with full interaction lifecycle (#WI-089)
  - Toggle completion status
  - Inline title editing with keyboard navigation
  - Delete confirmation dialog
- App shell integrating all components and API client (#WI-090)

## Configuration

- `client/vite.config.ts` — Vite bundler configuration
- `client/vitest.config.ts` — Test runner configuration
- `client/tsconfig.json` — TypeScript configuration for client
- `client/tailwind.config.js` — Tailwind CSS theming and utility configuration
- `client/postcss.config.js` — PostCSS plugins for Tailwind
