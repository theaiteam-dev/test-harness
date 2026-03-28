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
