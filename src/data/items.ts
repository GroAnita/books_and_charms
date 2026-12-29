import type { MergeItem } from "../types/MergeItem";

interface ChainItem {
  id: string;
  name: string;
  energy?: number;
}

interface Generator {
  id: string;
  name: string;
  produces: string;
  /** Made now and then instead, while a task still needs it. */
  surprise?: string;
}

/** Each chain runs from level 1 upwards: two of one item make the next. */
const chains: ChainItem[][] = [
  [
    { id: "twig", name: "Twig" },
    { id: "log", name: "Log" },
    { id: "plank", name: "Plank" },
    { id: "plank-stack", name: "Stack of planks" },
    { id: "bookshelf", name: "Bookshelf" },
  ],
  [
    { id: "mallet", name: "Mallet" },
    { id: "hammer", name: "Hammer" },
    { id: "tool-kit", name: "Tool kit" },
  ],
  [
    { id: "page", name: "Page" },
    { id: "booklet", name: "Booklet" },
    { id: "book", name: "Book" },
    { id: "book-stack", name: "Book stack" },
  ],
  // Each gives more than twice the one before, so merging always pays.
  [
    { id: "magic-spark", name: "Magic Spark", energy: 2 },
    { id: "small-energy-potion", name: "Small Energy Potion", energy: 5 },
    { id: "energy-flask", name: "Energy Flask", energy: 12 },
    { id: "magical-elixir", name: "Magical Elixir", energy: 28 },
    { id: "moonlight-potion", name: "Moonlight Potion", energy: 65 },
  ],
];

/** Only used while the reading corner is being restored. */
const cornerChains: ChainItem[][] = [
  [
    { id: "chair-frame", name: "Chair frame" },
    { id: "padded-chair", name: "Padded chair" },
    { id: "armchair", name: "Armchair" },
  ],
  [
    { id: "needle", name: "Needle" },
    { id: "thread", name: "Thread" },
    { id: "needle-and-thread", name: "Needle and thread" },
    { id: "fabric", name: "Fabric" },
    { id: "cushion", name: "Cushion" },
  ],
  [
    { id: "button", name: "Button" },
    { id: "button-pile", name: "Pile of buttons" },
    { id: "button-jar", name: "Button jar" },
  ],
  [
    { id: "wax", name: "Wax" },
    { id: "candle", name: "Candle" },
    { id: "lantern", name: "Lantern" },
    { id: "mushroom-lamp", name: "Mushroom lamp" },
  ],
  [
    { id: "seed", name: "Seed" },
    { id: "sprout", name: "Sprout" },
    { id: "small-plant", name: "Small plant" },
    { id: "large-potted-plant", name: "Large potted plant" },
  ],
];

/** Pieces that stay on the board and make new items when tapped. */
const generators: Generator[] = [
  { id: "toolbox", name: "Toolbox", produces: "mallet" },
  { id: "wood-basket", name: "Wood basket", produces: "twig" },
  { id: "inkwell", name: "Inkwell", produces: "page" },
];

/** These arrive with the corner quest that needs them. See quests.ts. */
const cornerGenerators: Generator[] = [
  { id: "furniture-crate", name: "Furniture crate", produces: "chair-frame" },
  {
    id: "sewing-basket",
    name: "Sewing basket",
    produces: "needle",
    surprise: "button",
  },
  { id: "candlemaker-box", name: "Candlemaker box", produces: "wax" },
  { id: "gardening-basket", name: "Gardening basket", produces: "seed" },
];

const imagePath = (id: string) => `assets/merge-items/${id}.webp`;

const chainItems: MergeItem[] = [...chains, ...cornerChains].flatMap((chain) =>
  chain.map(({ id, name, energy }, index) => ({
    id,
    name,
    energy,
    level: index + 1,
    image: imagePath(id),
    mergesInto: chain[index + 1]?.id ?? null,
  })),
);

export const items: MergeItem[] = [
  ...chainItems,
  ...[...generators, ...cornerGenerators].map((generator) => ({
    ...generator,
    level: 1,
    image: imagePath(generator.id),
    mergesInto: null,
  })),
];

/** The generators that every board has. */
export const generatorIds = generators.map(({ id }) => id);

/** Everything that is tidied away when the reading corner is finished. */
export const cornerItemIds = new Set(
  [...cornerChains.flat(), ...cornerGenerators].map(({ id }) => id),
);

const itemsById = new Map(items.map((item) => [item.id, item]));

export function isItemId(id: unknown): id is string {
  return typeof id === "string" && itemsById.has(id);
}

export function getItem(id: string): MergeItem {
  const item = itemsById.get(id);
  if (!item) throw new Error(`Unknown item: ${id}`);
  return item;
}
