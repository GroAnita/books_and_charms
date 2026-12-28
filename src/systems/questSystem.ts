import { cornerItemIds } from "../data/items";
import { projects, type ProjectId, type Quest } from "../data/quests";
import type { GameState } from "../types/GameState";
import { REWARDS, addEnergy } from "./energySystem";
import type { Board } from "./mergeSystem";

export interface Need {
  itemId: string;
  have: number;
  count: number;
}

type Progress = Pick<GameState, "project" | "completedQuests">;

/** The project's first unfinished quest, or its last when all are done. */
export function currentQuest({ project, completedQuests }: Progress): Quest {
  const quests = projects[project];
  return (
    quests.find(({ id }) => !completedQuests.includes(id)) ??
    quests[quests.length - 1]
  );
}

/** True when every quest in the current project is done. */
export function isProjectDone({ project, completedQuests }: Progress): boolean {
  return projects[project].every(({ id }) => completedQuests.includes(id));
}

/** True when it is time for a reading challenge. */
export function isShelfFull(state: Progress): boolean {
  return state.project === "shelf" && isProjectDone(state);
}

/**
 * Moves on from a finished project. The reading corner comes after the first
 * full shelf and is restored once. Then new broken shelves keep arriving.
 */
export function startNextProject(state: GameState): GameState {
  if (!isProjectDone(state)) return state;
  if (state.project === "corner") {
    // Nothing else uses these pieces, so they make room on the board.
    const board = state.board.map((id) =>
      id && cornerItemIds.has(id) ? null : id,
    );
    return { ...state, board, project: "shelf" };
  }
  const completedQuests = state.completedQuests.filter((done) =>
    projects.shelf.every(({ id }) => id !== done),
  );
  const next: ProjectId = isProjectDone({ project: "corner", completedQuests })
    ? "shelf"
    : "corner";
  return { ...state, completedQuests, project: next };
}

/**
 * Adds the generators the current quest needs. One that finds no empty cell
 * waits, so call this again later. Returns null when nothing arrives.
 */
export function bringGenerators(
  state: GameState,
): { state: GameState; cells: number[] } | null {
  const quests = projects[state.project];
  const reached = quests.slice(0, quests.indexOf(currentQuest(state)) + 1);
  const board = [...state.board];
  const cells: number[] = [];
  for (const id of reached.flatMap(({ brings }) => brings ?? [])) {
    const cell = board.lastIndexOf(null);
    if (board.includes(id) || cell === -1) continue;
    board[cell] = id;
    cells.push(cell);
  }
  return cells.length > 0 ? { state: { ...state, board }, cells } : null;
}

/** How much of each material is on the board, up to the amount needed. */
export function questNeeds(board: Board, quest: Quest): Need[] {
  return quest.needs.map(({ itemId, count }) => {
    const onBoard = board.filter((id) => id === itemId).length;
    return { itemId, count, have: Math.min(onBoard, count) };
  });
}

/**
 * Finishes a quest and takes its materials off the board, once only. The last
 * quest in a project also gives energy.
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
  const { project } = state;
  const completedQuests = [...state.completedQuests, quest.id];
  return {
    state: {
      ...state,
      board,
      completedQuests,
      energy: isProjectDone({ project, completedQuests })
        ? addEnergy(state.energy, REWARDS[project])
        : state.energy,
    },
    usedCells,
  };
}
