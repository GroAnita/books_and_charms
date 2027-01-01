import { generatorIds, items } from "../data/items";
import { letters } from "../data/letters";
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
import { store } from "../systems/chestSystem";
import { HOLDS, largestSize } from "../systems/growSystem";
import { newZodiac, starGenerators, type Zodiac } from "../systems/zodiacSystem";
import { dreamOf, signs, wishes, type SignId } from "../data/zodiac";
import type { GameState } from "../types/GameState";
import { clearGame, loadGame, useSaveSlot } from "./saveGame";

/**
 * Shortcuts in the address, only used while developing:
 * - ?garden plays a test game where the garden was just finished.
 * - ?bingo plays one where a bingo card was just finished.
 * - ?yard plays one where the dragon yard begins. ?yard=5 starts at stage 5.
 * - ?academy, ?conservatory, ?observatory, ?archives, ?story and ?zodiac do
 *   the same.
 * - ?generators has generators of every size, and pieces to build with.
 * - ?chest is the same, with something in the keepsake chest, and 140 coins.
 * - ?letters has the first letter from the academy. ?letters=12 has the twelfth.
 * - ?courtyard has all rooms restored. ?courtyard=2 has the first two, and
 *   ?courtyard=0 is a new game.
 * - ?guardians has the sanctuary finished and one guardian awake, with pieces for
 *   the next. ?guardians=4 has four awake, and what the first wish needs.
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
      "zodiac",
    ] as const
  ).find((name) => url.searchParams.has(name));
  const stage = room ? url.searchParams.get(room) : null;
  const isBingo = url.searchParams.has("bingo");
  const isGarden = url.searchParams.has("garden");
  const isGrowing = url.searchParams.has("generators");
  const isChest = url.searchParams.has("chest");
  const letter = url.searchParams.get("letters");
  const courtyard = url.searchParams.get("courtyard");
  const guardians = url.searchParams.get("guardians");
  if (room) useSaveSlot(`${room}-test-${stage}`);
  else if (isBingo) useSaveSlot("bingo-test");
  else if (isGarden) useSaveSlot("garden-test");
  else if (isGrowing) useSaveSlot("generators-test");
  else if (isChest) useSaveSlot("chest-test");
  else if (letter !== null) useSaveSlot(`letters-test-${letter}`);
  else if (courtyard !== null) useSaveSlot(`courtyard-test-${courtyard}`);
  else if (guardians !== null) useSaveSlot(`guardians-test-${guardians}`);
  if (url.searchParams.has("reset")) {
    await clearGame();
    // Drop ?reset from the address so the next refresh keeps the new game.
    url.searchParams.delete("reset");
    window.history.replaceState(null, "", url);
  }
  const isTest =
    room ||
    isBingo ||
    isGarden ||
    isGrowing ||
    isChest ||
    letter !== null ||
    guardians !== null ||
    courtyard !== null;
  if (!isTest || (await loadGame())) return null;
  if (room) return roomGame(room, Number(stage) || 1);
  if (isBingo) return finishedCardGame();
  if (isGarden) return restoredGame();
  if (isGrowing) return growingGame();
  if (isChest) return chestGame();
  if (letter !== null) return letterGame(Number(letter) || 1);
  if (guardians !== null) return guardianGame(Number(guardians) || 1);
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
    energy: { ...state.energy, amount: 6200 },
    metShopkeeper: room === "zodiac" || (room === "story" && stage > 1),
    zodiac: zodiacAt(room === "zodiac" ? stage : 0),
    generators: fullGrown(),
  };
}

/** From the second stage a sign is chosen, and in the last one its egg has hatched. */
function zodiacAt(stage: number): Zodiac {
  if (stage < 2) return newZodiac();
  const awake: SignId[] = stage > 5 ? ["gemini"] : [];
  return { hasMet: true, sign: "gemini", awake, companion: awake[0] ?? null, wishes: 0 };
}

/** Every generator as large as it gets, so a test game never has to wait. */
function fullGrown(): GameState["generators"] {
  const generators: GameState["generators"] = {};
  for (const { id, produces } of items) {
    if (!produces) continue;
    const size = largestSize(id);
    generators[id] = { size, parts: [], left: HOLDS[size], since: Date.now() };
  }
  return generators;
}

/** Small, medium and large generators, and what it takes to build them. */
export function growingGame(): GameState {
  const state = roomGame("story", 8);
  const board: GameState["board"] = Array(state.board.length).fill(null);
  const since = Date.now();
  const generators = ["twig-tree", "toolbox", "inkwell", "feather-basket"];
  generators.push("tea-cupboard", "star-bucket", "paper-stack", "type-case");
  generators.push("ribbon-drawer");
  generators.forEach((id, index) => (board[board.length - 1 - index] = id));
  const pieces = ["log", "log", "hammer", "plank", "hammer", "book", "hammer"];
  pieces.push("plank", "plank", "tool-kit", "silver-quill", "plank-stack");
  pieces.push("tool-kit", "round-teapot", "twig", "twig");
  pieces.forEach((id, index) => (board[index] = id));
  return {
    ...state,
    board,
    energy: { ...state.energy, amount: 300 },
    generators: {
      "twig-tree": { size: 1, parts: [], left: 7, since },
      toolbox: { size: 1, parts: [], left: 3, since },
      inkwell: { size: 1, parts: [], left: 0, since },
      "feather-basket": { size: 2, parts: [], left: 40, since },
      "tea-cupboard": { size: 2, parts: ["tool-kit"], left: 12, since },
      "star-bucket": { size: 3, parts: [], left: 100, since },
    },
  };
}

/** The generators test game, with five pieces and two generators in the chest. */
export function chestGame(): GameState {
  let state: GameState = { ...growingGame(), coins: 140 };
  const producers = ["tea-cupboard", "star-bucket"];
  const cells = [3, 5, 10, 13, 9, ...producers.map((id) => state.board.indexOf(id))];
  for (const cell of cells) state = store(state, cell, Date.now()) ?? state;
  return state;
}

/** This letter has just come, and the ones before it were answered. */
export function letterGame(number: number): GameState {
  const sent = Math.min(Math.max(number, 1), letters.length) - 1;
  const answered = letters.slice(0, sent).filter(({ answers }) => answers);
  return {
    ...roomGame("conservatory", 1),
    letters: {
      sent,
      day: "2026-01-01",
      hasLetter: true,
      isRead: false,
      answers: Object.fromEntries(answered.map(({ number }) => [number, 0])),
    },
  };
}

/** The sanctuary is finished, and this many guardians are awake. */
export function guardianGame(count: number): GameState {
  const state = courtyardGame(rooms.length);
  const others = signs.map(({ id }) => id).filter((id) => id !== "gemini");
  const awake: SignId[] = ["gemini", ...others].slice(0, count) as SignId[];
  const granted = wishes.filter((wish) => wish.awake < awake.length).length;
  const sleeping = others.find((id) => !awake.includes(id));
  const zodiac = { ...state.zodiac, awake, wishes: granted };
  const wish = wishes[granted];
  const pieces = [
    ...(sleeping ? dreamOf(sleeping) : []),
    ...(wish?.awake === awake.length ? [wish.itemId] : []),
  ];
  const board: GameState["board"] = state.board.map(() => null);
  pieces.forEach((id, index) => (board[index] = id));
  const here = [...generatorIds, ...starGenerators({ ...state, zodiac })];
  here.forEach((id, index) => (board[board.length - 1 - index] = id));
  return { ...state, zodiac, board };
}

/** A game where this many rooms are restored. */
export function courtyardGame(restored: number): GameState {
  if (!(restored > 0)) return newGame(startingBoard);
  const next = rooms[restored];
  const state = roomGame(next ?? rooms[rooms.length - 1], 1);
  if (next) return state;
  const completedQuests = idsOf(rooms.flatMap((id) => projects[id]));
  return { ...state, project: "shelf", completedQuests, metShopkeeper: true, zodiac: zodiacAt(6) };
}

function idsOf(quests: Quest[]): string[] {
  return quests.map(({ id }) => id);
}
