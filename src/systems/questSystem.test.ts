import { describe, expect, it } from "vitest";
import { getItem } from "../data/items";
import { quests, repairShelf } from "../data/quests";
import { completeQuest, questNeeds } from "./questSystem";

const ready = {
  board: ["plank", "twig", "hammer", "plank", "plank", null],
  completedQuests: [],
};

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
        board: [null, "twig", null, null, "plank", null],
        completedQuests: ["repair-bookshelf"],
      },
      usedCells: [0, 3, 2],
    });
  });

  it("does not take the materials a second time", () => {
    const done = { ...ready, completedQuests: [repairShelf.id] };
    expect(completeQuest(done, repairShelf)).toBeNull();
  });

  it("takes nothing when a material is missing", () => {
    const state = { board: ["plank", "hammer"], completedQuests: [] };
    expect(completeQuest(state, repairShelf)).toBeNull();
    expect(state.board).toEqual(["plank", "hammer"]);
  });
});

it("only has quests that ask for known items", () => {
  for (const { itemId } of quests.flatMap((quest) => quest.needs)) {
    expect(() => getItem(itemId)).not.toThrow();
  }
});
