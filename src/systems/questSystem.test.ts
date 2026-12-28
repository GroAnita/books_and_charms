import { describe, expect, it } from "vitest";
import { getItem } from "../data/items";
import {
  fillShelf,
  finishCorner,
  mendCorner,
  projects,
  quests,
  repairShelf,
} from "../data/quests";
import { newGame } from "./bingoSystem";
import {
  bringGenerators,
  completeQuest,
  currentQuest,
  questNeeds,
  startNextProject,
} from "./questSystem";

const SHELF_DONE = [repairShelf.id, fillShelf.id];
const CORNER_DONE = [mendCorner.id, finishCorner.id];

const ready = newGame(["plank", "twig", "hammer", "plank", "plank", null]);

describe("currentQuest", () => {
  it("moves on as quests are finished and stays on the last one", () => {
    const at = (...completedQuests: string[]) =>
      currentQuest({ project: "shelf", completedQuests });
    expect(at()).toBe(repairShelf);
    expect(at(repairShelf.id)).toBe(fillShelf);
    expect(at(...SHELF_DONE)).toBe(fillShelf);
  });
});

describe("questNeeds", () => {
  it("counts materials on the board, up to the amount needed", () => {
    expect(questNeeds(["plank", "plank", "plank"], repairShelf)).toEqual([
      { itemId: "plank", have: 2, count: 2 },
      { itemId: "hammer", have: 0, count: 1 },
    ]);
  });
});

describe("completeQuest", () => {
  it("takes only the materials it needs and marks the quest done", () => {
    expect(completeQuest(ready, repairShelf)).toEqual({
      state: {
        ...ready,
        board: [null, "twig", null, null, "plank", null],
        completedQuests: ["repair-bookshelf"],
      },
      usedCells: [0, 3, 2],
    });
  });

  it("gives energy when the shelf is full", () => {
    const state = {
      ...newGame(["book-stack"]),
      completedQuests: [repairShelf.id],
    };
    expect(completeQuest(state, fillShelf)?.state.energy.amount).toBe(110);
  });

  it("does not take the materials a second time", () => {
    const done = { ...ready, completedQuests: [repairShelf.id] };
    expect(completeQuest(done, repairShelf)).toBeNull();
  });

  it("takes nothing when a material is missing", () => {
    const state = newGame(["plank", "hammer"]);
    expect(completeQuest(state, repairShelf)).toBeNull();
    expect(state.board).toEqual(["plank", "hammer"]);
  });
});

describe("startNextProject", () => {
  const shelfDone = { ...newGame(["twig", null]), completedQuests: SHELF_DONE };

  it("opens the reading corner after the first full shelf", () => {
    const next = startNextProject(shelfDone);
    expect(next.project).toBe("corner");
    expect(currentQuest(next)).toBe(mendCorner);
  });

  it("brings a new shelf when the corner was finished before", () => {
    const next = startNextProject({
      ...shelfDone,
      completedQuests: [...CORNER_DONE, ...SHELF_DONE],
    });
    expect(next.project).toBe("shelf");
    expect(currentQuest(next)).toBe(repairShelf);
    expect(next.completedQuests).toEqual(CORNER_DONE);
  });

  it("tidies only the corner's pieces away when leaving it", () => {
    const next = startNextProject({
      ...newGame(["twig", "candlemaker-box", "thread", "toolbox", "lantern", null]),
      project: "corner",
      completedQuests: CORNER_DONE,
    });
    expect(next.project).toBe("shelf");
    expect(next.board).toEqual(["twig", null, null, "toolbox", null, null]);
    expect(currentQuest(next)).toBe(repairShelf);
  });

  it("does not move on from an unfinished project", () => {
    const state = { ...shelfDone, completedQuests: [repairShelf.id] };
    expect(startNextProject(state)).toBe(state);
  });
});

describe("bringGenerators", () => {
  const corner = (board: (string | null)[], ...completedQuests: string[]) => ({
    ...newGame(board),
    project: "corner" as const,
    completedQuests,
  });

  it("brings each generator with the quest that needs it", () => {
    const first = bringGenerators(corner(["twig", null, null, null]));
    expect(first?.state.board).toEqual(["twig", null, null, "furniture-crate"]);
    expect(first?.cells).toEqual([3]);
    const board = first!.state.board;
    expect(bringGenerators(corner(board))).toBeNull();
    const second = corner(["twig", null, null, null], mendCorner.id);
    expect(bringGenerators(second)?.state.board).toEqual([
      "twig",
      "gardening-basket",
      "candlemaker-box",
      "sewing-basket",
    ]);
  });

  it("waits when the board is full, and brings nothing for a shelf", () => {
    expect(bringGenerators(corner(["twig"]))).toBeNull();
    expect(bringGenerators(newGame([null, null]))).toBeNull();
  });
});

it("tidies the crate and spare chair pieces away once the chair is in", () => {
  const board = ["plank", "plank", "armchair", "furniture-crate"];
  const state = {
    ...newGame([...board, "chair-frame", "plank", "twig"]),
    project: "corner" as const,
  };
  const result = completeQuest(state, mendCorner);
  expect(result?.usedCells).toEqual([0, 1, 2]);
  expect(result?.state.board).toEqual([
    ...[null, null, null, null, null],
    "plank",
    "twig",
  ]);
});

it("gives energy when the reading corner is finished", () => {
  const state = {
    ...newGame(["cushion", "cushion", "mushroom-lamp", "large-potted-plant"]),
    project: "corner" as const,
    completedQuests: [mendCorner.id],
  };
  expect(completeQuest(state, finishCorner)?.state.energy.amount).toBe(120);
});

it("starts each quest with the drawing the one before it ended on", () => {
  for (const list of Object.values(projects)) {
    const starts = list.slice(1).map(({ before }) => before);
    expect(starts).toEqual(list.slice(0, -1).map(({ after }) => after));
  }
});

it("only has quests that ask for known items", () => {
  for (const { needs, brings = [] } of quests) {
    for (const id of [...needs.map(({ itemId }) => itemId), ...brings]) {
      expect(() => getItem(id)).not.toThrow();
    }
  }
});
