import { test } from "node:test";
import assert from "node:assert/strict";
import {
  create,
  contracts,
  turn,
  matches,
  legal,
  adjacent,
  drop,
  stable,
  ensurePlayable,
  blank,
  readSave,
  record,
} from "../src/model.js";

test("Meeting the goal on the last move wins before exhaustion", () => {
  const initial = create();
  const pair = legal(initial.board)[0];
  const delta = turn(initial, ...pair).state.score;
  const state = { ...initial, left: 1, score: contracts[0].target - delta };
  const result = turn(state, ...pair).state;
  assert.equal(result.left, 0);
  assert.equal(result.score, contracts[0].target);
  assert.equal(result.status, "won");
  assert.equal(state.left, 1);
});
function route(contract, policy) {
  let s = create(contract);
  const path = [];
  while (s.status === "playing") {
    const options = legal(s.board)
      .map((pair) => ({ pair, result: turn(s, ...pair) }))
      .sort((a, b) =>
        policy === "max"
          ? b.result.state.score - a.result.state.score
          : a.result.state.score - b.result.state.score,
      );
    assert.ok(options.length);
    const { pair, result } = options[0];
    const prev = s;
    s = result.state;
    path.push(pair);
    assert.equal(prev.left, s.left + 1);
    assert.equal(matches(s.board).length, 0);
    assert.equal(s.board.length, 36);
    assert.equal(new Set(s.board.map((p) => p.id)).size, 36);
    assert.ok(s.board.every((p) => p.type >= 0 && p.type < 5));
    assert.ok(result.frames.length <= 64);
    let sum = prev.score;
    for (const frame of result.frames)
      if (frame.phase === "clear")
        sum += frame.matched.length * 10 * Math.min(frame.chain, 8);
    assert.equal(sum, s.score);
  }
  return { s, path };
}
for (let c = 0; c < 3; c++) {
  test(`${contracts[c].name}: stable deterministic start and complete win`, () => {
    const initial = create(c);
    assert.equal(matches(initial.board).length, 0);
    assert.ok(legal(initial.board).length);
    assert.deepEqual(create(c), initial);
    const { s, path } = route(c, "max");
    assert.equal(s.status, "won");
    assert.ok(s.score >= contracts[c].target);
    assert.equal(s.turns, path.length);
    assert.equal(turn(s, 0, 1).state, s);
    assert.deepEqual(route(c, "max").path, path);
  });
  test(`${contracts[c].name}: finite loss without reaching target`, () => {
    const { s } = route(c, "min");
    assert.equal(s.status, "lost");
    assert.equal(s.left, 0);
    assert.ok(s.score < contracts[c].target);
  });
}
test("Crossing matches count overlapping tile once, gravity preserves order/IDs", () => {
  const board = Array.from({ length: 36 }, (_, i) => ({
    id: i + 1,
    type: ((i % 6) + Math.floor(i / 6)) % 5,
  }));
  for (const i of [8, 13, 14, 15, 20]) board[i] = { ...board[i], type: 4 };
  const hit = matches(board);
  assert.deepEqual(hit, [8, 13, 14, 15, 20]);
  const result = drop(board, hit, 19, 37);
  assert.equal(new Set(result.board.map((p) => p.id)).size, 36);
  assert.equal(result.nextId, 42);
  for (let x = 0; x < 6; x++) {
    const before = board
        .filter((p, i) => i % 6 === x && !hit.includes(i))
        .map((p) => p.id),
      after = result.board
        .filter((p, i) => i % 6 === x && p.id < 37)
        .map((p) => p.id);
    assert.deepEqual(after, before);
  }
  assert.deepEqual(drop(board, hit, 19, 37), result);
});
test("Invalid swaps preserve all state and row boundaries", () => {
  const s = create();
  assert.equal(adjacent(5, 6), false);
  assert.equal(adjacent(0, 6), true);
  for (const [a, b] of [
    [-1, 0],
    [0, 35],
    [0, 36],
    [0, 0.5],
    [5, 6],
  ])
    assert.equal(turn(s, a, b).state, s);
  let invalid;
  for (let i = 0; i < 35; i++)
    if (
      adjacent(i, i + 1) &&
      !matches(
        (() => {
          const b = [...s.board];
          [b[i], b[i + 1]] = [b[i + 1], b[i]];
          return b;
        })(),
      ).length
    ) {
      invalid = [i, i + 1];
      break;
    }
  assert.ok(invalid);
  assert.equal(turn(s, ...invalid).state, s);
});
test("Dead grade and forced cap renewal produce stable legal boards", () => {
  const dead = Array.from({ length: 36 }, (_, i) => ({
    id: i + 1,
    type: ((i % 6) + Math.floor(i / 6) * 2) % 5,
  }));
  assert.equal(legal(dead).length, 0);
  const renewed = ensurePlayable(dead, 42, 100);
  assert.equal(renewed.renewed, true);
  assert.equal(matches(renewed.board).length, 0);
  assert.ok(legal(renewed.board).length);
  assert.ok(renewed.board.every((p) => p.id >= 100));
  const good = create();
  assert.equal(
    ensurePlayable(good.board, good.seed, good.nextId).board,
    good.board,
  );
  assert.equal(
    ensurePlayable(good.board, good.seed, good.nextId, true).renewed,
    true,
  );
  for (let seed = 0; seed < 100; seed++) {
    const g = stable(seed);
    assert.equal(matches(g.board).length, 0);
    assert.ok(legal(g.board).length);
  }
});
test("Saved records isolate solo and assisted, reject corrupt data", () => {
  for (const raw of [
    null,
    "bad",
    "{}",
    JSON.stringify({ ...blank(), records: [{ played: -1, wins: 3, best: 5 }] }),
  ])
    assert.deepEqual(readSave(raw), blank());
  const { s } = route(0, "max"),
    save = blank();
  const solo = record(save, s);
  assert.equal(save.records[0].played, 0);
  assert.equal(solo.records[0].wins, 1);
  const assisted = record(solo, { ...s, aided: true });
  assert.equal(assisted.records[0].wins, 1);
  assert.equal(assisted.records[1].wins, 1);
  assert.deepEqual(readSave(JSON.stringify(assisted)), assisted);
  assert.equal(record(save, create()), save);
});
