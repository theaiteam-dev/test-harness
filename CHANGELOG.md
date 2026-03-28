# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

## [0.1.0] - 2026-03-28

### Added

- **React Todo Client** - Single-page application for managing todos with visual interface (#WI-001 through #WI-007)
  - Vite-based React SPA with Tailwind CSS styling (black-and-white palette)
  - Todo API client module with typed HTTP methods
  - Custom `useTodos` hook for centralized state management and API integration
  - AddTodo form component with client-side validation
  - TodoItem component with inline editing, toggle completion, and delete actions
  - TodoList component displaying todos in a list with empty state fallback
  - App shell integrating all components with error handling and loading states
  - API proxy configuration in Vite dev server for seamless backend integration
  - Comprehensive test suite using Vitest and React Testing Library
  - Root-level tsconfig.json and vitest.config.ts updated to exclude client from root checks

### Details

The React client fully implements the todo lifecycle:
- Load and display all todos on mount
- Create new todos with title validation
- Toggle completion status on individual todos
- Edit todo titles inline with blur/enter to confirm
- Delete todos with clear user feedback
- Display API connection errors and validation failures visually
- Show empty state when no todos exist

The implementation follows React best practices including:
- Functional components with hooks
- Proper error boundary handling via error states
- Await-based state updates after API response
- Dependency management and cleanup
- Type-safe component props with separate `.types.ts` files

---

## [0.0.1] - 2026-03-28

### Added

- Initial project setup: Hono test harness API with CRUD endpoints
- Bun runtime configuration
- Vitest test framework
