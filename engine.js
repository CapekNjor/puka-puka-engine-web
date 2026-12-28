/* PukaEngine (JS port) - engine for Puka Puka Fight (hololive Dreams),
   a Dobutsu Shogi variant. Faithful port of puka_engine.cpp (C++):
   same rules, same move generation, same evaluation values, same search
   (negamax + alpha-beta + transposition table + quiescence).
   No dependencies. Works in the browser and in Node (for tests).
   Board: 4 cols x 3 or 4 rows. You move right (+col), Rival moves left.
   Pieces: Leader 1 any dir; Whale 1 diagonal; Dolphin 1 orthogonal;
   Turtle (Green) 1 forward, promotes to Gold when it MOVES into the far
   column (col 4 for You, col 1 for Rival), NOT when dropped there;
   Turtle Gold 1 any except back-diagonals.
   Win: capture the Rival Leader, or Try (Leader to far column and the
   opponent cannot capture it on the next move). Draw on 3x repetition
   (tracked by the game/UI, not by the search alone). No legal moves = loss.
*/
'use strict';

const YOU = 0, RIVAL = 1;
const EMPTY = 0, LEADER = 1, WHALE = 2, DOLPHIN = 3, TURTLE = 4, GOLD = 5;
const INF = 1000000, MATE = 900000, MAXPLY = 128;
const VAL = [0, 0, 320, 300, 120, 380]; // L, W, D, T, G (Leader = 0: capturing it is mate)
const TT_CAP = 32768; // transposition table entries (Map, oldest evicted first)

const TYPE_CHAR = { 1: 'L', 2: 'W', 3: 'D', 4: 'T', 5: 'G' };
const CHAR_TYPE = { L: 1, W: 2, D: 3, T: 4, G: 5, l: 1, w: 2, d: 3, t: 4, g: 5 };

// All 50 challenge stages, embedded (no fetch at runtime).
// b: rows top-to-bottom, each 4 chars: '.' empty, uppercase = You,
// lowercase = Rival, L/W/D/T/G = Leader/Whale/Dolphin/Turtle/Gold.
// yh/rh: hand pieces as letters (W/D/T), '' = empty.
const STAGES = [{"n":1,"rows":3,"cols":4,"b":["LDT.","WT.l","D..w"],"yh":"","rh":""},{"n":2,"rows":3,"cols":4,"b":[".WD.","L...","DW.l"],"yh":"","rh":"TT"},{"n":3,"rows":3,"cols":4,"b":["DWW.","D..t",".Ltl"],"yh":"","rh":""},{"n":4,"rows":3,"cols":4,"b":["wtl.","t.w.","..LD"],"yh":"D","rh":""},{"n":5,"rows":3,"cols":4,"b":[".LD.","....",".WWl"],"yh":"TT","rh":"D"},{"n":6,"rows":3,"cols":4,"b":["TL..","..dl","DW.."],"yh":"T","rh":"W"},{"n":7,"rows":3,"cols":4,"b":[".t.W","D.t.","Lw.l"],"yh":"D","rh":""},{"n":8,"rows":3,"cols":4,"b":[".d..","LtW.","..lt"],"yh":"WD","rh":""},{"n":9,"rows":3,"cols":4,"b":[".l.W","....","L..D"],"yh":"WD","rh":"TT"},{"n":10,"rows":3,"cols":4,"b":["..Tw",".L.l",".DTw"],"yh":"D","rh":""},{"n":11,"rows":3,"cols":4,"b":[".tT.","L...","..l."],"yh":"WDD","rh":"W"},{"n":12,"rows":3,"cols":4,"b":["WdD.",".tW.","L.lt"],"yh":"","rh":""},{"n":13,"rows":3,"cols":4,"b":["Twl.","L..d","W..d"],"yh":"T","rh":""},{"n":14,"rows":3,"cols":4,"b":["WL..","D.tw","d.tl"],"yh":"","rh":""},{"n":15,"rows":3,"cols":4,"b":["..d.","W.lt","Lt.."],"yh":"WD","rh":""},{"n":16,"rows":3,"cols":4,"b":[".d.l","..D.","WLTt"],"yh":"","rh":"W"},{"n":17,"rows":3,"cols":4,"b":["....","L.tt",".dlw"],"yh":"WD","rh":""},{"n":18,"rows":4,"cols":4,"b":[".t.W",".w.l",".Ld.","...D"],"yh":"T","rh":""},{"n":19,"rows":4,"cols":4,"b":["LT.l",".dw.","....","w.Td"],"yh":"","rh":""},{"n":20,"rows":4,"cols":4,"b":[".D..",".W.l","Ltw.",".TD."],"yh":"","rh":""},{"n":21,"rows":3,"cols":4,"b":[".t..","DLw.","td.l"],"yh":"W","rh":""},{"n":22,"rows":3,"cols":4,"b":[".Wl.",".T..","..LW"],"yh":"T","rh":"DD"},{"n":23,"rows":3,"cols":4,"b":[".wW.","dD.t","L.l."],"yh":"T","rh":""},{"n":24,"rows":3,"cols":4,"b":["DW.l","..t.",".L.d"],"yh":"T","rh":"W"},{"n":25,"rows":3,"cols":4,"b":["d..l","dT..",".L.t"],"yh":"WW","rh":""},{"n":26,"rows":3,"cols":4,"b":["dwt.","D...","L.l."],"yh":"WT","rh":""},{"n":27,"rows":3,"cols":4,"b":["D.l.","Lt.D","WWt."],"yh":"","rh":""},{"n":28,"rows":3,"cols":4,"b":["....","Ldl.","WTt."],"yh":"D","rh":"W"},{"n":29,"rows":3,"cols":4,"b":["D.lW",".tw.","L..D"],"yh":"T","rh":""},{"n":30,"rows":3,"cols":4,"b":["..w.","L.l.","dDtt"],"yh":"W","rh":""},{"n":31,"rows":3,"cols":4,"b":["D..l",".Wdw",".LTt"],"yh":"","rh":""},{"n":32,"rows":3,"cols":4,"b":["w...","...l","L.td"],"yh":"WDT","rh":""},{"n":33,"rows":4,"cols":4,"b":["....","W.TW","Lt..","...l"],"yh":"","rh":"DD"},{"n":34,"rows":4,"cols":4,"b":["..T.","Lw..",".d.D","W.lt"],"yh":"","rh":""},{"n":35,"rows":4,"cols":4,"b":["....","..wl","LTwt","..D."],"yh":"D","rh":""},{"n":36,"rows":3,"cols":4,"b":[".LdW",".w.t","..tl"],"yh":"D","rh":""},{"n":37,"rows":3,"cols":4,"b":["LT..","..Td","wWl."],"yh":"D","rh":""},{"n":38,"rows":3,"cols":4,"b":[".wt.","T..l","LW.d"],"yh":"D","rh":""},{"n":39,"rows":3,"cols":4,"b":["WD.l",".td.","WL.t"],"yh":"","rh":""},{"n":40,"rows":3,"cols":4,"b":[".wl.",".Tt.",".LD."],"yh":"D","rh":"W"},{"n":41,"rows":3,"cols":4,"b":["...l","....","LWdw"],"yh":"DTT","rh":""},{"n":42,"rows":3,"cols":4,"b":[".tlw","L..d","...d"],"yh":"WT","rh":""},{"n":43,"rows":3,"cols":4,"b":["L...",".Dd.","W.tl"],"yh":"W","rh":"T"},{"n":44,"rows":3,"cols":4,"b":["...D","LT..","..dl"],"yh":"T","rh":"WW"},{"n":45,"rows":3,"cols":4,"b":[".DW.","L.lt","D.wt"],"yh":"","rh":""},{"n":46,"rows":3,"cols":4,"b":["w...","LDt.","..l."],"yh":"WT","rh":"D"},{"n":47,"rows":3,"cols":4,"b":["L...","DTdw","W.tl"],"yh":"","rh":""},{"n":48,"rows":4,"cols":4,"b":["..t.","Lt..","W.l.","d..w"],"yh":"D","rh":""},{"n":49,"rows":4,"cols":4,"b":["L.l.","....","....","T.DW"],"yh":"W","rh":"DT"},{"n":50,"rows":4,"cols":4,"b":["L...",".W..","...w","..lt"],"yh":"DT","rh":"W"},
// Free Play starting positions (from holodori.best/tools/puka — standard
// opening layout, no hand pieces). Blue (You) to move first.
{"n":51,"name":"Freeplay 3×4","rows":3,"cols":4,"b":["W..d","LTtl","D..w"],"yh":"","rh":""},
{"n":52,"name":"Freeplay 4×4","rows":4,"cols":4,"b":["W..t","L..d","D..l","T..w"],"yh":"","rh":""}];

function farCol(side, cols) { return side === YOU ? cols - 1 : 0; }
function codeOf(side, type) { return side === YOU ? type : -type; }
function sideOf(code) { return code > 0 ? YOU : RIVAL; }
function typeOf(code) { return code < 0 ? -code : code; }

function newPosition(rows, cols) {
  return {
    rows, cols,
    b: Array.from({ length: rows }, () => Array(cols).fill(0)),
    hand: [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]],
    side: YOU,
    terminal: 0 // 0 none, 1 You wins, 2 Rival wins, 3 draw
  };
}
function clonePosition(p) {
  const b = new Array(p.rows);
  for (let r = 0; r < p.rows; r++) b[r] = p.b[r].slice();
  return {
    rows: p.rows, cols: p.cols, b,
    hand: [p.hand[0].slice(), p.hand[1].slice()],
    side: p.side, terminal: p.terminal
  };
}
// Deterministic position key (board + hands + side to move), used for the
// transposition table and for repetition tracking. Compact char-code form
// (rows, side, one char per cell, hand counts) — built at every search
// node, so it stays short and allocation-light. Cols is always 4.
function posKey(p) {
  let s = p.rows + '' + p.side;
  for (let r = 0; r < p.rows; r++) {
    const row = p.b[r];
    for (let c = 0; c < 4; c++) s += String.fromCharCode(102 + row[c]); // code -5..5 -> a..k
  }
  for (let t = WHALE; t <= TURTLE; t++) s += String.fromCharCode(97 + p.hand[0][t]);
  for (let t = WHALE; t <= TURTLE; t++) s += String.fromCharCode(97 + p.hand[1][t]);
  return s;
}

function stageToPosition(st) {
  const p = newPosition(st.rows, st.cols);
  for (let r = 0; r < st.rows; r++) {
    for (let c = 0; c < st.cols; c++) {
      const ch = st.b[r][c];
      if (!ch || ch === '.') continue;
      const t = CHAR_TYPE[ch];
      const side = (ch >= 'A' && ch <= 'Z') ? YOU : RIVAL;
      p.b[r][c] = codeOf(side, t);
    }
  }
  for (const ch of (st.yh || '')) { let t = CHAR_TYPE[ch]; if (t === GOLD) t = TURTLE; if (t) p.hand[YOU][t]++; }
  for (const ch of (st.rh || '')) { let t = CHAR_TYPE[ch]; if (t === GOLD) t = TURTLE; if (t) p.hand[RIVAL][t]++; }
  p.side = YOU; // challenge stages start with Your turn (same as the C++ engine)
  return p;
}

function positionToFen(p) {
  let s = '';
  for (let r = 0; r < p.rows; r++) {
    if (r) s += '/';
    for (let c = 0; c < p.cols; c++) {
      const code = p.b[r][c];
      if (!code) s += '.';
      else { const ch = TYPE_CHAR[typeOf(code)]; s += sideOf(code) === YOU ? ch : ch.toLowerCase(); }
    }
  }
  s += p.side === YOU ? ' y ' : ' r ';
  const handStr = (side) => {
    let h = '';
    for (let t = WHALE; t <= TURTLE; t++) for (let i = 0; i < p.hand[side][t]; i++) h += TYPE_CHAR[t];
    return h || '-';
  };
  return s + handStr(YOU) + ' ' + handStr(RIVAL);
}

// Move directions per piece type and side, precomputed once (genMoves and
// canCaptureSquare run at every search node). Order matches the original
// getDirs exactly, so move ordering and search results are unchanged.
const DIRS = (() => {
  const sym = dirs => [dirs, dirs]; // symmetric pieces: same for both sides
  const fwd = make => [make(1), make(-1)]; // forward = +col for You, -col for Rival
  return {
    [LEADER]: sym([[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]]),
    [WHALE]: sym([[-1, -1], [-1, 1], [1, -1], [1, 1]]),
    [DOLPHIN]: sym([[-1, 0], [1, 0], [0, -1], [0, 1]]),
    [TURTLE]: fwd(f => [[0, f]]),
    [GOLD]: fwd(f => [[0, f], [-1, f], [1, f], [-1, 0], [1, 0], [0, -f]])
  };
})();
const NO_DIRS = [];
function getDirs(type, side) {
  const d = DIRS[type];
  return d ? d[side] : NO_DIRS;
}
function inBoard(p, r, c) { return r >= 0 && r < p.rows && c >= 0 && c < p.cols; }

// Can `attacker` capture the piece on (lr, lc) with a board move? (Drops can't capture.)
function canCaptureSquare(p, attacker, lr, lc) {
  for (let r = 0; r < p.rows; r++) for (let c = 0; c < p.cols; c++) {
    const code = p.b[r][c];
    if (!code || sideOf(code) !== attacker) continue;
    for (const [dr, dc] of getDirs(typeOf(code), attacker)) {
      if (r + dr === lr && c + dc === lc) return true;
    }
  }
  return false;
}

function genMoves(p, capturesOnly) {
  const moves = [];
  const side = p.side, far = farCol(side, p.cols);
  for (let r = 0; r < p.rows; r++) for (let c = 0; c < p.cols; c++) {
    const code = p.b[r][c];
    if (!code || sideOf(code) !== side) continue;
    const t = typeOf(code);
    for (const [dr, dc] of getDirs(t, side)) {
      const nr = r + dr, nc = c + dc;
      if (!inBoard(p, nr, nc)) continue;
      const target = p.b[nr][nc];
      if (target && sideOf(target) === side) continue;
      const cap = target ? typeOf(target) : EMPTY;
      const isTry = (t === LEADER && nc === far);
      const isPromo = (t === TURTLE && nc === far);
      if (capturesOnly && cap === EMPTY && !isTry && !isPromo) continue;
      moves.push({ fr: r, fc: c, tr: nr, tc: nc, piece: t, captured: cap, isDrop: false, isPromotion: isPromo, isTry });
    }
  }
  if (!capturesOnly) {
    // Drops: hand pieces W/D/T onto any empty square. No promotion on drop.
    for (let t = WHALE; t <= TURTLE; t++) {
      if (p.hand[side][t] <= 0) continue;
      for (let r = 0; r < p.rows; r++) for (let c = 0; c < p.cols; c++) {
        if (p.b[r][c]) continue;
        moves.push({ fr: -1, fc: -1, tr: r, tc: c, piece: t, captured: EMPTY, isDrop: true, isPromotion: false, isTry: false });
      }
    }
  }
  return moves;
}

function applyMove(p, m) {
  const q = clonePosition(p);
  const side = p.side;
  q.side = 1 - side;
  q.terminal = 0;
  if (m.isDrop) {
    q.hand[side][m.piece]--;
    q.b[m.tr][m.tc] = codeOf(side, m.piece);
  } else {
    if (m.captured) {
      const demoted = (m.captured === GOLD) ? TURTLE : m.captured; // captured Gold reverts to Green
      q.hand[side][demoted]++;
    }
    q.b[m.fr][m.fc] = 0;
    const nt = m.isPromotion ? GOLD : m.piece;
    q.b[m.tr][m.tc] = codeOf(side, nt);
    if (m.captured === LEADER) {
      q.terminal = side === YOU ? 1 : 2; // Leader knocked into the water
    } else if (m.isTry) {
      // Try succeeds only if the opponent cannot knock this Leader off.
      if (!canCaptureSquare(q, q.side, m.tr, m.tc)) q.terminal = side === YOU ? 1 : 2;
    }
  }
  return q;
}

function evaluate(p) {
  // Score from the side-to-move's perspective. Same values as the C++ engine.
  // One board pass: material/progress plus Leader positions for the danger
  // check (this runs at every quiescence node).
  const score = [0, 0];
  const leaders = [[], []]; // [side] -> [r, c, r, c, ...]
  for (let r = 0; r < p.rows; r++) for (let c = 0; c < p.cols; c++) {
    const code = p.b[r][c];
    if (!code) continue;
    const s = sideOf(code), t = typeOf(code);
    let v = VAL[t];
    const progress = (s === YOU) ? c : (p.cols - 1 - c); // 0..3 toward enemy
    v += progress * 8;
    if (t === TURTLE) v += progress * 14; // wants to promote
    if (t === LEADER) { v += progress * 25; leaders[s].push(r, c); } // Try threat
    if (t === TURTLE && progress === p.cols - 2) v += 40; // one step from Gold
    score[s] += v;
  }
  for (let s = 0; s < 2; s++) for (let t = WHALE; t <= TURTLE; t++) score[s] += p.hand[s][t] * (VAL[t] + 15);
  // Leader in danger: opponent can capture it next move.
  for (let s = 0; s < 2; s++) {
    const L = leaders[s];
    for (let i = 0; i < L.length; i += 2) {
      if (canCaptureSquare(p, 1 - s, L[i], L[i + 1])) score[s] -= 800;
    }
  }
  return score[p.side] - score[1 - p.side];
}

function sqName(r, c) { return String.fromCharCode(97 + c) + (r + 1); }
function moveToString(m) {
  if (!m || !m.piece) return '0000';
  if (m.isDrop) return TYPE_CHAR[m.piece] + '@' + sqName(m.tr, m.tc);
  let s = sqName(m.fr, m.fc) + sqName(m.tr, m.tc);
  if (m.isPromotion) s += '+';
  return s;
}
function movesEqual(a, b) {
  return a && b && a.fr === b.fr && a.fc === b.fc && a.tr === b.tr && a.tc === b.tc && a.piece === b.piece && a.isDrop === b.isDrop;
}
function parseMoveString(p, tok) {
  for (const m of genMoves(p, false)) if (moveToString(m) === tok) return m;
  return null;
}

// ---- Search ----
let TT = new Map();
let NODES = 0, STOP_SEARCH = false, DEADLINE = 0;

function ttSet(key, entry) {
  if (!TT.has(key) && TT.size >= TT_CAP) {
    const oldest = TT.keys().next().value; // Map keeps insertion order
    if (oldest !== undefined) TT.delete(oldest);
  }
  TT.set(key, entry);
}
function checkTime() {
  if ((NODES & 2047) === 0 && Date.now() >= DEADLINE) STOP_SEARCH = true;
}
function orderScore(m, ttMove) {
  if (ttMove && movesEqual(m, ttMove)) return 1000000;
  let s = 0;
  if (m.captured) s += 10000 + VAL[m.captured] * 10 - VAL[m.piece];
  if (m.isTry) s += 9000;
  if (m.isPromotion) s += 500;
  if (m.isDrop) s -= 50;
  return s;
}
function orderMoves(moves, ttMove) {
  for (const m of moves) m._ord = orderScore(m, ttMove);
  moves.sort((a, b) => b._ord - a._ord);
  return moves;
}

function qsearch(p, alpha, beta, ply, stack) {
  if (p.terminal === 3) return 0;
  if (p.terminal) return -MATE + ply;
  const key = posKey(p); // built once, not once per ancestor
  for (let i = 0; i < ply; i++) if (stack[i] === key) return 0; // repetition in path = draw
  NODES++; checkTime(); if (STOP_SEARCH) return 0;
  const stand = evaluate(p);
  if (stand >= beta) return beta;
  if (stand > alpha) alpha = stand;
  if (ply >= MAXPLY - 1) return alpha;
  stack[ply] = key;
  const moves = orderMoves(genMoves(p, true), null); // captures + Try + promotions only
  for (const m of moves) {
    const q = applyMove(p, m);
    const s = -qsearch(q, -beta, -alpha, ply + 1, stack);
    if (STOP_SEARCH) return 0;
    if (s > alpha) alpha = s;
    if (alpha >= beta) break;
  }
  return alpha;
}

function search(p, depth, alpha, beta, ply, stack) {
  if (STOP_SEARCH) return 0;
  if (p.terminal === 3) return 0;
  if (p.terminal) return -MATE + ply; // side to move just lost (Leader gone / Try won)
  const key = posKey(p);
  for (let i = 0; i < ply; i++) if (stack[i] === key) return 0; // repetition in path = draw
  if (depth <= 0) return qsearch(p, alpha, beta, ply, stack);
  NODES++; checkTime(); if (STOP_SEARCH) return 0;
  stack[ply] = key;
  const alphaOrig = alpha;
  let ttMove = null;
  const e = TT.get(key);
  if (e && e.depth >= depth) {
    ttMove = e.best;
    if (e.flag === 0) return e.score;
    if (e.flag === 1 && e.score <= alpha) return e.score;
    if (e.flag === 2 && e.score >= beta) return e.score;
  }
  const moves = orderMoves(genMoves(p, false), ttMove);
  if (moves.length === 0) return -MATE + ply; // no legal moves = loss
  let best = -INF, bestMove = null;
  for (const m of moves) {
    const q = applyMove(p, m);
    const s = -search(q, depth - 1, -beta, -alpha, ply + 1, stack);
    if (STOP_SEARCH) return 0;
    if (s > best) { best = s; bestMove = m; }
    if (s > alpha) alpha = s;
    if (alpha >= beta) break;
  }
  const flag = (best <= alphaOrig) ? 1 : (best >= beta ? 2 : 0);
  ttSet(key, { depth, flag, score: best, best: bestMove });
  return best;
}

// Iterative deepening. timeMs caps the search (~1s by default).
// Returns {best, bestStr, score, pv, pvStr, nodes, depth, mate, mateIn, timeMs}.
function searchRoot(pos, maxDepth, timeMs) {
  timeMs = timeMs == null ? 1000 : timeMs;
  maxDepth = maxDepth || 8;
  TT = new Map();
  NODES = 0; STOP_SEARCH = false;
  DEADLINE = Date.now() + timeMs;
  const t0 = Date.now();
  const res = { best: null, bestStr: '0000', score: 0, pv: [], pvStr: '', nodes: 0, depth: 0, mate: false, mateIn: 0, timeMs: 0 };
  const stack = new Array(MAXPLY).fill(null);
  const rootKey = posKey(pos);
  for (let depth = 1; depth <= maxDepth && !STOP_SEARCH; depth++) {
    const moves = orderMoves(genMoves(pos, false), (TT.get(rootKey) || {}).best || null);
    if (moves.length === 0) break;
    let alpha = -INF; const beta = INF;
    let bestScore = -INF, bestMove = moves[0], pv = [];
    for (const m of moves) {
      const q = applyMove(pos, m);
      const s = -search(q, depth - 1, -beta, -alpha, 1, stack);
      if (STOP_SEARCH) break;
      if (s > bestScore) {
        bestScore = s; bestMove = m;
        pv = [m];
        // Follow TT for the rest of the PV (best effort).
        let cur = q, guard = 0;
        while (guard++ < 32) {
          const ce = TT.get(posKey(cur));
          if (!ce || !ce.best) break;
          pv.push(ce.best);
          cur = applyMove(cur, ce.best);
          if (cur.terminal) break;
        }
      }
      if (s > alpha) alpha = s;
    }
    if (STOP_SEARCH) break;
    res.best = bestMove; res.bestStr = moveToString(bestMove);
    res.score = bestScore; res.pv = pv; res.pvStr = pv.map(moveToString).join(' ');
    res.depth = depth; res.nodes = NODES;
    if (bestScore > MATE - 1000 || bestScore < -MATE + 1000) break; // forced mate found
  }
  res.nodes = NODES;
  res.timeMs = Date.now() - t0;
  if (res.score > MATE - 1000) { res.mate = true; res.mateIn = Math.floor((MATE - res.score + 1) / 2); }
  return res;
}

// ---- Stage Detector ----
// Match a board against the challenge library (stages 1-50 only; Freeplay
// 51-52 are starting positions, not challenge stages). Board only — hands
// are not part of the match, same as the standalone detector app.
// Returns { exact: n|null, cands: [{ n, diff, diffIdx }] } with the 3
// nearest same-size stages, sorted by fewest differing cells, then number.
function detectStage(p) {
  const cands = [];
  for (const st of STAGES) {
    if (st.n > 50 || st.rows !== p.rows) continue;
    const q = stageToPosition(st);
    let diff = 0; const diffIdx = [];
    for (let r = 0; r < p.rows; r++) for (let c = 0; c < p.cols; c++) {
      if (q.b[r][c] !== p.b[r][c]) { diff++; diffIdx.push(r * 4 + c); }
    }
    cands.push({ n: st.n, diff, diffIdx });
  }
  cands.sort((a, b) => a.diff - b.diff || a.n - b.n);
  const top = cands.slice(0, 3);
  return { exact: top.length && top[0].diff === 0 ? top[0].n : null, cands: top };
}

function perft(p, depth) {
  if (depth === 0) return 1;
  if (p.terminal) return 1;
  const moves = genMoves(p, false);
  if (depth === 1) return moves.length;
  let total = 0;
  for (const m of moves) total += perft(applyMove(p, m), depth - 1);
  return total;
}

const PukaEngine = {
  YOU, RIVAL, EMPTY, LEADER, WHALE, DOLPHIN, TURTLE, GOLD, INF, MATE,
  VAL, STAGES,
  newPosition, clonePosition, posKey, stageToPosition, positionToFen,
  genMoves, applyMove, evaluate, canCaptureSquare,
  sqName, moveToString, parseMoveString,
  searchRoot, perft, detectStage
};
if (typeof module !== 'undefined' && module.exports) module.exports = PukaEngine;
if (typeof window !== 'undefined') window.PukaEngine = PukaEngine;
