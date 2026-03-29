# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Added

#### React Todo Client (M-20260329-003)
- New React + Vite + Tailwind CSS frontend SPA for todo management (#015-#020)
- Todo API client module with fetch-based HTTP requests and error handling (#016)
- TodoItem component with toggle (complete/incomplete), inline edit, and delete functionality (#017)
- CreateTodoForm component with title validation and error states (#018)
- EmptyState and ErrorBanner components for user feedback (#019)
- App component orchestrating full todo lifecycle (create, toggle, edit, delete, list) (#020)
- Client-side optimistic updates with rollback on API errors
- Integration tests for end-to-end todo workflows
- Test coverage for all components and API client
- Tailwind CSS styling with responsive design
- TypeScript configuration for client codebase
- Vitest configuration for client-side unit and integration testing

### Changed

- Updated root `vitest.config.ts` to exclude client tests from backend test runs
- Updated root `ateam.config.json` to include client build and test commands
- Updated root `tsconfig.json` to exclude client directory from root type checking
