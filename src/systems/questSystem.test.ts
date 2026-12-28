import { describe, expect, it } from "vitest";
import { getItem } from "../data/items";
import {
  fillShelf,
  finishCorner,
  mendCorner,
  projects,
  quests,
  repairShelf,
  type Quest,
} from "../data/quests";
import { newGame } from "./bingoSystem";
import {
  bringGenerators,
  completeTask,
  currentQuest,
  currentTasks,
  startNextProject,
  taskNeeds,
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

describe("taskNeeds", () => {
  it("counts materials on the board, up to the amount needed", () => {
    const task = {
      id: "t",
      needs: [
        { itemId: "plank", count: 2 },
        { itemId: "hammer", count: 1 },
      ],
    };
    expect(taskNeeds(["plank", "plank", "plank"], task)).toEqual([
      { itemId: "plank", have: 2, count: 2 },
      { itemId: "hammer", have: 0, count: 1 },
    ]);
  });
});

describe("completeTask", () => {
  const [first, second, third] = repairShelf.tasks.map(({ id }) => id);

  it("takes only its own materials, once, in any order", () => {
    const result = completeTask(ready, third);
    expect(result?.usedCells).toEqual([0, 3]);
    expect(result?.finished).toBeNull();
    expect(result?.state).toEqual({
      ...ready,
      board: [null, "twig", "hammer", null, "plank", null],
      completedTasks: [third],
    });
    expect(currentTasks(result!.state).map(({ id }) => id)).toEqual([
      first,
      second,
    ]);
    expect(completeTask(result!.state, third)).toBeNull();
  });

  it("finishes the stage with its last task", () => {
    const state = { ...ready, completedTasks: [first, third] };
    const result = completeTask(state, second);
    expect(result?.finished).toBe(repairShelf);
    expect(result?.state.completedQuests).toEqual([repairShelf.id]);
    expect(result?.state.completedTasks).toEqual([]);
    expect(currentTasks(result!.state)).toEqual(fillShelf.tasks);
  });

  it("gives energy when the shelf is full, and has no more tasks", () => {
    const [last, ...others] = fillShelf.tasks;
    const result = completeTask(
      {
        ...newGame(["book"]),
        completedQuests: [repairShelf.id],
        completedTasks: others.map(({ id }) => id),
      },
      last.id,
    );
    expect(result?.state.energy.amount).toBe(110);
    expect(currentTasks(result!.state)).toEqual([]);
  });

  it("takes nothing when a material is missing or the task is not current", () => {
    const state = newGame(["plank", "book"]);
    expect(completeTask(state, third)).toBeNull();
    expect(completeTask(state, fillShelf.tasks[0].id)).toBeNull();
    expect(state.board).toEqual(["plank", "book"]);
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

describe("finishing the corner's stages", () => {
  const corner = (board: string[], quest: Quest, ...done: string[]) => ({
    ...newGame(board),
    project: "corner" as const,
    completedQuests: done,
    completedTasks: quest.tasks.slice(0, -1).map(({ id }) => id),
  });
  const lastOf = (quest: Quest) => quest.tasks[quest.tasks.length - 1].id;

  it("tidies the crate and spare chair pieces away", () => {
    const board = ["armchair", "furniture-crate", "chair-frame", "twig"];
    const result = completeTask(corner(board, mendCorner), lastOf(mendCorner));
    expect(result?.usedCells).toEqual([0]);
    expect(result?.state.board).toEqual([null, null, null, "twig"]);
  });

  it("gives twenty energy at the end", () => {
    const state = corner(["cushion"], finishCorner, mendCorner.id);
    const result = completeTask(state, lastOf(finishCorner));
    expect(result?.state.energy.amount).toBe(120);
  });
});

it("gives every task its own id", () => {
  const ids = quests.flatMap(({ tasks }) => tasks.map(({ id }) => id));
  expect(new Set(ids).size).toBe(ids.length);
});

it("starts each quest with the drawing the one before it ended on", () => {
  for (const list of Object.values(projects)) {
    const starts = list.slice(1).map(({ before }) => before);
    expect(starts).toEqual(list.slice(0, -1).map(({ after }) => after));
  }
});

it("only has quests that ask for known items", () => {
  for (const { tasks, brings = [] } of quests) {
    const needed = tasks.flatMap(({ needs }) => needs.map((n) => n.itemId));
    for (const id of [...needed, ...brings]) {
      expect(() => getItem(id)).not.toThrow();
    }
  }
});
