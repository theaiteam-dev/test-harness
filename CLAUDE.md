# Test Harness

A minimal Hono API app used to test A(i)-Team plugin iterations.

## Stack

- **Runtime**: Bun
- **Framework**: Hono
- **Tests**: Vitest

## Commands

- `bun run dev` — Start dev server with hot reload (port 3333)
- `bun run test` — Run tests
- `bun run typecheck` — Type check

## Structure

- `src/index.ts` — App entry point and Hono app export
- `src/routes/` — Route modules
- `src/__tests__/` — Test files
