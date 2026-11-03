export const contracts = [
  { name: "Chuva", seed: 1739, target: 900, moves: 10 },
  { name: "Folia", seed: 4813, target: 2000, moves: 14 },
  { name: "Estouro", seed: 9011, target: 2600, moves: 18 },
];
export const shapes = ["Sol", "Estrela", "Losango", "Gota", "Trevo"];
const random = (seed) => (Math.imul(seed, 1664525) + 1013904223) >>> 0;
export const adjacent = (a, b) =>
  Number.isInteger(a) &&
  Number.isInteger(b) &&
  a >= 0 &&
  b >= 0 &&
  a < 36 &&
  b < 36 &&
  Math.abs((a % 6) - (b % 6)) +
    Math.abs(Math.floor(a / 6) - Math.floor(b / 6)) ===
    1;
export function matches(board) {
  const found = new Set();
  for (let axis = 0; axis < 2; axis++)
    for (let line = 0; line < 6; line++) {
      let start = 0;
      for (let pos = 1; pos <= 6; pos++) {
        const index = (p) => (axis ? p * 6 + line : line * 6 + p);
        if (pos < 6 && board[index(pos)].type === board[index(start)].type)
          continue;
        if (pos - start >= 3)
          for (let k = start; k < pos; k++) found.add(index(k));
        start = pos;
      }
    }
  return [...found].sort((a, b) => a - b);
}
export function swap(board, a, b) {
  const out = [...board];
  [out[a], out[b]] = [out[b], out[a]];
  return out;
}
export function legal(board) {
  const moves = [];
  for (let i = 0; i < 36; i++)
    for (const j of [i + 1, i + 6])
      if (adjacent(i, j) && matches(swap(board, i, j)).length)
        moves.push([i, j]);
  return moves;
}
export function stable(seed, nextId = 1) {
  let board = [];
  for (let attempt = 0; attempt < 128; attempt++) {
    board = [];
    for (let i = 0; i < 36; i++) {
      let type;
      do {
        seed = random(seed);
        type = seed % 5;
      } while (
        (i % 6 >= 2 &&
          board[i - 1].type === type &&
          board[i - 2].type === type) ||
        (i >= 12 && board[i - 6].type === type && board[i - 12].type === type)
      );
      board.push({ id: nextId + i, type });
    }
    if (legal(board).length) return { board, seed, nextId: nextId + 36 };
  }
  // Deterministic stable fallback with an explicit legal swap (1,7).
  const types = Array.from(
    { length: 36 },
    (_, i) => ((i % 6) + Math.floor(i / 6) * 2) % 5,
  );
  types[0] = 0;
  types[1] = 1;
  types[2] = 0;
  types[7] = 0;
  board = types.map((type, i) => ({ type, id: nextId + i }));
  if (matches(board).length || !legal(board).length)
    throw Error("Invalid fallback board");
  return { board, seed, nextId: nextId + 36 };
}
export function create(contract = 0) {
  const c = contracts[contract];
  return {
    contract,
    ...stable(c.seed),
    score: 0,
    left: c.moves,
    turns: 0,
    status: "playing",
    aided: false,
    lastChain: 0,
    refreshes: 0,
  };
}
export function drop(board, removed, seed, nextId) {
  const out = Array(36).fill(null);
  for (let x = 0; x < 6; x++) {
    const remaining = [];
    for (let y = 5; y >= 0; y--) {
      const i = y * 6 + x;
      if (!removed.includes(i)) remaining.push(board[i]);
    }
    let y = 5;
    for (const tile of remaining) out[y-- * 6 + x] = tile;
    while (y >= 0) {
      seed = random(seed);
      out[y-- * 6 + x] = { id: nextId++, type: seed % 5 };
    }
  }
  return { board: out, seed, nextId };
}
export function turn(s, a, b) {
  if (s.status !== "playing" || !adjacent(a, b))
    return { state: s, frames: [] };
  let board = swap(s.board, a, b),
    hit = matches(board);
  if (!hit.length) return { state: s, frames: [] };
  let seed = s.seed,
    nextId = s.nextId,
    points = s.score,
    chain = 0,
    refreshes = s.refreshes;
  const frames = [];
  while (hit.length && chain < 32) {
    chain++;
    const delta = hit.length * 10 * Math.min(chain, 8);
    points += delta;
    frames.push({ board, matched: hit, chain, score: points, phase: "clear" });
    const d = drop(board, hit, seed, nextId);
    board = d.board;
    seed = d.seed;
    nextId = d.nextId;
    frames.push({ board, matched: [], chain, score: points, phase: "fall" });
    hit = matches(board);
  }
  const renewal = ensurePlayable(board, seed, nextId, hit.length > 0);
  board = renewal.board;
  seed = renewal.seed;
  nextId = renewal.nextId;
  if (renewal.renewed) refreshes++;
  const left = s.left - 1,
    status =
      points >= contracts[s.contract].target
        ? "won"
        : left === 0
          ? "lost"
          : "playing";
  return {
    state: {
      ...s,
      board,
      seed,
      nextId,
      score: points,
      left,
      turns: s.turns + 1,
      status,
      lastChain: chain,
      refreshes,
    },
    frames,
  };
}
export const blank = () => ({
  version: 1,
  sound: false,
  motion: false,
  records: Array.from({ length: 6 }, () => ({ played: 0, wins: 0, best: 0 })),
});
export function readSave(raw) {
  try {
    const s = JSON.parse(raw || "null");
    if (
      s?.version !== 1 ||
      typeof s.sound !== "boolean" ||
      typeof s.motion !== "boolean" ||
      !Array.isArray(s.records) ||
      s.records.length !== 6 ||
      s.records.some(
        (r) =>
          !r ||
          ![r.played, r.wins, r.best].every(
            (n) => Number.isInteger(n) && n >= 0 && n <= 1000000,
          ) ||
          r.wins > r.played,
      )
    )
      return blank();
    return {
      version: 1,
      sound: s.sound,
      motion: s.motion,
      records: s.records.map((r) => ({
        played: r.played,
        wins: r.wins,
        best: r.best,
      })),
    };
  } catch {
    return blank();
  }
}
export function record(save, s) {
  if (s.status === "playing") return save;
  const index = s.contract * 2 + Number(s.aided),
    old = save.records[index];
  if (old.played >= 1000000) return save;
  const records = save.records.map((r) => ({ ...r }));
  records[index] = {
    played: old.played + 1,
    wins: old.wins + (s.status === "won" ? 1 : 0),
    best: Math.max(old.best, Math.min(1000000, s.score)),
  };
  return { ...save, records };
}

export function ensurePlayable(board, seed, nextId, force = false) {
  if (!force && legal(board).length)
    return { board, seed, nextId, renewed: false };
  return { ...stable(seed, nextId), renewed: true };
}
