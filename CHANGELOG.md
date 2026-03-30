# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

## [0.1.0] - 2026-03-30

### Added
- React SPA client for todo API with full CRUD interface (#WI-021, #WI-022, #WI-023, #WI-024, #WI-025, #WI-026)
  - Scaffolded with Vite, React 18, and Tailwind CSS (black-and-white styling)
  - API client module with typed fetch wrappers for todo operations
  - CreateTodoForm component with validation and error handling
  - TodoItem component with inline toggle, edit, and delete actions
  - TodoList component with loading states, empty state, and error banner
  - TodoApp page with state management and background sync
- Proxy configuration for seamless API integration (dev server proxies to Hono API on port 3333)
- Comprehensive test suite with unit tests for all components and integration tests for the full app
