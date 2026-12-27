import type { MergeItem } from "../types/MergeItem";

/** Each chain runs from level 1 upwards: two of one item make the next. */
const chains: { id: string; name: string }[][] = [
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
];

/** Pieces that stay on the board and make new items when tapped. */
const generators: { id: string; name: string; produces: string }[] = [
  { id: "toolbox", name: "Toolbox", produces: "mallet" },
  { id: "wood-basket", name: "Wood basket", produces: "twig" },
  { id: "inkwell", name: "Inkwell", produces: "page" },
];

const imagePath = (id: string) => `assets/merge-items/${id}.webp`;

const chainItems: MergeItem[] = chains.flatMap((chain) =>
  chain.map(({ id, name }, index) => ({
    id,
    name,
    level: index + 1,
    image: imagePath(id),
    mergesInto: chain[index + 1]?.id ?? null,
  })),
);

export const items: MergeItem[] = [
  ...chainItems,
  ...generators.map((generator) => ({
    ...generator,
    level: 1,
    image: imagePath(generator.id),
    mergesInto: null,
  })),
];

export const generatorIds = generators.map(({ id }) => id);

const itemsById = new Map(items.map((item) => [item.id, item]));

export function isItemId(id: unknown): id is string {
  return typeof id === "string" && itemsById.has(id);
}

export function getItem(id: string): MergeItem {
  const item = itemsById.get(id);
  if (!item) throw new Error(`Unknown item: ${id}`);
  return item;
}
