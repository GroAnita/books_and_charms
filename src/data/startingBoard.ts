import type { Board } from "../systems/mergeSystem";

const _ = null;

/** What a new player sees first. Six columns by four rows. */
export const startingBoard: Board = [
  "twig", _, "mallet", _, "page", "twig",
  _, "twig", _, "page", _, _,
  "page", _, _, "mallet", _, "twig",
  "wood-basket", "plank", "page", "toolbox", "plank", "inkwell",
];
