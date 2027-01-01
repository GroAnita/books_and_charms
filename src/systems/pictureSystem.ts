import {
  COURTYARD,
  GROUND,
  LANTERN,
  SKY,
  courtyardLife,
  places,
  shopkeeper,
} from "../data/courtyard";
import { getItem, imagePath, items } from "../data/items";
import { livingRooms, stageIn, type LivingRoom } from "../data/livingRooms";
import { projects, quests, rooms, type Quest } from "../data/quests";
import { eggOf, guardianOf, medallionOf, signs } from "../data/zodiac";
import type { GameState } from "../types/GameState";
import { chainOf } from "./chainSystem";
import {
  courtyardPlaces,
  isShopkeeperHome,
  restoredRooms,
} from "./courtyardSystem";
import { GIFTS } from "./giftSystem";
import { pictureOf } from "./growSystem";
import { letterPieces } from "./letterSystem";
import {
  currentQuest,
  currentTasks,
  isProjectDone,
  startNextProject,
} from "./questSystem";
import { guardianOutside, isWelcomeDue, zodiacPictures } from "./zodiacSystem";

export const MOONWING = "moonwing-flying";
/** The name of the game, with both cats. */
export const LOGO = "moonlit-bookshop-logo";
/** The book that the zodiac sanctuary lies behind. */
export const DOOR = "zodiac-door";
export const COIN = "coin";
export const BINGO_BOOK = "bingo-book";
/** The little dragon that keeps the menu. */
export const DRAGON = "waving-dragon-menu";
export const ROOM_ICON = "room-button";
/** The keepsake chest below the board. */
export const CHEST = { closed: "storage-chest-closed", open: "storage-chest-open" };

/** What is always around the board. These cannot come later than the board. */
export const aroundBoard = [
  "gift-chest",
  ...Object.values(CHEST),
  COIN,
  BINGO_BOOK,
  DRAGON,
  ROOM_ICON,
];

/** Where each picture is, by the name it is used by in the game. */
const files = new Map<string, string>([
  ...items.map(({ id, image }): [string, string] => [id, image]),
  ...items
    .flatMap(({ grown = [] }) => grown)
    .map((key): [string, string] => [key, imagePath(key)]),
  ["gift-chest", "assets/ui/gift-chest.webp"],
  [LOGO, `assets/ui/${LOGO}.webp`],
  [DOOR, `assets/ui/${DOOR}.webp`],
  ...inFolder("ui", [...Object.values(CHEST), COIN, BINGO_BOOK, DRAGON, ROOM_ICON]),
  ["story-seed", "assets/plants/story-seed.webp"],
  ...inFolder("furniture", quests.flatMap(({ before, after, halfway }) => [before, after, halfway?.picture ?? []].flat())),
  ...inFolder("portraits", quests.flatMap((quest) => portraits(quest))),
  ...inFolder("clues", quests.flatMap(({ cluePicture = [] }) => cluePicture)),
  ...inFolder(
    "familiars",
    livingRooms.flatMap(({ pictures }) => pictures.flatMap(livingPictures)),
  ),
  ...inFolder("familiars", lifeAt(courtyardLife, rooms.length)),
  ...inFolder(
    "familiars",
    signs.flatMap(({ id }) => [eggOf(id), guardianOf(id), medallionOf(id)]),
  ),
  ...inFolder("courtyard", [
    COURTYARD,
    SKY,
    GROUND,
    LANTERN,
    "courtyard-odin",
    "courtyard-mons-asleep",
    ...places.map(({ picture }) => picture),
    shopkeeper.picture,
  ]),
]);

function inFolder(folder: string, keys: string[]): [string, string][] {
  return keys.map((key) => [key, `assets/${folder}/${key}.webp`]);
}

export function pictureFile(key: string): string {
  const file = files.get(key);
  if (!file) throw new Error(`Unknown picture: ${key}`);
  return file;
}

/** The asker as they look in this stage, and as they usually look. */
function portraits({ asker, portrait = asker }: Quest): string[] {
  return [portrait, `${portrait}-thanks`, asker, `${asker}-thanks`];
}

/** What moves on top of a room picture. */
function livingPictures(picture: string): string[] {
  const room = livingRooms.find((room) => stageIn(room, picture) >= 0);
  return room ? lifeAt(room, stageIn(room, picture)) : [];
}

/** What moves in a room after this many stages. */
function lifeAt(room: LivingRoom, stage: number): string[] {
  const isHere = ({ from, until = Infinity }: { from: number; until?: number }) =>
    stage >= from && stage < until;
  const { guests, plants = [], moonwings = [], books = [], hanging = [] } = room;
  const { orbit, opening, writing } = room;
  return [
    ...guests
      .filter(isHere)
      .flatMap(({ id, blinks }) => (blinks ? [id, `${id}-blink`] : [id])),
    ...plants.filter(isHere).map(({ id }) => id),
    ...(moonwings.some(isHere) ? [MOONWING] : []),
    ...unique([...books, ...hanging].filter(isHere).map(({ id }) => id)),
    ...(writing ? [writing.id] : []),
    ...(opening && isHere(opening) ? [opening.id] : []),
    ...(orbit && isHere(orbit) ? orbit.planets.map(({ id }) => id) : []),
  ];
}

/** Where the colour runs out from in a new room picture, if it does. */
export function spreadsFrom(picture: string): [number, number] | null {
  const room = livingRooms.find(({ pictures }) => pictures.includes(picture));
  return room?.spreadsFrom?.[room.pictures.indexOf(picture) - 1] ?? null;
}

/** A room picture and everything on top of it. */
export function roomPictures(picture: string): string[] {
  const seed = picture === "garden-seed" ? ["story-seed"] : [];
  return [picture, ...seed, ...livingPictures(picture)];
}

/** The pictures of a project in order: before, then one for each stage. */
export function picturesUpTo(picture: string): string[] {
  const list: Quest[] =
    Object.values(projects).find((stages: Quest[]) =>
      stages.some(({ before, after, halfway }) =>
        [before, after, halfway?.picture].includes(picture),
      ),
    ) ?? [];
  const keys = [
    list[0]?.before,
    ...list.flatMap(({ after, halfway }) => [halfway?.picture ?? [], after].flat()),
  ];
  return keys.slice(0, keys.indexOf(picture) + 1);
}

/** The room picture that belongs to the game as it is now. */
export function currentRoomPicture(state: GameState): string {
  const quest = currentQuest(state);
  if (isProjectDone(state)) return quest.after;
  const isPastHalf = state.completedTasks.length >= quest.tasks.length / 2;
  return isPastHalf ? pictureBefore(quest) : quest.before;
}

/** How the room looks just before this stage is finished. */
export function pictureBefore({ before, halfway }: Quest): string {
  return halfway?.picture ?? before;
}

/** What the player sees when a stage is finished. */
export function revealPictures(quest: Quest): string[] {
  return [
    ...roomPictures(pictureBefore(quest)),
    ...roomPictures(quest.after),
    ...portraits(quest).slice(0, 2),
    ...(quest.cluePicture ? [quest.cluePicture] : []),
  ];
}

/** The courtyard, with what the player has found there so far. */
export function courtyardPictures(state: GameState): string[] {
  const found = courtyardPlaces(state);
  const guardian = guardianOutside(state);
  return [
    LOGO,
    COURTYARD,
    SKY,
    GROUND,
    LANTERN,
    ...lifeAt(courtyardLife, restoredRooms(state).length),
    ...places.filter(({ id }) => found.includes(id)).map((place) => place.picture),
    ...(isShopkeeperHome(state) ? [shopkeeper.picture] : []),
    ...(guardian ? [guardianOf(guardian)] : []),
  ];
}

/** What the board needs before it can be shown. */
export function picturesNow(state: GameState): string[] {
  const quest = currentQuest(state);
  const cards = currentTasks(state).slice(0, 3);
  return unique([
    ...aroundBoard,
    portraits(quest)[0],
    ...state.board
      .filter((id) => id !== null)
      .map((id) => pictureOf(state, id)),
    ...(quest.brings ?? []).map((id) => pictureOf(state, id)),
    ...cards.flatMap(({ needs }) => needs.map(({ itemId }) => itemId)),
  ]);
}

/** What the player could need soon, with the most likely first. */
export function picturesSoon(state: GameState): string[] {
  const quest = currentQuest(state);
  const next = nextStage(state);
  return unique([
    ...picturesNow(state),
    ...(isWelcomeDue(state) || isWelcomeDue(next) ? [DOOR] : []),
    ...roomPictures(currentRoomPicture(state)),
    ...(state.project === "zodiac" ? zodiacPictures(state) : []),
    ...GIFTS.flat(),
    ...letterPieces(state),
    ...Object.values(state.chest).flat().map((id) => pictureOf(state, id)),
    // A generator can grow at any time.
    ...state.board.flatMap((id) => (id && getItem(id).grown) || []),
    ...piecesFor(state),
    ...(isProjectDone(state) ? [] : revealPictures(quest)),
    ...picturesNow(next),
    ...roomPictures(currentRoomPicture(next)),
    ...courtyardPictures(next),
  ]);
}

/** Every piece that can be made from what is here, with small ones first. */
function piecesFor(state: GameState): string[] {
  const { brings = [], tasks } = currentQuest(state);
  const here = [...state.board.filter((id) => id !== null), ...brings];
  const made = here.flatMap((id) => {
    const { produces, surprise } = getItem(id);
    return [id, produces ?? [], surprise ?? []].flat();
  });
  const needed = tasks.flatMap(({ needs }) => needs.map(({ itemId }) => itemId));
  return unique([...made, ...needed])
    .flatMap((id) => chainOf(id))
    .sort((a, b) => a.level - b.level)
    .map(({ id }) => id);
}

/** The game as it will be when this stage is finished. */
function nextStage(state: GameState): GameState {
  const { id } = currentQuest(state);
  const after = {
    ...state,
    completedQuests: unique([...state.completedQuests, id]),
    completedTasks: [],
  };
  return startNextProject(after);
}

function unique(keys: string[]): string[] {
  return [...new Set(keys)];
}
