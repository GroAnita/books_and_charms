import type { PlaceId } from "../data/courtyard";
import { projects, rooms, type ProjectId } from "../data/quests";
import type { GameState } from "../types/GameState";
import { hasLetterbox } from "./letterSystem";
import { isProjectDone } from "./questSystem";

type Progress = Pick<GameState, "project" | "completedQuests"> &
  Partial<Pick<GameState, "letters">>;

/** The rooms that are finished, oldest first. */
export function restoredRooms({
  completedQuests,
}: Pick<GameState, "completedQuests">): ProjectId[] {
  return rooms.filter((project) => isProjectDone({ project, completedQuests }));
}

/** True once the last shopkeeper has come home. */
export function isShopkeeperHome(
  state: Pick<GameState, "completedQuests">,
): boolean {
  return restoredRooms(state).includes("story");
}

/**
 * What stands in the courtyard. A new player only finds the door and the cats,
 * and the rest arrives one by one. Nothing ever leaves again, although a new
 * broken shelf makes the game forget the stages of the old one.
 */
export function courtyardPlaces(state: Progress): PlaceId[] {
  const { project, completedQuests } = state;
  const hasFilledShelf =
    project !== "shelf" ||
    isProjectDone(state) ||
    completedQuests.includes(projects.corner[0].id);
  const found: PlaceId[] = [];
  if (hasFilledShelf || completedQuests.length > 0) found.push("chest");
  if (hasFilledShelf) found.push("noticeboard", "journal");
  if (completedQuests.includes(projects.corner[0].id)) found.push("stall");
  if (hasLetterbox(state)) found.push("letterbox");
  return found;
}
