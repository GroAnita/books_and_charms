/** One card above the board. */
export interface Task {
  /** Saved while the stage is being played, so keep it unique. */
  id: string;
  needs: { itemId: string; count: number }[];
}

/** Who can ask for things. Portraits are in public/assets/portraits/. */
export const askers = [
  "mons",
  "odin",
  "comfort-reader",
  "dragon-reader",
] as const;

/** One stage of a project. Its drawing changes when every task is done. */
export interface Quest {
  id: string;
  title: string;
  /** Whose portrait is beside the cards. */
  asker: (typeof askers)[number];
  /** What the asker says once the stage is done. */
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
  asker: "mons",
  doneText: "The bookshelf is good as new!",
  tasks: tasks("repair", { plank: 1 }, { hammer: 1 }, { plank: 2 }),
  before: "shelf-broken",
  after: "shelf-repaired",
};

export const fillShelf: Quest = {
  id: "fill-bookshelf",
  title: "Fill the bookshelf",
  asker: "comfort-reader",
  doneText: "Every shelf is full of stories!",
  tasks: tasks("fill", { book: 1 }, { booklet: 2 }, { "book-stack": 1 }),
  energy: 10,
  before: "shelf-repaired",
  after: "shelf-full",
};

// The corner takes 200 generator taps in all, which a test keeps an eye on.

export const mendFloor: Quest = {
  id: "corner-floor",
  title: "Mend the floor",
  asker: "mons",
  doneText: "Not a creak to be heard!",
  tasks: tasks(
    "floor",
    { plank: 2 },
    { "plank-stack": 1 },
    { plank: 2, "tool-kit": 1 },
    { "plank-stack": 1, "tool-kit": 1 },
  ),
  energy: 10,
  before: "corner-empty",
  after: "corner-floor",
};

export const rollOutRug: Quest = {
  id: "corner-rug",
  title: "Roll out the rug",
  asker: "comfort-reader",
  doneText: "So soft under your feet!",
  tasks: tasks(
    "rug",
    { "needle-and-thread": 2 },
    { fabric: 1 },
    { "needle-and-thread": 1, "button-pile": 1 },
    { thread: 1, fabric: 1 },
  ),
  energy: 10,
  before: "corner-floor",
  after: "corner-rug",
  brings: ["sewing-basket"],
};

export const placeChair: Quest = {
  id: "corner-chair",
  title: "Find a place to sit",
  asker: "mons",
  doneText: "What a lovely place to sit!",
  tasks: tasks(
    "chair",
    { plank: 1, hammer: 1 },
    { "plank-stack": 1 },
    { "tool-kit": 1 },
    { fabric: 1, "button-pile": 1 },
    { armchair: 1 },
  ),
  energy: 10,
  before: "corner-rug",
  after: "corner-chair",
  brings: ["furniture-crate"],
  tidies: ["furniture-crate", "chair-frame", "padded-chair", "armchair"],
};

export const lightCorner: Quest = {
  id: "corner-light",
  title: "Bring light and stories",
  asker: "dragon-reader",
  doneText: "Just right for reading at night!",
  tasks: tasks(
    "light",
    { candle: 2 },
    { "book-stack": 1 },
    { lantern: 1 },
    { "mushroom-lamp": 1 },
    { "book-stack": 1 },
  ),
  energy: 10,
  before: "corner-chair",
  after: "corner-lamp",
  brings: ["candlemaker-box"],
};

export const makeCosy: Quest = {
  id: "corner-cosy",
  title: "Make the corner cosy",
  asker: "comfort-reader",
  doneText: "Now you will never want to leave!",
  tasks: tasks(
    "cosy",
    { "small-plant": 1 },
    { cushion: 1 },
    { "button-jar": 1 },
    { "large-potted-plant": 1 },
    { cushion: 1 },
  ),
  energy: 10,
  before: "corner-lamp",
  after: "corner-finished",
  brings: ["gardening-basket"],
};

export const welcomeCat: Quest = {
  id: "corner-cat",
  title: "A cat moves in",
  asker: "odin",
  doneText: "Your reading corner is ready!",
  tasks: tasks(
    "cat",
    { "needle-and-thread": 1 },
    { book: 1, candle: 1 },
    { sprout: 1, lantern: 1 },
  ),
  energy: 20,
  before: "corner-finished",
  after: "corner-cat",
};

type QuestList = [Quest, ...Quest[]];

/**
 * What the player can restore. The stages are in the order they are played, and
 * each starts with the drawing the one before it ended on.
 */
export const projects = {
  shelf: [repairShelf, fillShelf] as QuestList,
  corner: [
    mendFloor,
    rollOutRug,
    placeChair,
    lightCorner,
    makeCosy,
    welcomeCat,
  ] as QuestList,
};

export type ProjectId = keyof typeof projects;

export const quests: Quest[] = Object.values(projects).flat();
