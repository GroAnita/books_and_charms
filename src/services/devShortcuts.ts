import { projects, rooms } from "../data/quests";
import { startingBoard } from "../data/startingBoard";
import { storyPlants } from "../data/storyPlants";
import {
  FREE_SQUARE,
  newCard,
  newGame,
  suggestChallenge,
  type Card,
} from "../systems/bingoSystem";
import type { GameState } from "../types/GameState";
import { clearGame, loadGame, useSaveSlot } from "./saveGame";

/**
 * Shortcuts in the address, only used while developing:
 * - ?garden plays a test game with every room restored. It has its own save,
 *   so the real game is still there when ?garden is taken away.
 * - ?reset starts the game over, or the test game with ?garden&reset.
 *
 * Returns the test game when it is new, and otherwise null.
 */
export async function useShortcuts(): Promise<GameState | null> {
  const url = new URL(window.location.href);
  const garden = url.searchParams.has("garden");
  if (garden) useSaveSlot("garden-test");
  if (url.searchParams.has("reset")) {
    await clearGame();
    // Drop ?reset from the address so the next refresh keeps the new game.
    url.searchParams.delete("reset");
    window.history.replaceState(null, "", url);
  }
  return garden && !(await loadGame()) ? restoredGame() : null;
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
    completedQuests: rooms.flatMap((room) => projects[room].map(({ id }) => id)),
    card,
    claimedRewards: ["square-0"],
    finishedCards: [finishedCard()],
  };
}
