import { quests, type Quest } from "../data/quests";
import type { GameState } from "../types/GameState";
import { REWARDS, addEnergy } from "./energySystem";
import type { Board } from "./mergeSystem";

export interface Need {
  itemId: string;
  have: number;
  count: number;
}

/** The first unfinished quest, or the last one when all are done. */
export function currentQuest(completedQuests: string[]): Quest {
  return (
    quests.find(({ id }) => !completedQuests.includes(id)) ??
    quests[quests.length - 1]
  );
}

/** True when every quest for this shelf is done. */
export function isShelfFull(completedQuests: string[]): boolean {
  return quests.every(({ id }) => completedQuests.includes(id));
}

/** How much of each material is on the board, up to the amount needed. */
export function questNeeds(board: Board, quest: Quest): Need[] {
  return quest.needs.map(({ itemId, count }) => {
    const onBoard = board.filter((id) => id === itemId).length;
    return { itemId, count, have: Math.min(onBoard, count) };
  });
}

/**
 * Finishes a quest and takes its materials off the board, once only. The quest
 * that fills the shelf also gives energy.
 * Returns null when it is already done or something is missing.
 */
export function completeQuest(
  state: GameState,
  quest: Quest,
): { state: GameState; usedCells: number[] } | null {
  if (state.completedQuests.includes(quest.id)) return null;

  const board = [...state.board];
  const usedCells: number[] = [];
  for (const { itemId, count } of quest.needs) {
    for (let i = 0; i < count; i++) {
      const cell = board.indexOf(itemId);
      if (cell === -1) return null;
      board[cell] = null;
      usedCells.push(cell);
    }
  }
  const completedQuests = [...state.completedQuests, quest.id];
  return {
    state: {
      ...state,
      board,
      completedQuests,
      energy: isShelfFull(completedQuests)
        ? addEnergy(state.energy, REWARDS.shelf)
        : state.energy,
    },
    usedCells,
  };
}
