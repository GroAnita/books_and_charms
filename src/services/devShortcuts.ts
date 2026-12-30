import { projects, rooms, type ProjectId, type Quest } from "../data/quests";
import { startingBoard } from "../data/startingBoard";
import { storyPlants } from "../data/storyPlants";
import {
  FREE_SQUARE,
  claimRewards,
  newCard,
  newGame,
  suggestChallenge,
  type Card,
} from "../systems/bingoSystem";
import type { GameState } from "../types/GameState";
import { clearGame, loadGame, useSaveSlot } from "./saveGame";

/**
 * Shortcuts in the address, only used while developing:
 * - ?garden plays a test game where the garden was just finished.
 * - ?bingo plays one where a bingo card was just finished.
 * - ?yard plays one where the dragon yard begins. ?yard=5 starts at stage 5.
 * - ?academy, ?conservatory, ?observatory, ?archives and ?story do
 *   the same.
 * - ?courtyard has all rooms restored. ?courtyard=2 has the first two, and
 *   ?courtyard=0 is a new game.
 * - ?reset starts the game over, or a test game with ?garden&reset.
 *
 * Each test game has its own save, so the real game is still there when the
 * shortcut is taken away. Returns a test game when it is new, otherwise null.
 */
export async function useShortcuts(): Promise<GameState | null> {
  const url = new URL(window.location.href);
  const room = (
    [
      "yard",
      "academy",
      "conservatory",
      "observatory",
      "archives",
      "story",
    ] as const
  ).find((name) => url.searchParams.has(name));
  const stage = room ? url.searchParams.get(room) : null;
  const isBingo = url.searchParams.has("bingo");
  const isGarden = url.searchParams.has("garden");
  const courtyard = url.searchParams.get("courtyard");
  if (room) useSaveSlot(`${room}-test-${stage}`);
  else if (isBingo) useSaveSlot("bingo-test");
  else if (isGarden) useSaveSlot("garden-test");
  else if (courtyard !== null) useSaveSlot(`courtyard-test-${courtyard}`);
  if (url.searchParams.has("reset")) {
    await clearGame();
    // Drop ?reset from the address so the next refresh keeps the new game.
    url.searchParams.delete("reset");
    window.history.replaceState(null, "", url);
  }
  const isTest = room || isBingo || isGarden || courtyard !== null;
  if (!isTest || (await loadGame())) return null;
  if (room) return roomGame(room, Number(stage) || 1);
  if (isBingo) return finishedCardGame();
  if (isGarden) return restoredGame();
  return courtyardGame(courtyard ? Number(courtyard) : rooms.length);
}

/** Books for the finished card. One has no title, as titles are optional. */
const BOOKS = [
  ["cozy-fantasy", "The House in the Cerulean Sea"],
  ["romance", "Pride and Prejudice"],
  ["mystery", "The Hound of the Baskervilles"],
  ["poetry", "Leaves of Grass"],
  ["name-title", "Emma"],
  ["one-word-title", "Dracula"],
  ["blue-cover", ""],
  ["short-stories", "Dubliners"],
];

function finishedCard(): Card {
  const card: Card = BOOKS.map(([challengeId, title], index) => ({
    challengeId,
    read: true,
    title,
    readOn: `2026-12-0${index + 1}`,
    plant: storyPlants[index % storyPlants.length].id,
  }));
  card.splice(FREE_SQUARE, 0, null);
  return card;
}

/**
 * The garden was just finished. The album has a card, and on the current one a
 * book is read and three are waiting.
 */
export function restoredGame(): GameState {
  const card = newCard();
  for (const square of [0, 1, 2, 3]) {
    const challengeId = suggestChallenge(card);
    card[square] = { challengeId, read: square === 0, title: "" };
  }
  return {
    ...newGame(startingBoard),
    project: "garden",
    completedQuests: idsOf([...projects.corner, ...projects.garden]),
    card,
    claimedRewards: ["square-0"],
    finishedCards: [finishedCard()],
    cardThemes: ["mixed", "mixed"],
  };
}

/** Every book on the card is read, so a new card can be chosen. */
export function finishedCardGame(): GameState {
  const state = { ...restoredGame(), card: finishedCard(), claimedRewards: [] };
  return claimRewards(state).state;
}

/** A room at this stage, with energy to play it to the end. */
export function roomGame(room: ProjectId, stage: number): GameState {
  const state = restoredGame();
  const before = rooms.slice(0, rooms.indexOf(room));
  const done = projects[room].slice(0, stage - 1);
  const board = [...state.board];
  const left = new Set(done.flatMap(({ tidies = [] }) => tidies));
  for (const id of done.flatMap(({ brings = [] }) => brings)) {
    if (!left.has(id)) board[board.lastIndexOf(null)] = id;
  }
  return {
    ...state,
    board,
    project: room,
    completedQuests: idsOf([
      ...before.flatMap((id) => projects[id]),
      ...done,
    ]),
    energy: { ...state.energy, amount: 3800 },
    metShopkeeper: room === "story" && stage > 1,
  };
}

/** A game where this many rooms are restored. */
export function courtyardGame(restored: number): GameState {
  if (!(restored > 0)) return newGame(startingBoard);
  const next = rooms[restored];
  const state = roomGame(next ?? rooms[rooms.length - 1], 1);
  if (next) return state;
  const completedQuests = idsOf(rooms.flatMap((id) => projects[id]));
  return { ...state, project: "shelf", completedQuests, metShopkeeper: true };
}

function idsOf(quests: Quest[]): string[] {
  return quests.map(({ id }) => id);
}
