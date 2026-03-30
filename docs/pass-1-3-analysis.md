# pass-1 vs pass-3 vs pass-4: React Todo Client Analysis

**Date:** 2026-03-30
**Project:** React Todo Client SPA (test-harness/client)
**Branches:** `pass-1` (manual) · `pass-3` (A(i)-Team baseline) · `pass-4` (A(i)-Team + fixes)

---

## Overview

This document compares two implementations of the same React Todo Client SPA, built from the same PRD (`prd/ready/react-todo-client.md`). The goal is to evaluate whether the A(i)-Team TDD pipeline improves code quality, test coverage, and delivery reliability over a manual implementation pass.

---

## Methodology

### Phase 1 — Area Analysis (4 parallel QA agents)

Each QA agent reviewed both branches in one area:

| Area | Focus |
|------|-------|
| Code Quality | `App.tsx`, `TodoItem.tsx` — state management, error handling, patterns |
| PRD Coverage | Feature requirements, edge cases, UX behavior |
| Test Quality | Coverage breadth, isolation, failure paths, edge cases |
| Architecture | Component structure, file layout, separation of concerns |

### Phase 2 — Identical Code Audits

An identical code audit was run on each branch to get an apples-to-apples issue count. See [Code Audit Protocol](#code-audit-protocol) below for the full procedure.

---

## Head-to-Head Issue Count

| Severity | pass-1 | pass-3 | pass-4 |
|----------|--------|--------|--------|
| Critical | 1 | 0 | TBD |
| Major | 6 | 9 | TBD |
| Minor | 20 | 18 | TBD |
| **Total** | **27** | **27** | **TBD** |

pass-1 → pass-3: same total count, critical eliminated, majors increased (incomplete API robustness checks).
pass-3 → pass-4: TBD — expected to address the 6 recommendations from the pass-3 audit.

---

## pass-1 Top Issues

### Critical

**Stale closure in `toggleTodo`** — The function captures `todos` from the closure via `[todos]` in its dependency array. If two toggles fire before the first setState resolves, the second one operates on stale data and the first update is lost. Root cause: using `setTodos(todos.map(...))` instead of the functional update form `setTodos(prev => prev.map(...))`.

### Major Issues

| # | Issue | Severity |
|---|-------|----------|
| 1 | Committed ref fragility in TodoItem — `inputRef.current` focus called after state change without `useEffect` guard; can throw on rapid unmount | Major |
| 2 | Loading state only shown on initial fetch — subsequent mutations have no loading indicator | Major |
| 3 | No optimistic updates — mutations wait for server round-trip before updating UI | Major |
| 4 | Concurrent mutation safety — no guard against firing a second mutation while one is in-flight | Major |
| 5 | Checkbox missing `aria-label` — not accessible to screen readers | Major |
| 6 | Double-click is the only edit trigger — keyboard-only users cannot enter edit mode | Major |

### Minor Issues (selected)

- No `AbortController` on fetch — stale responses can overwrite fresh state after unmount or navigation
- No `encodeURIComponent` on URL params — breaks with special characters in todo titles
- No error banner on failed mutations — silent failures visible only in console
- `window.confirm` used for delete confirmation — not testable, blocks the event loop
- No empty-state UI when todo list is empty
- Tests mock `fetch` at module level (not per-test) — test isolation fragility

---

## Code Audit Protocol

This section defines the repeatable audit used on each pass. To audit a new branch, follow these steps exactly.

### Setup

```bash
git checkout <branch-name>
```

Read the following files before starting the audit:

```
client/src/api/todos.ts         (or equivalent API layer)
client/src/App.tsx
client/src/components/TodoItem.tsx
client/src/components/CreateTodoForm.tsx  (or equivalent)
client/src/components/Feedback.tsx        (or equivalent)
client/src/__tests__/                     (all test files)
client/vitest.config.ts
client/tsconfig.json
```

Then run the tests to capture the baseline pass/fail state and any warnings:

```bash
cd client && bun run test 2>&1
```

### Audit Checklist

For each item, mark: **Pass**, **Fail**, or **N/A**. Every Fail becomes a numbered issue with a severity rating.

**Severity scale:**
- **Critical** — data loss, silent corruption, or security risk
- **Major** — user-visible bug, broken feature, or significant test gap
- **Minor** — code smell, missing polish, or low-impact gap

#### State Management

| # | Check |
|---|-------|
| S1 | All `setState` calls that derive from current state use the functional update form (`prev =>`) |
| S2 | No stale closures in `useEffect` or `useCallback` dependency arrays |
| S3 | Optimistic updates include a rollback path on error |
| S4 | Rollback restores items in original sort order |
| S5 | A mutation in-flight guard prevents concurrent conflicting requests |
| S6 | `editValue` local state is re-synced when the parent prop changes mid-edit |

#### API Layer

| # | Check |
|---|-------|
| A1 | `fetchTodos` uses `AbortController` and cleans up on unmount |
| A2 | All URL path segments containing user data are wrapped in `encodeURIComponent` |
| A3 | All API calls handle network errors and surface them to the UI |
| A4 | HTTP error responses (4xx/5xx) are treated as errors, not silent no-ops |
| A5 | Types for request/response shapes are explicit (no `any`) |

#### Component Behaviour

| # | Check |
|---|-------|
| C1 | Delete confirmation does not use `window.confirm` |
| C2 | Inline edit can be triggered by keyboard (not double-click only) |
| C3 | Edit input is focused when edit mode activates |
| C4 | Pressing Escape cancels the edit and restores original value |
| C5 | Pressing Enter or blur commits the edit |
| C6 | Submitting an empty or whitespace-only title is blocked with user feedback |
| C7 | Empty-state UI is shown when the todo list is empty |
| C8 | Error feedback is shown to the user when a mutation fails |
| C9 | Loading state is shown during the initial fetch |

#### Accessibility

| # | Check |
|---|-------|
| AC1 | Checkbox inputs have an `aria-label` or associated `<label>` |
| AC2 | Edit input has an `aria-label` |
| AC3 | Delete and confirm buttons have descriptive accessible names |
| AC4 | Interactive elements are reachable and operable by keyboard alone |

#### Test Quality

| # | Check |
|---|-------|
| T1 | Each component has a dedicated test file |
| T2 | Happy path covered for all CRUD operations |
| T3 | Failure path covered for `createTodo`, `updateTodo`, `deleteTodo` |
| T4 | Validation edge cases covered (empty input, whitespace-only) |
| T5 | `fetch` is mocked per-test (not at module level) to prevent state bleed |
| T6 | No `act()` warnings in test output |
| T7 | Optimistic rollback behaviour is tested |
| T8 | Empty-state and error-state UI are tested |

### Reporting

After completing the checklist, produce a findings table:

```
| # | Area | Issue | Severity |
|---|------|-------|----------|
| 1 | ...  | ...   | Critical / Major / Minor |
```

Then summarise:

```
Critical: N
Major: N
Minor: N
Total: N
```

Add the totals to the Head-to-Head Issue Count table and fill in the relevant pass section in this document.

---

## pass-4 Top Issues

> *To be filled in after the pass-4 run completes.*

### What pass-4 targeted

Based on the pass-3 audit recommendations, pass-4 should specifically address:

1. `AbortController` on initial fetch
2. `encodeURIComponent` on ID-based URL paths
3. `aria-label` on checkbox and edit inputs
4. Keyboard-accessible edit trigger (alongside double-click)
5. Mutation failure-path tests (`createTodo`, `updateTodo`, `deleteTodo`)
6. `act()` wrapping in integration tests

### Critical

TBD

### Major Issues

TBD

### Minor Issues

TBD

---

## pass-3 Top Issues

### Critical

None.

### Major Issues

| # | Issue | Severity |
|---|-------|----------|
| 1 | Missing `AbortController` on fetch — same stale response risk as pass-1 | Major |
| 2 | URL params not encoded — `encodeURIComponent` missing on todo IDs in PATCH/DELETE paths | Major |
| 3 | `editValue` state goes stale when `todo.title` prop changes mid-edit | Major |
| 4 | Concurrent mutation race condition — multiple mutations can fire before the first resolves | Major |
| 5 | `act()` warnings in tests — async state updates not wrapped; test output is noisy | Major |
| 6 | No failure-path tests for `createTodo`, `updateTodo`, `deleteTodo` | Major |
| 7 | Optimistic update rollback does not restore original sort order | Major |
| 8 | `onError` prop in `TodoItem` silently ignored — callers pass it but it's not wired | Major |
| 9 | Integration test mocks too broadly — `fetch` mocked globally, masking real API contract errors | Major |

### Minor Issues (selected)

- Checkbox missing `aria-label` — same a11y gap as pass-1
- Double-click only edit trigger — same keyboard accessibility gap
- `EmptyState` component rendered but not tested in integration tests
- `CreateTodoForm` success path clears input but does not focus it afterward
- No loading skeleton / spinner during initial fetch

---

## Area Analysis Findings

### Code Quality

**pass-1** uses a custom `useTodos` hook to encapsulate state. Clean separation in isolation, but the stale closure critical bug lives inside this hook. No optimistic updates — all mutations are synchronous-wait.

**pass-3** uses flat state management in `App.tsx` with explicit optimistic update + rollback pattern. More verbose but no stale closure risk. `TodoItem` uses controlled local state (`editValue`) for inline editing, which is correct but introduces the prop-sync gap (Major #3 above).

**Winner:** pass-3 — correct state update semantics, explicit rollback, no critical closure bug.

---

### PRD Coverage

Both passes cover all 8 Functional Requirements from the PRD:

| FR | pass-1 | pass-3 |
|----|--------|--------|
| FR-1: List todos | ✓ | ✓ |
| FR-2: Create todo | ✓ | ✓ |
| FR-3: Toggle complete | ✓ | ✓ |
| FR-4: Inline edit | ✓ | ✓ |
| FR-5: Delete todo | ✓ | ✓ |
| FR-6: Persist to API | ✓ | ✓ |
| FR-7: Empty state | ✗ | ✓ |
| FR-8: Error feedback | Partial | ✓ |

**pass-3** covers FR-7 (empty state) and FR-8 (error feedback) more completely. pass-1 has no empty-state UI and no visual feedback on mutation errors.

**Winner:** pass-3 — fuller PRD coverage.

---

### Test Quality

**pass-1 test suite:**
- 18 total tests across 3 files
- Tests cover happy paths for all CRUD operations
- No failure-path tests (network errors, validation errors)
- `fetch` mocked at module level — fragile isolation
- No accessibility assertions

**pass-3 test suite:**
- 32 total tests across 5 files (api, TodoItem, CreateTodoForm, Feedback, App integration)
- Tests cover validation edge cases (empty title, whitespace-only input)
- Still missing failure-path tests for mutations (Major #6)
- `act()` warnings throughout — async state not correctly wrapped
- No accessibility assertions in either pass

**Winner:** pass-3 — more tests, better validation coverage, dedicated component-level test files.

---

### Architecture

**pass-1 structure:**
```
client/src/
  hooks/useTodos.ts         ← custom hook, all state logic
  components/
    AddTodo.tsx
    TodoItem.tsx
    TodoList.tsx
  App.tsx
  api.ts
```

**pass-3 structure:**
```
client/src/
  api/todos.ts              ← typed API layer with generic request<T> helper
  components/
    TodoItem.tsx
    CreateTodoForm.tsx
    Feedback.tsx            ← EmptyState + ErrorBanner
  App.tsx
```

pass-1's hook abstraction is clean but hides the stale closure bug. pass-3 collapses state into `App.tsx` — slightly harder to extract later but no hidden async gotchas. pass-3's `api/todos.ts` is more structured (dedicated file, typed `Todo`/`TodoPatch` interfaces, generic `request<T>` helper).

**Winner:** Tie — different valid approaches. pass-3's API layer is more reusable; pass-1's hook is more portable. pass-3 wins on type safety.

---

## Pipeline Delivery Comparison

| Metric | pass-1 | pass-3 | pass-4 |
|--------|--------|--------|--------|
| Method | Manual | A(i)-Team TDD pipeline | A(i)-Team + targeted fixes |
| Post-commit fixes needed | Yes | No | TBD |
| Tests written first | No | Yes | Yes |
| PRD coverage | Partial (FR-7, FR-8 gaps) | Full | TBD |
| Total issues found in audit | 27 | 27 | TBD |
| Critical issues | 1 | 0 | TBD |
| Test count | 18 | 32 | TBD |

---

## Key Takeaways

### What the Pipeline Improved

1. **Eliminated the critical bug.** The stale closure in `toggleTodo` was caught because Murdock wrote tests that exercised concurrent state updates before B.A. implemented the logic. TDD forced the correct `setTodos(prev => ...)` pattern.

2. **Fuller PRD coverage.** Murdock's test spec explicitly mapped each FR to a test case, surfacing the FR-7/FR-8 gap before implementation started.

3. **No post-commit fixes.** pass-3 shipped clean; pass-1 required a follow-up commit after the stale closure was found in review.

4. **More tests.** 32 vs 18 — dedicated test files per component, validation edge cases covered.

### Where the Pipeline Fell Short

1. **Same total issue count.** 27 issues in both branches. The pipeline did not reduce the overall bug surface — it redistributed severity.

2. **No accessibility coverage.** Both passes missed `aria-label` on checkboxes and keyboard edit triggers. The pipeline has no accessibility-specialist agent; Murdock does not write a11y tests by default.

3. **No API robustness checks.** `AbortController`, `encodeURIComponent`, and network error handling are missing in both passes. These are non-functional requirements the PRD did not explicitly call out — neither a manual developer nor the pipeline caught them.

4. **`act()` warnings not caught.** Lynch's review pass and Amy's probing pass both missed the noisy test output from un-wrapped async state updates.

5. **Major issue count went up in pass-3 (6 → 9).** The optimistic update pattern introduced new categories of failure (rollback order, stale `editValue`, `onError` prop wiring) that didn't exist in pass-1's simpler synchronous model.

---

## Recommendations

### For the Pipeline

| Gap | Recommendation |
|----|----------------|
| Accessibility | Add an a11y checklist to Murdock's test spec template (ARIA roles, keyboard triggers) |
| API robustness | Add NFR-derived test requirements: AbortController, param encoding, network error handling |
| `act()` compliance | Add a lint rule or Amy probe step that flags `act()` warnings in test output |
| Rollback correctness | Murdock should include an optimistic-rollback test case in any feature using optimistic updates |

### For Code (both branches)

1. Add `AbortController` to the initial `fetchTodos` call
2. Add `encodeURIComponent` to all ID-based URL paths
3. Add `aria-label` to all interactive inputs (checkbox, edit input)
4. Add a keyboard-accessible edit trigger (e.g., Edit button alongside double-click)
5. Add mutation failure-path tests for `createTodo`, `updateTodo`, `deleteTodo`
6. Fix `act()` wrapping in integration tests

---

## Conclusion

### pass-1 → pass-3

The A(i)-Team TDD pipeline delivered a measurably more reliable first pass — eliminating the critical stale closure bug, achieving fuller PRD coverage, and shipping without a post-commit fix. Test count nearly doubled (18 → 32).

The pipeline did not reduce the total issue count. The same categories of issues that require explicit specification (accessibility, API robustness, async test correctness) were missed in both passes. The pipeline is only as thorough as its test spec coverage — garbage-in, garbage-out applies to Murdock's test writing just as much as manual development.

The clearest signal: **the A(i)-Team catches what TDD catches.** For well-specified requirements, it outperforms manual development. For under-specified NFRs (a11y, robustness), it does not compensate. The gap to close is upstream: better PRD NFR coverage and richer agent checklists.

### pass-3 → pass-4

> *To be filled in after the pass-4 run and audit complete.*

The key question pass-4 answers: **does feeding the audit findings back into the pipeline (via a revised PRD or richer agent checklists) reduce the total issue count, or does the pipeline introduce a new set of issues at the same rate?**
