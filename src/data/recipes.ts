/** What a generator needs to grow, as [item, how many]. */
export type Recipe = [itemId: string, count: number][];

/** What a generator is made of decides what it is built from. */
const materials: Record<string, { medium: Recipe; large: Recipe }> = {
  wood: {
    medium: [["plank", 1], ["hammer", 1]],
    large: [["plank-stack", 1], ["tool-kit", 1]],
  },
  basket: {
    medium: [["log", 2], ["hammer", 1]],
    large: [["plank", 2], ["tool-kit", 1]],
  },
  paper: {
    medium: [["book", 1], ["hammer", 1]],
    large: [["book-stack", 1], ["tool-kit", 1]],
  },
};

const baskets = [
  "twig-tree",
  "sewing-basket",
  "gardening-basket",
  "fruit-basket",
  "bulb-basket",
  "feather-basket",
  "velvet-pouch",
  "mossy-rocks",
  "mossy-log",
  "silk-nest",
  "tangled-urn",
  "moonlit-planter",
  "zodiac-celestial-nest",
];

const papers = [
  "inkwell",
  "book-pile",
  "school-satchel",
  "map-basket",
  "archive-box",
  "sealing-set",
  "paper-stack",
  "type-case",
  "rattling-trunk",
];

/** Only used in the first three rooms, so a large one would be wasted work. */
export const stopsAtMedium = [
  "furniture-crate",
  "gardening-basket",
  "wheelbarrow",
  "rope-crate",
  "fruit-basket",
  "book-pile",
  "mossy-rocks",
];

/** Without the piece of its own that every large generator needs as well. */
export function materialsFor(generatorId: string) {
  if (baskets.includes(generatorId)) return materials.basket;
  if (papers.includes(generatorId)) return materials.paper;
  return materials.wood;
}
