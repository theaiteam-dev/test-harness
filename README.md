# Test Harness

A minimal Hono API app with a React client used to test A(i)-Team plugin iterations.

## Stack

- **Runtime**: Bun
- **Framework**: Hono (backend), React (client)
- **Tests**: Vitest
- **Styling**: Tailwind CSS

## Structure

```
├── src/                    # Backend (Hono API)
│   ├── index.ts           # App entry point
│   └── routes/            # API route modules
├── client/                # Frontend (React)
│   ├── src/
│   │   ├── App.tsx        # Main app component
│   │   ├── main.tsx       # React entry point
│   │   ├── api/           # API client functions
│   │   ├── components/    # React components
│   │   └── types/         # TypeScript types
│   └── vitest.config.ts   # Client test config
```

## Commands

- `bun run dev` — Start dev server with hot reload (port 3333)
- `bun run test` — Run all tests (backend + client)
- `bun run typecheck` — Type check both backend and client

## Features

### React Todo Client

A fully functional todo application built with React and TypeScript:

**Core Features:**
- **View todos** — Fetch and display todo list from the API
- **Create todos** — Add new todos with validation (title required)
- **Edit todos** — Double-click any todo to edit inline
- **Toggle completion** — Check/uncheck todos to mark as complete
- **Delete todos** — Delete todos with confirmation
- **Error handling** — Displays error messages with dismiss button
- **Loading state** — Shows loading indicator while fetching todos
- **Optimistic updates** — Updates UI immediately with automatic rollback on error
- **Offline resilience** — Network errors caught with helpful messages

**Components:**
- `App` — Main app shell managing todo state and API interactions
- `TodoInput` — Create form with validation for new todos
- `TodoItem` — Todo list item with inline edit, toggle, and delete
- `ErrorBanner` — Error display with dismiss action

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
