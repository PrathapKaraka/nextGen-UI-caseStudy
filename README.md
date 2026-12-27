# Alert Console — FE SDE-1 Case Study (Assignment C)

React + TypeScript (Vite) implementation of **Assignment C: Alert Console — Filterable Table with Detail Panel**, built directly in this workspace alongside the original assignment PDFs in `Case Studies/`.

## Run & Test

```bash
npm install
npm run dev       # Start local dev server
npm run test      # Run Vitest + React Testing Library suite
npm run build     # Type-check (tsc -b) and production bundle
```

## Implemented Requirements

1. **Alert Table (`AlertTable`)**
   - 60 deterministically generated alerts (`AL-001`–`AL-060`) with timestamps anchored to the current time, explicitly including `AL-042` (`billing-svc`, `HIGH`, `ESCALATED`).
   - Columns: `ID`, `Source`, `Severity`, `Status`, `Created (newest first)`, and `Action`.
   - Severity chips with WCAG AA contrast: `CRITICAL` (dark red), `HIGH` (red), `MEDIUM` (yellow), `LOW` (green), each paired with a text label and dot indicator.
   - Keyboard-navigable rows (`tabIndex`, `Enter` / `Space` to select).

2. **Combinable Filters (`FilterBar`)**
   - `Status`, `Severity`, and `Source` dropdowns combined with **AND** semantics.
   - Live `Showing N of 60` counter (`aria-live="polite"`).
   - One-click `Clear filters` button.
   - Explicit empty state when zero alerts match.

3. **Detail Panel (`AlertDetailPanel`)**
   - Displays metadata (source, created timestamp, event count, summary) and chronological **state history timeline** including resolution notes.
   - Highlights the selected row in the table and swaps panel content on click.
   - If the selected alert becomes hidden by active filters, it remains inspectable with a contextual notice.

4. **Async Resolve Flow + Optimistic Rollback (`useAlerts`)**
   - `Resolve` action is rendered **only** for `OPEN` and `ESCALATED` alerts (`AUTO_CLOSED` and `RESOLVED` never expose a Resolve control).
   - Inline validation blocks empty and whitespace-only notes.
   - Double-submit guard (`inFlightRef` + disabled controls during the 800 ms simulated save).
   - Filters changed mid-flight never lose the pending update because saves mutate the canonical `alerts` array, not the derived filtered view.
   - **Stretch goal enabled by default:** header toggle **Simulate 20% failure** causes ~20% of mock saves to reject. On submit, the alert flips to `RESOLVED` optimistically with a saving spinner; on rejection, it rolls back cleanly to its snapshot, reopens the form with the user's draft note intact, and shows an error toast (`role="alert"`).

## Architecture & Trade-offs

```text
src/
├── index.css                      # Minimal base reset & CSS variables only
├── data/mockAlerts.ts             # Repeatable 60-alert generator + 800ms mock saveAlert API
├── utils/format.ts                # Pure filter/sort and UTC timestamp formatter
├── hooks/useAlerts.ts             # State management, double-submit guard, optimistic rollback
├── pages/
│   └── AlertConsole/
│       ├── AlertConsoleScreen.tsx
│       ├── AlertConsoleScreen.module.css
│       └── alert.types.ts
├── components/                    # Each component co-located with its CSS Module & *.types.ts
│   ├── Header/
│   ├── FilterBar/
│   ├── AlertTable/
│   ├── AlertBadges/
│   ├── AlertDetailPanel/
│   └── ToastContainer/
└── __tests__/alertConsole.test.tsx
```

**Trade-offs worth mentioning in the walkthrough:**
- **No pagination / virtualization:** 60 rows render instantaneously with sticky headers; for 10,000+ rows, add windowing (e.g., `@tanstack/react-virtual`) and server-side filtering/pagination.
- **Local state hook vs. Redux/Zustand:** A single `useAlerts` hook keeps the bundle tiny and avoids boilerplate for one screen; for multi-page ops consoles, promote alerts to TanStack Query (server cache + optimistic mutations) or Redux Toolkit.
- **Per-alert saving state:** Tracking in-flight IDs in a `Set` / map lets operators resolve multiple alerts independently without blocking the whole UI.
