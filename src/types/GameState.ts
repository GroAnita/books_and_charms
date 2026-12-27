import type { Board } from "../systems/mergeSystem";

/** Everything that is saved between visits. */
export interface GameState {
  board: Board;
}
