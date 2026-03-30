# Test Harness

A minimal test environment for the A(i)-Team plugin. Includes a Hono API server and a React client for managing todos.

## Features

- **Hono API Server** — RESTful todo API with CRUD operations
- **React SPA Client** — Full-featured todo application with real-time UI updates
- **Vite + Tailwind** — Modern frontend tooling with simple black-and-white styling
- **Full Test Coverage** — Unit tests, integration tests, and type safety

## Stack

### Server
- **Runtime**: Bun
- **Framework**: Hono
- **Tests**: Vitest

### Client
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Testing**: Vitest + React Testing Library

## Getting Started

### Start the Server

```bash
cd /path/to/test-harness
bun run dev
```

Server runs on [http://localhost:3333](http://localhost:3333)

### Start the Client

In a separate terminal:

```bash
cd /path/to/test-harness/client
bun run dev
```

Client runs on [http://localhost:5173](http://localhost:5173) and proxies API requests to the server.

## Running Tests

### Server Tests
```bash
bun run test
```

### Client Tests
```bash
cd client
bun run test
```

### All Tests (Server + Client)
```bash
bun run test && cd client && bun run test
```

### Type Checking
```bash
bun run typecheck
```

## Project Structure

```
.
├── src/                    # Server source (Hono API)
│   ├── index.ts           # App entry point
│   ├── routes/            # Route modules
│   └── __tests__/         # Server tests
├── client/                 # React client application
│   ├── src/
│   │   ├── main.tsx       # Client entry point
│   │   ├── App.tsx        # Root App component
│   │   ├── api/           # API client module
│   │   ├── components/    # React components
│   │   └── __tests__/     # Client tests
│   ├── vite.config.ts     # Vite config with API proxy
│   └── package.json
├── docs/                   # Documentation
└── prd/                    # Product requirements
```

## API Endpoints

The server provides the following RESTful endpoints:

- `GET /api/todos` — Fetch all todos
- `POST /api/todos` — Create a new todo
- `PATCH /api/todos/{id}` — Update a todo (toggle, edit title)
- `DELETE /api/todos/{id}` — Delete a todo

## Client Features

The React client provides:

- **Create** — Add new todos with validation
- **Read** — Load and display all todos with loading states
- **Update** — Toggle completion status and edit titles inline
- **Delete** — Remove todos with confirmation
- **Error Handling** — User-friendly error messages and recovery
- **State Management** — React hooks with background sync

## A(i)-Team Integration

This project uses the A(i)-Team plugin for PRD-driven development. See [CLAUDE.md](./CLAUDE.md) for instructions.

## Documentation

- [React Client Guide](./docs/react-client.md) — Detailed client implementation and usage
