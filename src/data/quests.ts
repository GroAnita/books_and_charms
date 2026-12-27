export interface Quest {
  id: string;
  title: string;
  /** Shown once the repair is done. */
  doneText: string;
  needs: { itemId: string; count: number }[];
  /** Furniture drawings, named after files in public/assets/furniture/. */
  before: string;
  after: string;
}

export const repairShelf: Quest = {
  id: "repair-bookshelf",
  title: "Repair the bookshelf",
  doneText: "The bookshelf is good as new!",
  needs: [
    { itemId: "plank", count: 2 },
    { itemId: "hammer", count: 1 },
  ],
  before: "shelf-broken",
  after: "shelf-repaired",
};

export const quests: Quest[] = [repairShelf];
