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

/** In the order they are played. Each starts where the one before it ended. */
export const quests: [Quest, ...Quest[]] = [repairShelf, fillShelf];
