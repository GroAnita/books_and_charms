import { describe, expect, it } from "vitest";
import { getItem } from "../data/items";
import { fillShelf, quests, repairShelf } from "../data/quests";
import { newGame } from "./bingoSystem";
import { completeQuest, currentQuest, questNeeds } from "./questSystem";

const ready = newGame(["plank", "twig", "hammer", "plank", "plank", null]);

describe("currentQuest", () => {
  it("moves on as quests are finished and stays on the last one", () => {
    expect(currentQuest([])).toBe(repairShelf);
    expect(currentQuest([repairShelf.id])).toBe(fillShelf);
    expect(currentQuest([repairShelf.id, fillShelf.id])).toBe(fillShelf);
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

it("starts each quest with the drawing the one before it ended on", () => {
  const starts = quests.slice(1).map(({ before }) => before);
  expect(starts).toEqual(quests.slice(0, -1).map(({ after }) => after));
});

it("only has quests that ask for known items", () => {
  for (const { itemId } of quests.flatMap((quest) => quest.needs)) {
    expect(() => getItem(itemId)).not.toThrow();
  }
});
