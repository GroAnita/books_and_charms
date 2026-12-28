export interface Quest {
  id: string;
  title: string;
  /** The word on the button. */
  action: string;
  /** Shown once the quest is done. */
  doneText: string;
  needs: { itemId: string; count: number }[];
  /** Furniture drawings, named after files in public/assets/furniture/. */
  before: string;
  after: string;
  /** Generators that arrive on the board with this quest. */
  brings?: string[];
  /** Items nobody needs after this quest, so they leave the board. */
  tidies?: string[];
}

export const repairShelf: Quest = {
  id: "repair-bookshelf",
  title: "Repair the bookshelf",
  action: "Repair",
  doneText: "The bookshelf is good as new!",
  needs: [
    { itemId: "plank", count: 2 },
    { itemId: "hammer", count: 1 },
  ],
  before: "shelf-broken",
  after: "shelf-repaired",
};

export const fillShelf: Quest = {
  id: "fill-bookshelf",
  title: "Fill the bookshelf",
  action: "Fill",
  doneText: "Every shelf is full of stories!",
  needs: [{ itemId: "book-stack", count: 1 }],
  before: "shelf-repaired",
  after: "shelf-full",
};

export const mendCorner: Quest = {
  id: "mend-corner",
  title: "Mend the reading corner",
  action: "Mend",
  doneText: "What a lovely place to sit!",
  needs: [
    { itemId: "plank", count: 2 },
    { itemId: "armchair", count: 1 },
  ],
  before: "corner-empty",
  after: "corner-chair",
  brings: ["furniture-crate"],
  tidies: ["furniture-crate", "chair-frame", "padded-chair", "armchair"],
};

export const finishCorner: Quest = {
  id: "finish-corner",
  title: "Make the corner cosy",
  action: "Decorate",
  doneText: "Your reading corner is ready!",
  needs: [
    { itemId: "cushion", count: 2 },
    { itemId: "mushroom-lamp", count: 1 },
    { itemId: "large-potted-plant", count: 1 },
  ],
  before: "corner-chair",
  after: "corner-finished",
  brings: ["sewing-basket", "candlemaker-box", "gardening-basket"],
};

type QuestList = [Quest, ...Quest[]];

/**
 * What the player can restore. The quests are in the order they are played, and
 * each starts with the drawing the one before it ended on.
 */
export const projects = {
  shelf: [repairShelf, fillShelf] as QuestList,
  corner: [mendCorner, finishCorner] as QuestList,
};

export type ProjectId = keyof typeof projects;

export const quests: Quest[] = Object.values(projects).flat();
