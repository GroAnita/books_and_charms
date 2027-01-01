import { describe, expect, it } from "vitest";
import { projects } from "../data/quests";
import { roomGame } from "../services/devShortcuts";
import { parseGameState } from "../services/saveGame";
import { newGame } from "./bingoSystem";
import { FIRST_SLOTS, newChest, store, takeOut, tidy } from "./chestSystem";
import { HOLDS, REST_MS, growthOf } from "./growSystem";
import { bringGenerators, startNextProject } from "./questSystem";

const NOW = 1_000_000_000;

describe("a piece in the chest", () => {
  it("leaves the board, and comes back to an empty cell", () => {
    const state = newGame(["book", null, "twig"], NOW);
    const stored = store(state, 0, NOW)!;
    expect(stored.board).toEqual([null, null, "twig"]);
    expect(stored.chest).toEqual({ pieces: ["book"], producers: [] });
    const back = takeOut(stored, "pieces", 0, NOW)!;
    expect(back.cell).toBe(1);
    expect(back.state.board).toEqual([null, "book", "twig"]);
    expect(back.state.chest).toEqual(newChest());
  });

  it("stays where it is when there is no room", () => {
    const twigs = Array<string>(FIRST_SLOTS + 1).fill("twig");
    let state = newGame([...twigs, "toolbox"], NOW);
    for (let cell = 0; cell < FIRST_SLOTS; cell++) {
      state = store(state, cell, NOW)!;
    }
    expect(store(state, FIRST_SLOTS, NOW)).toBeNull();
    // The other tab has compartments of its own.
    expect(store(state, FIRST_SLOTS + 1, NOW)?.chest.producers).toEqual(["toolbox"]);
    const full = { ...state, board: ["book"] };
    expect(takeOut(full, "pieces", 0, NOW)).toBeNull();
    expect(takeOut(state, "pieces", FIRST_SLOTS, NOW)).toBeNull();
    expect(store(newGame([null], NOW), 0, NOW)).toBeNull();
  });
});

describe("a generator in the chest", () => {
  const growth = { size: 2, parts: ["plank"], left: 7, since: NOW } as const;
  const state = {
    ...newGame(["toolbox", null], NOW),
    generators: { toolbox: { ...growth, parts: ["plank"] } },
  };
  const later = NOW + REST_MS * 2.5;
  const stored = store(state, 0, later)!;

  it("is paused, and goes on from where it was", () => {
    const muchLater = later + REST_MS * 500;
    expect(growthOf(stored, "toolbox", muchLater).left).toBe(9);
    const { state: back } = takeOut(stored, "producers", 0, muchLater)!;
    expect(growthOf(back, "toolbox", muchLater)).toEqual({
      size: 2,
      parts: ["plank"],
      left: 9,
      since: muchLater - REST_MS / 2,
    });
    const soon = muchLater + REST_MS / 2;
    expect(growthOf(back, "toolbox", soon - 1).left).toBe(9);
    expect(growthOf(back, "toolbox", soon).left).toBe(10);
  });

  it("gains nothing by going in and out", () => {
    let game = state as typeof stored;
    for (let i = 0; i < 20; i++) {
      game = store(game, game.board.indexOf("toolbox"), later)!;
      game = takeOut(game, "producers", 0, later)!.state;
    }
    expect(growthOf(game, "toolbox", later).left).toBe(9);
    expect(growthOf(game, "toolbox", later + REST_MS / 2).left).toBe(10);
  });

  it("is still there, and paused, when the game is opened again", () => {
    const board = Array(63).fill(null);
    board[3] = "toolbox";
    const saved = store({ ...state, board }, 3, later)!;
    const loaded = parseGameState(structuredClone(saved), later + REST_MS * 99)!;
    expect(loaded.chest.producers).toEqual(["toolbox"]);
    expect(loaded.board).not.toContain("toolbox");
    expect(loaded.board).toContain("inkwell");
    expect(growthOf(loaded, "toolbox", later + REST_MS * 99).left).toBe(9);
  });

  it("is never there twice", () => {
    const board = Array(63).fill(null);
    board[3] = "toolbox";
    const chest = { pieces: ["toolbox", "gone"], producers: ["toolbox", "inkwell", "inkwell", 4] };
    const loaded = parseGameState({ ...saved(), board, chest }, later)!;
    expect(loaded.chest).toEqual({ pieces: [], producers: ["inkwell"] });
    expect(loaded.board.filter((id) => id === "toolbox")).toHaveLength(1);
    expect(loaded.generators.toolbox.paused).toBeUndefined();
    function saved() {
      return structuredClone({ ...stored });
    }
  });

  it("does not arrive again while it is in the chest", () => {
    const room = roomGame("zodiac", 1);
    const first = bringGenerators(room)!;
    const kept = store(first.state, first.cells[0], NOW)!;
    expect(bringGenerators(kept)).toBeNull();
  });
});

it("is tidied together with the board when a room is over", () => {
  const room = roomGame("zodiac", 6);
  const board = Array(63).fill(null);
  board[0] = "zodiac-candle-cabinet";
  board[1] = "zodiac-candle-wick";
  board[2] = "book";
  let state = { ...room, board };
  for (const cell of [0, 1, 2]) state = store(state, cell, NOW)!;
  // While star quests are left the pieces are still needed.
  const done = {
    ...state,
    completedQuests: [...state.completedQuests, ...projects.zodiac.map(({ id }) => id)],
  };
  expect(startNextProject(done).chest).toEqual(state.chest);
  const tidied = tidy(done, (id) => id.startsWith("zodiac-"), NOW);
  expect(tidied.chest).toEqual({ pieces: ["book"], producers: [] });
  const left = growthOf(tidied, "zodiac-candle-cabinet", NOW);
  expect(left).toMatchObject({ size: 3, left: HOLDS[3] });
  expect(left.paused).toBeUndefined();
});
