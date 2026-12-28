# PukaEngine Web — Engine + Stage Detector (merged)

A web app for **Puka Puka Fight (hololive Dreams)** — a Dobutsu Shogi
variant. Play directly (blue first, against the engine or 2 players),
pick challenge stages 1–50, Freeplay 3×4 / 4×4, or set up your own board,
then click **Solve** and the engine gives you the best move with its score,
mate, and PV. The look is deliberately simple: a **dark blue theme with one
dark blue accent**, plain text buttons and labels, no emoji in the
chrome — the pieces themselves are the 4 logo designs Capek sent,
traced to clean SVG (bold filled whale with white belly cutouts, turtle
and dolphin silhouettes, bold crown with a white diamond cutout and two
bands below), all in one neutral colour (near-black in light mode,
near-white in dark mode, so they stay readable on both themes). Gold
Turtle is the same turtle logo on a gold-tinted cell, with a white glow
+ a gold accent glow. Each board piece also shows small square dots
around it for its move set, arranged on a square frame (corners + edge
midpoints, never on a circle): Leader 8 dots (every direction), Whale 4
diagonal dots, Dolphin 4 orthogonal dots, Turtle
Green 1 dot forward, Turtle Gold 6 dots (all except the backward
diagonals) — mirrored for Rival, whose forward is left. The Light button at the top right
switches to the light theme, and the choice is saved in the browser.
Blue (You) and red (Rival) appear only as low-saturation tints of the
same palette, so nothing clashes. The board cells are a little brighter
than the page background so the board stands out.

**Stage Detector is merged in here** — in Set Up Board mode, next to
the editor there is a Stage Detector panel that live-matches your
board against the Stage 1–50 library: on an exact match it tells you
which stage it is (plus a Play button); otherwise it shows the 3
closest candidates and a **Use Stage N** button copies a candidate's
board into the editor. The old detector (`puka-puka-stage-detector`)
still exists as a separate web app, but this merged version is the main
one.

Live on GitHub Pages: **https://CapekNjor.github.io/puka-puka-engine-web/**

## Files

| File | Contents |
|---|---|
| `index.html` | A single-page web app (UI + editor + solver). No external dependencies. |
| `engine.js` | The engine (JavaScript port of `puka_engine.cpp`) + embedded stage 1–50 data + `detectStage()` (Stage Detector). |
| `README.md` | This file. |

No build step, no login, no upload, no OCR.
Open `index.html` directly in a browser, or run a local server:

```sh
python3 -m http.server 8000
# open http://localhost:8000/
```

## How to use

1. **Stage:** pick a stage from the dropdown (or the ‹ › buttons). The
   board and both sides' hands show up immediately. **Freeplay 3×4** and
   **Freeplay 4×4** sit at the top of the list — the standard Free Play
   starting positions (from holodori.best/tools/puka), no pieces in hand,
   blue moves first — followed by Stage 1–50. Stages 18–20, 33–35,
   48–50 have 4×4 boards, the rest are 3×4.
2. **Play (Play mode, default):** the turn banner above the board is
   always clear — **Blue moves first, Red second**. Tap your piece:
   dots appear on every square it can go to — only legal moves for
   that piece, **no teleport**. Tap a dot to move, or **drag the piece**
   straight to the target square (dropping it on an illegal square snaps
   it back). To drop a piece from your hand, tap the piece in your hand
   then tap an empty square. The opponent defaults to **2 Players** (take
   turns on the same phone); it can be switched to the Engine (Red is
   answered automatically). The hand of the side to move is tinted, so
   it is clear whose turn it is.
   Win/loss/draw shows in the banner; **Undo** takes back your move (+
   the engine's reply), **Skip move** passes the turn without moving
   anything — handy when practising a line or adjusting a position (the
   skipped turn is logged and can be undone), **Engine hint** shows
   the best move without
   playing it — the hint is always calculated at maximum strength
   (depth 10), separate from the opponent **Strength** you picked (6/8/10).
   A live win estimate appears under the board whenever the side to move
   has a forced win — e.g. "Blue wins in 3 moves" (shown for whoever is to
   move; it stays empty when no forced win is found). The hint and
   Solve announce a forced win the same way.
   The hint's origin & target squares get a soft accent outline with a
   gentle glow, and the hinted piece pulses slightly (a small scale
   animation) so the suggestion is easy to spot. A short blip plays when
   you press Engine hint, and a soft chime when the answer is found (both
   follow the Sound on/off toggle). A glowing animated guide line also
   runs from the hinted piece to its target square, with an arrowhead at
   the target end and a ring at the origin, so the direction is clear —
   for a drop hint the line starts at the suggested hand chip.
   If the hint is a drop from hand, the matching hand chip glows too —
   tap that hand piece, then the target square. The Hint button sits
   at the bottom right of the board (no longer in the Play card) so it is
   easy to reach without scrolling; it is hidden in Set Up Board mode.
   The green Try-column lines were removed to keep the board clean; the
   Try column is still explained in the text under the board.
   The **Flip board** button under the board rotates the display 180°
   (mirror) — for reading the position from the 2nd move / Red side,
   e.g. after playing online as Red. Only the display flips; the
   position, rules, and engine stay the same, and the choice is saved in
   the browser. Its state is a soft tint: blue tint means the normal
   view, red tint means flipped.
   There are simple SFX (a hard tap on a move, heavier on a
   capture, and win/draw tones) — made directly with Web Audio, no sound
   files, no downloads. The Sound button at the top right mutes, and the
   choice is saved in the browser. The last move's origin & target
   squares are marked with a soft accent tint so they are easy to spot.
3. **Manual editor (Set Up Board mode):** the editor sits directly
   under the board (no scrolling to reach it). Its palette is
   symmetrical and easy to remember: top row Your pieces
   (crown Leader, whale Whale, dolphin Dolphin, turtle Turtle), bottom row Rival pieces, and an
   erase row below split in two equal halves — Erase clears one
   square, Erase all clears the whole board and both hands
   (Undo brings it back, same as Clear board). Pick a piece, then tap a square on the
   board. Tap the same square to empty it. Placing a Leader moves that
   side's existing Leader — a Leader can't be doubled. Board size can be
   switched 3×4 / 4×4, and hands (Whale/Dolphin/Turtle) can be adjusted
   with the +/− buttons. This mode is for setting up a position — pieces
   can be placed freely here, it's not for playing.
   Next to the editor is the **Stage Detector**: every board change is
   matched live against Stages 1–50 (board only, hands don't count).
   Exact match → "Stage N" + Play button; no match → the 3 closest
   candidates, and the **Use Stage N** button copies a candidate's board
   into the editor. Freeplay 51–52 are not challenge stages, so they are
   not in the detector library.
4. **Solve (Set Up Board mode):** pick a depth (6/8/10), click
   **Solve**. The result: bestmove (e.g. `a2b3`, `T@c2` for a drop,
   `c1d1+` when a Turtle promotes to Gold), score, mate-in-N if there is
   one, and PV. Click **Play move** to play the bestmove on the board.
5. Solve is blocked unless each side has exactly 1 Leader — the counter
   shows under the board.

## Rules (exactly the same as the C++ engine)

Board is 4 columns × 3 or 4 rows. You move right, Rival moves left.

| Piece | Move (1 step) |
|---|---|
| Leader | any direction |
| Whale | diagonal |
| Dolphin | horizontal / vertical |
| Turtle (Green) | forward only |
| Turtle (Gold) | any direction except backward diagonals |

- Each turn: move 1 piece **or** drop 1 recruited piece on an empty
  square.
- A captured enemy piece becomes yours and can be dropped again. A
  captured Turtle Gold reverts to Turtle Green in hand.
- A Turtle Green that **moves** into the far column becomes Gold. If
  dropped directly into that column, it stays Green.
- Win: push the enemy Leader into the water, or **Try** — your Leader
  enters the far column and the opponent can't push it on the next turn.
- Draw if the exact same position appears 3× (tracked while playing
  moves on this page). No legal moves = loss.

## How the engine works

A JavaScript port of `puka_engine.cpp`: negamax + alpha-beta +
transposition table (Map, max 32,768 entries) + move ordering (TT move,
captures, Try, promotions first) + quiescence search (captures + Try +
promotions). Evaluation: Whale 320, Dolphin 300, Turtle 120, Turtle Gold
380, advance bonus, Leader Try-threat bonus, and a −800 penalty when the
Leader is under threat of capture. Search uses iterative deepening with a
~1 second time cap per Solve.

## Test results

Tested with Node before publishing (test scripts are in
`workspace/puka-engine/`: `test_web_perft.js`, `test_web_solve50.js`,
`validate_web_solve50.py`, `test_web_ui_smoke.js`):

- **Perft matches exactly** with an independent Python move-gen for
  stages 1, 2, 5, 12, 18, 33, 50, depths 1–3 — e.g. stage 1: 4/20/106,
  stage 50: 27/383/6790.
- **Solve 52/52 stages legal** (depth 8, 1 sec cap): every bestmove is
  legal according to the Python validator, **18 stages found a forced
  mate**, no crashes. (The C++ engine at depth 9 found 19 mates.)
- **Freeplay 51/52 perft matches** with an independent Python move-gen
  (depths 1–3): 3×4 = 4/17/123, 4×4 = 6/36/300.
- **UI smoke test 102/102 passing**: stage load, solve, play a move, undo,
  Leader-doubling prevention, board size change, Solve blocked on an
  invalid board, plus the blue turn banner in Play mode, night mode
  toggle, 52 stage options (Freeplay 3×4 & 4×4 first, then Stage 1–50),
  sound toggle, and the Stage Detector panel (exact match on Stage 1;
  closest candidate after moving the Leader), board mirror on/off,
  no Try-column lines, the hint outline (including a drop hint outlining
  the hand chip — Stage 4, `D@d1`), the hint guide line following the
  board flip (stage 1 hint a2→b3, checked unflipped and flipped),
  the hint button sitting under the board in Play mode only,
  the default opponent being 2 Players (no engine reply after a Blue
  move), Skip move passing the turn (and undoing cleanly), the
  hand of the side to move tinted, and the live win estimate
  ("Blue wins in 4 moves" on stage 1, also announced by the hint), plus
  the symmetrical setup palette (4 You / 4 Rival / Erase + Erase all
  in equal halves, Erase all clearing the board and Undo restoring it),
  the Flip button's soft blue-normal / red-flipped tint, and the
  no-emoji simple UI (pieces as the sent logo designs, not letters),
  plus the move-set indicator dots on board pieces, the pawn logos
  defined once as SVG symbols (artwork not duplicated), and a repeat
  hint on the same position reusing the cached search, the default
  stage on load being Freeplay 3×4 (picker and board in sync), and
  the Turtle move dot flipping side with the board flip (logo itself unchanged, dots 3.4 px), the hand editor as a tidy 3-column grid per side
  (count on top, − / + below, 44 px targets).
- **Detector tests passing** (`test_detector.js`): 50/50 challenge
  stages detected exactly; 1 changed cell → correct closest candidate
  with diff 1; hands don't affect the result; Freeplay 51–52 and an empty
  board don't match exactly.
- **Play tests 25+ passing** (`test_web_play.js`): teleport rejected,
  turn flips every move, drops (including a Turtle in the far column
  staying Green), and random games from stages 1, 2, 5, 19, 33, 50 ending
  cleanly.
- `index.html` and `engine.js` load no external URLs at all
  (no CDN, fonts, or fetch) — the page runs 100% offline.
- **Performance pass (Dec 29, 2026)**: the search hot path was optimized
  (compact position keys, precomputed move directions, one-pass
  evaluation, quiescence key built once) with identical results — same
  best move, score and node count on the benchmark stages, at roughly
  3–4× the nodes per second (stage 50 depth 8: 5.5 s → 1.7 s for the
  same 448,974 nodes). Within the same time caps the hint, engine
  replies and win estimate now search deeper; Solve found 18 forced
  mates instead of 15. Pawn logos are defined once as SVG symbols and
  referenced with `<use>` (same artwork, index.html 78.7 KB → 70.8 KB),
  hint/win-estimate/engine searches are cached by position, and the
  hint guide line is not redrawn when nothing changed. UI polish in
  the same pass: 4 px spacing grid, sentence-case banner, 44 px touch
  targets, focus rings, press feedback, reduced-motion support.

## Assumptions

- Stages in the library are assumed to be **You to move** (matching the
  in-game "Your turn" screenshots). In the manual editor, the turn can be
  switched to Rival.
- Try on a 4×4 board is assumed to be the far column, same as 3×4.
- Stage data comes from `workspace/puka-puka-stages/stages.json`
  (board + hands). Note: the `fingerprint` column in that file has a typo
  on all-empty rows (extra `-` marks) on 17 stages — the **board** data
  itself was checked correct (4 columns per row, 1 Leader per side), and
  the data embedded in `engine.js` comes from the board, not from the
  fingerprint.
