import type { MergeItem } from "../types/MergeItem";

/** Each chain runs from level 1 upwards: two of one item make the next. */
const chains: { id: string; name: string }[][] = [
  [
    { id: "twig", name: "Twig" },
    { id: "plank", name: "Plank" },
    { id: "timber", name: "Timber" },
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

export const items: MergeItem[] = chains.flatMap((chain) =>
  chain.map(({ id, name }, index) => ({
    id,
    name,
    level: index + 1,
    image: `assets/merge-items/${id}.webp`,
    mergesInto: chain[index + 1]?.id ?? null,
  })),
);

const itemsById = new Map(items.map((item) => [item.id, item]));

export function getItem(id: string): MergeItem {
  const item = itemsById.get(id);
  if (!item) throw new Error(`Unknown item: ${id}`);
  return item;
}
