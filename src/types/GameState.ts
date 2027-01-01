import type { ThemeId } from "../data/cardThemes";
import type { ProjectId } from "../data/quests";
import type { Card } from "../systems/bingoSystem";
import type { Chest, Tab } from "../systems/chestSystem";
import type { Energy } from "../systems/energySystem";
import type { Growth } from "../systems/growSystem";
import type { Post } from "../systems/letterSystem";
import type { Board } from "../systems/mergeSystem";
import type { DailyRequest } from "../systems/requestSystem";
import type { Zodiac } from "../systems/zodiacSystem";

/** Everything that is saved between visits. */
export interface GameState {
  board: Board;
  /** What the player is restoring now. */
  project: ProjectId;
  /** IDs of finished stages. A new broken shelf removes the shelf stages. */
  completedQuests: string[];
  /** IDs of finished tasks in the current stage. */
  completedTasks: string[];
  /** The reading bingo card being played. */
  card: Card;
  /** Rewards already given for this card, so none is given twice. */
  claimedRewards: string[];
  /** Cards with every book read, oldest first. */
  finishedCards: Card[];
  /** The theme of each finished card, then of the card being played. */
  cardThemes: ThemeId[];
  energy: Energy;
  /** The day the last gift was opened, or null before the first one. */
  lastGiftDay: string | null;
  /** What Mons asked for last, or null before the first time. */
  request: DailyRequest | null;
  /** True once the player has met the last shopkeeper. */
  metShopkeeper: boolean;
  /** How far each generator has come. One that is not here is small and full. */
  generators: Record<string, Growth>;
  /** What the player keeps in the keepsake chest. */
  chest: Chest;
  /** How many compartments of the chest are open, in each tab. */
  openSlots: Record<Tab, number>;
  /** What the player got for pieces they sold, and has not spent. */
  coins: number;
  /** The letters from the academy, or null until it is finished. */
  letters: Post | null;
  zodiac: Zodiac;
}
