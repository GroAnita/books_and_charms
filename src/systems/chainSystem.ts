import { getItem, items } from "../data/items";
import type { MergeItem } from "../types/MergeItem";

/** Every item in the same chain, from level 1 upwards. */
export function chainOf(itemId: string): MergeItem[] {
  let first = getItem(itemId);
  for (let before = madeFrom(first.id); before; before = madeFrom(first.id)) {
    first = before;
  }
  const chain = [first];
  for (let next = first.mergesInto; next; next = getItem(next).mergesInto) {
    chain.push(getItem(next));
  }
  return chain;
}

/** The item that two of make this one, or undefined at level 1. */
export function madeFrom(itemId: string): MergeItem | undefined {
  return items.find(({ mergesInto }) => mergesInto === itemId);
}

/** The piece to tap for the first item in this chain. */
export function sourceOf(itemId: string): MergeItem | undefined {
  const { id } = chainOf(itemId)[0];
  return items.find(
    ({ produces, surprise }) => produces === id || surprise === id,
  );
}
