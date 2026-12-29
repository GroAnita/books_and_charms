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

/** Only used while a room is being restored. */
const roomChains: ChainItem[][] = [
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
  [
    { id: "pebble", name: "Pebble" },
    { id: "stone", name: "Stone" },
    { id: "paving-stone", name: "Paving stone" },
    { id: "stone-path", name: "Stone path" },
    { id: "garden-wall", name: "Garden wall" },
  ],
  [
    { id: "raindrop", name: "Raindrop" },
    { id: "rain-jar", name: "Rain jar" },
    { id: "watering-can", name: "Watering can" },
    { id: "bird-bath", name: "Bird bath" },
    { id: "fountain", name: "Fountain" },
  ],
  [
    { id: "petal", name: "Petal" },
    { id: "blossom", name: "Blossom" },
    { id: "rose-bunch", name: "Bunch of roses" },
    { id: "rose-garland", name: "Rose garland" },
    { id: "rose-arch", name: "Rose arch" },
  ],
  [
    { id: "caterpillar", name: "Caterpillar" },
    { id: "cocoon", name: "Cocoon" },
    { id: "butterfly", name: "Butterfly" },
    { id: "butterfly-house", name: "Butterfly house" },
  ],
  [
    { id: "straw", name: "Straw" },
    { id: "straw-bundle", name: "Straw bundle" },
    { id: "nest", name: "Nest" },
    { id: "cushioned-nest", name: "Cushioned nest" },
    { id: "royal-dragon-nest", name: "Royal dragon nest" },
  ],
  [
    { id: "berry", name: "Berry" },
    { id: "berry-handful", name: "Handful of berries" },
    { id: "food-bowl", name: "Food bowl" },
    { id: "treat-basket", name: "Treat basket" },
    { id: "dragon-feast", name: "Dragon feast" },
  ],
  [
    { id: "rope", name: "Rope" },
    { id: "small-hoop", name: "Small hoop" },
    { id: "training-hoop", name: "Training hoop" },
    { id: "training-obstacle", name: "Training obstacle" },
    { id: "training-course", name: "Training course" },
  ],
  [
    { id: "crystal-shard", name: "Crystal shard" },
    { id: "small-crystal", name: "Small crystal" },
    { id: "crystal", name: "Crystal" },
    { id: "crystal-cluster", name: "Crystal cluster" },
    { id: "enchanted-crystal", name: "Enchanted crystal" },
  ],
  [
    { id: "paper", name: "Paper" },
    { id: "scroll", name: "Scroll" },
    { id: "training-notes", name: "Training notes" },
    { id: "dragon-handbook", name: "Dragon handbook" },
    { id: "dragon-encyclopedia", name: "Dragon encyclopedia" },
  ],
  [
    { id: "dragon-fabric", name: "Velvet" },
    { id: "dragon-cushion", name: "Velvet cushion" },
    { id: "blanket", name: "Blanket" },
    { id: "dragon-bed", name: "Dragon bed" },
    { id: "luxury-dragon-bed", name: "Luxury dragon bed" },
  ],
];

/** Pieces that stay on the board and make new items when tapped. */
const generators: Generator[] = [
  { id: "toolbox", name: "Toolbox", produces: "mallet" },
  { id: "wood-basket", name: "Wood basket", produces: "twig" },
  { id: "inkwell", name: "Inkwell", produces: "page" },
];

/** These arrive with the stage that needs them. See quests.ts. */
const roomGenerators: Generator[] = [
  { id: "furniture-crate", name: "Furniture crate", produces: "chair-frame" },
  {
    id: "sewing-basket",
    name: "Sewing basket",
    produces: "needle",
    surprise: "button",
  },
  { id: "candlemaker-box", name: "Candlemaker box", produces: "wax" },
  {
    id: "gardening-basket",
    name: "Gardening basket",
    produces: "seed",
    surprise: "caterpillar",
  },
  { id: "wheelbarrow", name: "Wheelbarrow", produces: "pebble" },
  { id: "rain-barrel", name: "Rain barrel", produces: "raindrop" },
  { id: "flower-cart", name: "Flower cart", produces: "petal" },
  { id: "rope-crate", name: "Wooden crate", produces: "rope" },
  { id: "hay-barrel", name: "Hay barrel", produces: "straw" },
  { id: "fruit-basket", name: "Fruit basket", produces: "berry" },
  { id: "book-pile", name: "Pile of books", produces: "paper" },
  { id: "mossy-rocks", name: "Mossy rocks", produces: "crystal-shard" },
  { id: "linen-chest", name: "Linen chest", produces: "dragon-fabric" },
];

const imagePath = (id: string) => `assets/merge-items/${id}.webp`;

const chainItems: MergeItem[] = [...chains, ...roomChains].flatMap((chain) =>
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
  ...[...generators, ...roomGenerators].map((generator) => ({
    ...generator,
    level: 1,
    image: imagePath(generator.id),
    mergesInto: null,
  })),
];

/** The generators that every board has. */
export const generatorIds = generators.map(({ id }) => id);

/** Everything that is tidied away when a room is finished. */
export const roomItemIds = new Set(
  [...roomChains.flat(), ...roomGenerators].map(({ id }) => id),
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
