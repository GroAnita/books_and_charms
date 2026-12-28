import type { Card } from "../systems/bingoSystem";
import type { Energy } from "../systems/energySystem";
import type { Board } from "../systems/mergeSystem";

/** Everything that is saved between visits. */
export interface GameState {
  board: Board;
  /** IDs of finished quests. Emptied when a new broken shelf arrives. */
  completedQuests: string[];
  /** The reading bingo card being played. */
  card: Card;
  /** Rewards already given for this card, so none is given twice. */
  claimedRewards: string[];
  /** Cards with every book read, oldest first. */
  finishedCards: Card[];
  energy: Energy;
  /** The day the last gift was opened, or null before the first one. */
  lastGiftDay: string | null;
}
