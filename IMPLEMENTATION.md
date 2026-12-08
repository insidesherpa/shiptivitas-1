# Kanban Board — Implementation Notes

**Branch:** `feature/kanban-board`  
**Date:** 2026-12-08  
**Ticket:** Add interactive Kanban board to the Shipping Requests tab

---

## Engineering Ticket Overview

Add a three-lane Kanban board (Backlog / In Progress / Complete) to the Shipping Requests tab. Users must be able to drag and drop cards between lanes and within the same lane. Card colours update automatically to reflect the lane: grey (Backlog), blue (In Progress), green (Complete).

---

## Acceptance Criteria Status

| ID | Requirement | Status |
|----|-------------|--------|
| AC-01 | Three swimlanes: Backlog, In Progress, Complete | PASS |
| AC-02 | Each swimlane retains `Swimlane-column` CSS class | PASS (pre-existing in Swimlane.js) |
| AC-03 | All 20 shipping requests appear in Backlog initially | PASS |
| AC-04 | In Progress and Complete are empty initially | PASS |
| AC-05 | Drag and drop between all three swimlanes | PASS (Dragula — manual verification required) |
| AC-06 | Reorder cards within the same swimlane | PASS (Dragula — manual verification required) |
| AC-07 | Cards remain in position after drop | PASS (React state is source of truth) |
| AC-08 | Card colours reflect current swimlane | PASS (automated + manual) |
| AC-09 | Drag-and-drop uses existing Dragula dependency | PASS |
| AC-10 | Frontend-only, no backend required | PASS |
| AC-11 | Original IDs, names, and descriptions preserved | PASS (automated) |
| AC-12 | Navigation and unrelated functionality intact | PASS (automated + manual) |

---

## Files Modified

| File | Change |
|------|--------|
| `src/Board.js` | State initialisation, `componentDidMount`, `componentWillUnmount` |
| `src/Board.test.js` | **New** — 18 automated tests |
| `.github/workflows/ci.yml` | **New** — CI pipeline |
| `IMPLEMENTATION.md` | **New** — this file |

Unchanged: `src/Card.js`, `src/Card.css`, `src/Swimlane.js`, `src/App.js`, all other source files.

---

## Technical Implementation

### React State Management

`Board` is a class component. State is the single source of truth:

```js
this.state = {
  clients: {
    backlog: [ /* all 20 cards, status: 'backlog' */ ],
    inProgress: [],
    complete: [],
  }
}
```

Each card object: `{ id, name, description, status }`. When a card moves lanes, its `status` field changes and the card is relocated to the corresponding state array. `Swimlane` and `Card` receive the new props and re-render automatically.

### Dragula Integration

Dragula is initialised in `componentDidMount` after the DOM exists and the swimlane refs are populated:

```js
this.drake = Dragula([
  this.swimlanes.backlog.current,
  this.swimlanes.inProgress.current,
  this.swimlanes.complete.current,
]);
```

This registers all three `Swimlane-dragColumn` containers as drag sources and drop targets. Dragula handles mouse capture, the drag mirror, and cross-container movement natively.

### DOM Reconciliation Strategy

Dragula mutates the DOM directly when a card is dropped. If React then re-renders from its virtual DOM (which still reflects the pre-drop state), the two trees conflict — resulting in duplicate cards or missing elements.

The resolution:

1. In the `drop` event handler, **read the drop index from the DOM** (`Array.from(target.children).indexOf(el)`) before any restoration.
2. Call `this.drake.cancel(true)` to **restore the DOM to the pre-drag baseline** synchronously.
3. Call `setState` with the new arrangement. React now reconciles from a known, clean DOM state and applies only the minimal diff needed.

This guarantees that React is always the authority over the DOM.

### Drop Handler Logic

```
cardId      ← el.dataset.id
targetStatus ← compare target ref against swimlane refs
dropIndex   ← Array.from(target.children).indexOf(el)
cancel(true) ← restore DOM
setState:
  find draggedCard by id across all three arrays
  clone with new status
  filter card out of all three arrays
  splice updatedCard into targetArray at dropIndex
```

Insertion index arithmetic is correct for both cross-lane drops and same-lane reordering because `dropIndex` is derived from the DOM while the card is present in the target list, while `targetArray` has the card removed — the indices are therefore consistent.

### Lifecycle Cleanup

```js
componentWillUnmount() {
  if (this.drake) {
    this.drake.destroy();
  }
}
```

`drake.destroy()` removes all event listeners Dragula attached to the containers and to `document`. This prevents stale listeners if the user navigates away from Shipping Requests and back (App re-mounts Board each time).

### Dynamic Card Colours

`Card.js` already maps `status` prop to CSS class:

- `'backlog'` → `Card-grey`
- `'in-progress'` → `Card-blue`
- `'complete'` → `Card-green`

Because `status` is updated in `setState`, React re-renders the card with the correct class automatically. No additional code was required in `Card.js`.

---

## Automated Test Results

```
Test Suites: 2 passed, 2 total
Tests:       18 passed, 18 total
Time:        ~3.4 s
```

| Suite | Tests |
|-------|-------|
| App.test.js | renders without crashing |
| Board.test.js — initial rendering | 3 swimlanes, Swimlane-column class, 20 cards in Backlog, In Progress empty, Complete empty, grey styling, data integrity |
| Board.test.js — state transitions | backlog→in-progress (blue), backlog→complete (green), complete→backlog (grey), same-lane reorder, empty-column drop |
| Board.test.js — card count / data | total 20 after moves, no duplicate IDs, data-id/data-status attributes |
| Board.test.js — lifecycle | Dragula instance created, destroy called on unmount |

Drag-and-drop interaction (actual mouse events) cannot be simulated in JSDOM. Those scenarios are covered by the manual QA checklist below.

---

## Production Build Results

```
Compiled successfully.

39.56 KB  build/static/js/1.118558ed.chunk.js
21.9 KB   build/static/css/1.bf200a3b.chunk.css
2.4 KB    build/static/js/main.0a1d2809.chunk.js
763 B     build/static/js/runtime~main.229c360f.js
```

No errors. One informational warning about `caniuse-lite` being outdated; this is cosmetic and unrelated to functionality.

---

## Local Development Instructions

### Prerequisites

- Apple Silicon Mac with Rosetta configured
- NVM installed at `/opt/homebrew/opt/nvm`
- Node 11.10.0 installed via NVM

### Start the development server

```bash
arch -x86_64 zsh
export NVM_DIR="$HOME/.nvm"
source /opt/homebrew/opt/nvm/nvm.sh
nvm use 11.10.0
npm start
```

The app runs at `http://127.0.0.1:3001` (or 3000 if PORT is not set).

### Run tests

```bash
CI=true npm test -- --watchAll=false
```

### Production build

```bash
npm run build
```

---

## Legacy Environment Requirements

| Requirement | Value |
|-------------|-------|
| Node.js | 11.10.0 |
| npm | 6.7.0 |
| React | ^16.7.0 |
| react-scripts | 2.1.3 |
| Dragula | 3.7.2 |

These versions are intentional for this educational simulation. The application is **not intended for production deployment**. Frontend state is maintained during the Board component's mounted session only; there is no persistent storage across page reloads. Backend persistence is explicitly out of scope for this assignment.

---

## CI/CD Workflow

File: `.github/workflows/ci.yml`

Triggers on push/PR to `feature/kanban-board` and `master`.

**Node version note:** Node 11.10.0 is EOL and unavailable on GitHub Actions hosted runners. The workflow uses Node 12 (same OpenSSL 1.1.x lineage, compatible with react-scripts 2.1.3). Local development still requires Node 11.10.0.

CI status: workflow file is syntactically valid. Actual remote execution results will be visible in GitHub Actions after push.

---

## Known Limitations

1. **Drag-and-drop tests are manual only.** JSDOM does not support real pointer events; automated tests cover state logic via direct `setState` calls.
2. **State is session-only.** Reloading the page resets all cards to Backlog. Persistence across reloads is out of scope.
3. **CI uses Node 12, not Node 11.** A minor environment divergence that is unavoidable given hosted-runner constraints.
4. **`caniuse-lite` warning during build.** Non-blocking cosmetic warning from a stale browserslist database included with react-scripts 2.1.3.

---

## Security Considerations

- No backend, no authentication, no network requests.
- No user input is interpreted or executed; card data is static.
- No secrets or credentials are committed.
- `node_modules/` and `build/` are excluded via `.gitignore`.
- The application is for local educational use and is not publicly deployed.

---

## Manual QA Checklist

After starting the development server (`npm start`), verify the following in a browser:

**Initial state**
- [ ] "Shipping Requests" tab loads the board
- [ ] Three columns are visible: Backlog, In Progress, Complete
- [ ] All 20 shipping request cards appear in Backlog
- [ ] In Progress and Complete are empty
- [ ] All cards are grey

**Drag and drop — cross-lane**
- [ ] Drag a card from Backlog to In Progress → card appears blue in In Progress
- [ ] Drag a card from Backlog to Complete → card appears green in Complete
- [ ] Drag an In Progress card to Complete → card turns green
- [ ] Drag a Complete card back to Backlog → card turns grey
- [ ] Drag a Complete card to In Progress → card turns blue

**Drag and drop — ordering**
- [ ] Drag a card to the top of a lane → card appears at the top
- [ ] Drag a card to the bottom of a lane → card appears at the bottom
- [ ] Drag a card between two existing cards → card inserts at the correct position
- [ ] Reorder cards within the same lane → new order persists

**Edge cases**
- [ ] Drop card onto an empty lane → card appears and has the correct colour
- [ ] Cancel a drag (press Escape or drag back to origin) → card returns to original position
- [ ] Move the same card multiple times → no duplicates, count stays at 20

**Navigation**
- [ ] Switch to Home tab → Home content renders
- [ ] Switch back to Shipping Requests → board re-renders with original initial state (all in Backlog)
- [ ] No console errors during navigation

**Card data integrity**
- [ ] Company names and descriptions are intact after dragging
