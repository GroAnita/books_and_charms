import type { Board } from "../systems/mergeSystem";

/** Everything that is saved between visits. */
export interface GameState {
  board: Board;
  /** IDs of finished quests, so a repair stays done. */
  completedQuests: string[];
}
