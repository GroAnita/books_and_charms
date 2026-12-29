import type { Board } from "../systems/mergeSystem";

const _ = null;

/** What a new player sees first. Seven columns by nine rows. */
export const startingBoard: Board = [
  _, _, _, _, _, _, _,
  _, _, _, _, _, _, _,
  _, _, _, _, _, _, _,
  _, _, "page", _, "twig", _, _,
  _, "twig", _, _, _, "page", _,
  _, _, "mallet", _, "mallet", _, _,
  _, "page", _, _, _, "twig", _,
  _, _, "twig", "plank", "page", "plank", _,
  "wood-basket", _, _, "toolbox", _, _, "inkwell",
];
