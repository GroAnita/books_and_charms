export interface StoryPlant {
  /** Saved with the book, so do not change it later. */
  id: string;
  name: string;
  /** How a book felt when this grows from its seed. */
  feeling: string;
}

/** What a Story Seed can become. Drawings are in public/assets/plants/. */
export const storyPlants: StoryPlant[] = [
  {
    id: "weeping-rose",
    name: "The Weeping Rose",
    feeling: "It broke my heart",
  },
  {
    id: "whispering-willow",
    name: "The Whispering Willow",
    feeling: "I wish I could live there",
  },
  {
    id: "midnight-lily",
    name: "The Midnight Lily",
    feeling: "Dark, and it kept me up late",
  },
  {
    id: "ember-blossom",
    name: "The Ember Blossom",
    feeling: "Passion, danger and adventure",
  },
];

export function findPlant(id: string | undefined): StoryPlant | undefined {
  return storyPlants.find((plant) => plant.id === id);
}
