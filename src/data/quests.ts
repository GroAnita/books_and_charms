/** One card above the board. */
export interface Task {
  /** Saved while the stage is being played, so keep it unique. */
  id: string;
  needs: { itemId: string; count: number }[];
}

/** One stage of a project. Its drawing changes when every task is done. */
export interface Quest {
  id: string;
  title: string;
  /** Shown once the stage is done. */
  doneText: string;
  tasks: Task[];
  /** Energy the player gets for finishing the stage. */
  energy?: number;
  /** Furniture drawings, named after files in public/assets/furniture/. */
  before: string;
  after: string;
  /** Generators that arrive on the board with this stage. */
  brings?: string[];
  /** Items nobody needs after this stage, so they leave the board. */
  tidies?: string[];
}

/** Numbers the tasks, from lists like { plank: 2, hammer: 1 }. */
function tasks(stage: string, ...lists: Record<string, number>[]): Task[] {
  return lists.map((list, index) => ({
    id: `${stage}-${index + 1}`,
    needs: Object.entries(list).map(([itemId, count]) => ({ itemId, count })),
  }));
}

export const repairShelf: Quest = {
  id: "repair-bookshelf",
  title: "Repair the bookshelf",
  doneText: "The bookshelf is good as new!",
  tasks: tasks("repair", { plank: 1 }, { hammer: 1 }, { plank: 2 }),
  before: "shelf-broken",
  after: "shelf-repaired",
};

export const fillShelf: Quest = {
  id: "fill-bookshelf",
  title: "Fill the bookshelf",
  doneText: "Every shelf is full of stories!",
  tasks: tasks("fill", { book: 1 }, { booklet: 2 }, { "book-stack": 1 }),
  energy: 10,
  before: "shelf-repaired",
  after: "shelf-full",
};

export const mendCorner: Quest = {
  id: "mend-corner",
  title: "Mend the reading corner",
  doneText: "What a lovely place to sit!",
  tasks: tasks("mend", { plank: 1 }, { plank: 1 }, { armchair: 1 }),
  energy: 10,
  before: "corner-empty",
  after: "corner-chair",
  brings: ["furniture-crate"],
  tidies: ["furniture-crate", "chair-frame", "padded-chair", "armchair"],
};

export const finishCorner: Quest = {
  id: "finish-corner",
  title: "Make the corner cosy",
  doneText: "Your reading corner is ready!",
  tasks: tasks(
    "cosy",
    { cushion: 1 },
    { "mushroom-lamp": 1 },
    { "large-potted-plant": 1 },
    { cushion: 1 },
  ),
  energy: 20,
  before: "corner-chair",
  after: "corner-finished",
  brings: ["sewing-basket", "candlemaker-box", "gardening-basket"],
};

type QuestList = [Quest, ...Quest[]];

/**
 * What the player can restore. The stages are in the order they are played, and
 * each starts with the drawing the one before it ended on.
 */
export const projects = {
  shelf: [repairShelf, fillShelf] as QuestList,
  corner: [mendCorner, finishCorner] as QuestList,
};

export type ProjectId = keyof typeof projects;

export const quests: Quest[] = Object.values(projects).flat();
