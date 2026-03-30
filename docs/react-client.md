# React Todo Client

A modern React SPA for managing todos via a RESTful API. Built with Vite, React 18, and Tailwind CSS.

## Overview

The React client provides a complete todo management interface with full CRUD operations, real-time UI updates, comprehensive error handling, and optimistic state management to preserve local UI state during background sync.

## Architecture

### Component Hierarchy

```
App (state management, initial load, refresh)
├── CreateTodoForm (form input and validation)
└── TodoList (list container)
    └── TodoItem (individual todo with actions)
```

### State Management

The app uses React hooks (`useState`, `useEffect`) for all state:

- **todos**: Array of todo objects
- **loading**: Boolean flag for initial load
- **fetchError**: Error message from initial fetch
- **anyEditing**: Boolean to hide form during inline edits

### API Client

The `src/api/todos.ts` module provides typed fetch wrappers:

- `fetchTodos()` — GET all todos
- `createTodo(title)` — POST new todo
- `toggleTodo(id, completed)` — PATCH completion status
- `updateTodoTitle(id, title)` — PATCH title text
- `deleteTodo(id)` — DELETE todo

All functions include proper error handling and return typed responses.

## Features

### Creating Todos

The `CreateTodoForm` component:
- Validates title input (required, trimmed)
- Shows inline error messages
- Disables during other edits (`hidden` prop)
- Calls `onSuccess` callback with new todo
- Clears form after successful creation

### Viewing Todos

The `TodoList` component:
- Shows loading spinner during initial fetch
- Shows empty state when no todos exist
- Shows error banner if fetch fails with retry option
- Renders each todo with TodoItem component

### Editing Todos

The `TodoItem` component provides:
- **Toggle**: Click to mark complete/incomplete (PATCH `completed`)
- **Edit Title**: Click text to inline edit, blur/Enter to save (PATCH `title`)
- **Delete**: Click trash icon to remove (DELETE)

### State Sync

The app uses a two-layer sync strategy:

1. **Initial Load** — `initialLoad()` sets `loading: true`, `fetchError`, `loading: false`
2. **Background Refresh** — `refreshTodos()` silently updates state without toggling loading
3. **Optimistic Updates** — Local state updates immediately; background errors are ignored to preserve local edits

This keeps the UI responsive even if the server is slow or temporarily unreachable.

### Error Handling

- **Fetch errors** — Shown in error banner with retry option
- **Create/update errors** — Shown inline in TodoItem
- **Background sync errors** — Silently ignored (local state is authoritative during edits)

## Development

### Start Dev Server

```bash
cd client
bun run dev
```

Dev server runs on `http://localhost:5173` with:
- Hot module replacement (HMR)
- API proxy to `http://localhost:3333/api`
- TypeScript checking

### Build for Production

```bash
cd client
bun run build
```

Outputs optimized bundle to `dist/`.

### Run Tests

```bash
cd client
bun run test
```

Tests cover:
- Component rendering and user interactions
- API client fetch wrappers
- Form validation
- Error handling
- Integration test for full app flow

### Type Checking

```bash
cd client
bun run typecheck
```

## Styling

The client uses Tailwind CSS with a minimal black-and-white color scheme:

- `bg-white` — Default background
- `text-black` — Default text
- `border-gray-200` — Subtle borders
- `hover:bg-gray-50` — Hover states
- `font-bold`, `text-2xl` — Headers

All styles are utility-based for rapid development and consistency.

## API Integration

The dev server proxies `/api` requests to `http://localhost:3333` (the Hono server).

### Proxy Configuration

```javascript
// vite.config.ts
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:3333',
      changeOrigin: true,
    },
  },
}
```

This allows the client to make requests to `/api/todos` without CORS issues.

## Browser Support

- Chrome, Firefox, Safari, Edge (latest versions)
- Requires ES2020+ JavaScript support
- Uses modern React 18 APIs

## Future Enhancements

- Filters (all, active, completed)
- Sorting (by date, by title)
- Offline support with localStorage
- Dark mode toggle
- Keyboard shortcuts
- Drag-and-drop reordering
