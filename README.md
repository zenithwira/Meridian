# Meridian Athletic Works — Flipbook Page-Turn Fix

## What was wrong
In the catalogue flipbook, tapping a page on a touch device only turned the
front cover and back cover. Middle spreads did not turn when tapped.

## Root cause
`src/lib/pageFlip.ts` (a vendored copy of StPageFlip) had a broken touch-tap
branch in `UI.onTouchEnd`. A tap called `this.app.flip(u)` where `u` is a
`{x, y}` point, but `PageFlip.flip` routes to `flipToPage` which expects a
**page number**. `getSpreadIndexByPage(u)` compared a number against an
object, always returned `null`, and the flip was skipped. The branch also
set a flag that suppressed the fallback flip in `userStop`. So taps did
nothing. (Swipes and the Prev/Next buttons were never affected, which is
why the covers — reachable via those paths — still turned.)

## The fix
- Added `PageFlip.flipByPoint(point)` which calls the corner-based
  `FlipController.flip(point)` — the same path a mouse click uses.
- Rewrote the tap branch in `onTouchEnd` to call `flipByPoint(u)`.
- Tightened the swipe branch to require `elapsed < swipeTimeout`.

Only `src/lib/pageFlip.ts` changed.

## How to run
```bash
cd meridian_work_fixed
npm ci
npm run build      # outputs a single self-contained dist/index.html
# or for dev:  npm run dev
```

## Verification
Tested in headless Chromium via `agent-browser`:

| Interaction | Result |
|---|---|
| Mobile tap on each middle page | FRONT COVER → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 ✓ |
| Mobile swipe | advances each spread ✓ |
| Mobile corner drag | page-curl animates and snaps ✓ |
| Desktop mouse click | FRONT COVER → 2-3 → 4-5 → 6-7 ✓ |

Before the fix, the same mobile tap test left the book stuck on
`FRONT COVER / 12` for all taps.

See `ROUND_16_FLIPBOOK_FIX_NOTES.txt` for the full change record.
