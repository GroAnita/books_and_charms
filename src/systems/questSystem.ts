import { characters } from "../data/characters";
import { roomItemIds } from "../data/items";
import { projects, quests, rooms, type Quest, type Task } from "../data/quests";
import type { GameState } from "../types/GameState";
import { tidy } from "./chestSystem";
import { addEnergy } from "./energySystem";
import { letterPieces } from "./letterSystem";
import { starGenerators, starPieces } from "./zodiacSystem";
import type { Board } from "./mergeSystem";

export interface Need {
  itemId: string;
  have: number;
  count: number;
}

type Progress = Pick<GameState, "project" | "completedQuests">;

/** The project's first unfinished stage, or its last when all are done. */
export function currentQuest({ project, completedQuests }: Progress): Quest {
  const quests = projects[project];
  return (
    quests.find(({ id }) => !completedQuests.includes(id)) ??
    quests[quests.length - 1]
  );
}

/** What is left to make in the current stage, in order. */
export function currentTasks(
  state: Progress & Pick<GameState, "completedTasks">,
): Task[] {
  if (isProjectDone(state)) return [];
  return currentQuest(state).tasks.filter(
    ({ id }) => !state.completedTasks.includes(id),
  );
}

/** True when every stage in the current project is done. */
export function isProjectDone({ project, completedQuests }: Progress): boolean {
  return projects[project].every(({ id }) => completedQuests.includes(id));
}

/** The stage whose asker the player has not helped before, if they greet. */
export function newAcquaintance(state: Progress): Quest | null {
  if (isProjectDone(state)) return null;
  const quest = currentQuest(state);
  const isKnown = quests.some(
    ({ id, asker }) =>
      asker === quest.asker && state.completedQuests.includes(id),
  );
  const { greeting, welcome } = characters[quest.asker] ?? {};
  return (greeting || welcome) && !isKnown ? quest : null;
}

/** The stages whose clues were found so far, oldest first. */
export function cluesFound({
  completedQuests,
}: Pick<GameState, "completedQuests">): Quest[] {
  return quests.filter(({ id, clue }) => clue && completedQuests.includes(id));
}

/** The stages whose pages of the player's own story were found so far. */
export function pagesFound({
  completedQuests,
}: Pick<GameState, "completedQuests">): Quest[] {
  return quests.filter(({ id, page }) => page && completedQuests.includes(id));
}

/** The stages whose star tales were found so far. */
export function talesFound({
  completedQuests,
}: Pick<GameState, "completedQuests">): Quest[] {
  return quests.filter(({ id, tale }) => tale && completedQuests.includes(id));
}

/** True when the player has done this many tasks and gets the small present. */
export function isHalfway({ tasks, halfway }: Quest, done: number): boolean {
  return halfway !== undefined && done === Math.ceil(tasks.length / 2);
}

/** True when the last shopkeeper looks up from the book for the first time. */
export function isMeetingDue({
  project,
  metShopkeeper,
}: Pick<GameState, "project" | "metShopkeeper">): boolean {
  return project === "story" && !metShopkeeper;
}

/** True when it is time for a reading challenge. */
export function isShelfFull(state: Progress): boolean {
  return state.project === "shelf" && isProjectDone(state);
}

/** What letters and star quests still use, whatever the room needs. */
export function keptPieces(state: GameState): string[] {
  return [...letterPieces(state), ...starPieces(state)];
}

/**
 * Moves on from a finished project. A full shelf leads to the next room,
 * and a finished room to a new broken shelf. Later only shelves keep arriving.
 */
export function startNextProject(state: GameState): GameState {
  if (!isProjectDone(state)) return state;
  if (state.project !== "shelf") {
    // Nothing else uses these pieces, so they make room on the board.
    const kept = keptPieces(state);
    const isOver = (id: string) => roomItemIds.has(id) && !kept.includes(id);
    return { ...tidy(state, isOver), project: "shelf" };
  }
  const completedQuests = state.completedQuests.filter((done) =>
    projects.shelf.every(({ id }) => id !== done),
  );
  const room = rooms.find(
    (project) => !isProjectDone({ project, completedQuests }),
  );
  return { ...state, completedQuests, project: room ?? "shelf" };
}

/**
 * Adds the generators the current stage, letter and star quests need. One that finds no empty cell
 * waits, so call this again later. Returns null when nothing arrives.
 */
export function bringGenerators(
  state: GameState,
): { state: GameState; cells: number[] } | null {
  const letter = letterPieces(state).slice(0, 1);
  const board = [...state.board];
  const cells: number[] = [];
  for (const id of [...(currentQuest(state).brings ?? []), ...letter, ...starGenerators(state)]) {
    const cell = board.lastIndexOf(null);
    const isHere = board.includes(id) || state.chest.producers.includes(id);
    if (isHere || cell === -1) continue;
    board[cell] = id;
    cells.push(cell);
  }
  return cells.length > 0 ? { state: { ...state, board }, cells } : null;
}

/** How much of each material is on the board, up to the amount needed. */
export function taskNeeds(board: Board, task: Task): Need[] {
  return task.needs.map(({ itemId, count }) => {
    const onBoard = board.filter((id) => id === itemId).length;
    return { itemId, count, have: Math.min(onBoard, count) };
  });
}

export function isTaskReady(board: Board, task: Task): boolean {
  return taskNeeds(board, task).every(({ have, count }) => have === count);
}

/**
 * Finishes a task and takes its materials off the board, once only. The last
 * task finishes the stage, which gives its energy and tidies the board. Halfway
 * there can be a small present.
 * Returns null when the task is not a current one or something is missing.
 */
export function completeTask(
  state: GameState,
  taskId: string,
): { state: GameState; usedCells: number[]; finished: Quest | null; halfway?: Quest } | null {
  const left = currentTasks(state);
  const task = left.find(({ id }) => id === taskId);
  if (!task || !isTaskReady(state.board, task)) return null;

  const board = [...state.board];
  const usedCells: number[] = [];
  for (const { itemId, count } of task.needs) {
    for (let i = 0; i < count; i++) {
      const cell = board.indexOf(itemId);
      board[cell] = null;
      usedCells.push(cell);
    }
  }
  if (left.length > 1) {
    const completedTasks = [...state.completedTasks, taskId];
    const quest = currentQuest(state);
    const next = { ...state, board, completedTasks };
    if (!isHalfway(quest, quest.tasks.length - left.length + 1)) {
      return { state: next, usedCells, finished: null };
    }
    const energy = addEnergy(state.energy, quest.halfway?.energy ?? 0);
    return {
      state: { ...next, energy },
      usedCells,
      finished: null,
      halfway: quest,
    };
  }

  const quest = currentQuest(state);
  const kept = letterPieces(state);
  const isOver = (id: string) =>
    quest.tidies?.includes(id) === true && !kept.includes(id);
  return {
    state: {
      ...tidy({ ...state, board }, isOver),
      completedQuests: [...state.completedQuests, quest.id],
      completedTasks: [],
      energy: addEnergy(state.energy, quest.energy ?? 0),
    },
    usedCells,
    finished: quest,
  };
}
