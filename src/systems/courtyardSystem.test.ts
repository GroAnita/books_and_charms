import { expect, it } from "vitest";
import { places } from "../data/courtyard";
import { projects, rooms } from "../data/quests";
import { startingBoard } from "../data/startingBoard";
import { courtyardGame } from "../services/devShortcuts";
import { newGame } from "./bingoSystem";
import { courtyardPlaces, restoredRooms } from "./courtyardSystem";
import { courtyardPictures, pictureFile } from "./pictureSystem";
import { startNextProject } from "./questSystem";

const drawn = Object.keys(import.meta.glob("/public/assets/**/*.webp"));
const ALL = ["chest", "noticeboard", "journal", "stall"];

it("a new player finds only the door and the cats", () => {
  expect(courtyardPlaces(newGame(startingBoard))).toEqual([]);
});

it("places arrive one by one and never leave again", () => {
  let state = newGame(startingBoard);
  let before: string[] = [];
  const seen: string[][] = [];
  // The first shelf, all the rooms with shelves in between, and one shelf more.
  for (let round = 0; round < rooms.length * 2 + 2; round++) {
    for (const { id } of projects[state.project]) {
      if (state.completedQuests.includes(id)) continue;
      const completedQuests = [...state.completedQuests, id];
      state = { ...state, completedQuests };
      const now = courtyardPlaces(state);
      expect(now).toEqual(expect.arrayContaining(before));
      before = now;
      seen.push(now);
    }
    state = startNextProject(state);
    expect(courtyardPlaces(state)).toEqual(expect.arrayContaining(before));
  }
  expect(seen[0]).toEqual(["chest"]);
  expect(seen[1]).toEqual(["chest", "noticeboard", "journal"]);
  expect(seen[2]).toEqual(ALL);
  expect(restoredRooms(state)).toEqual(rooms);
});

it("every place has a spot in the courtyard", () => {
  expect(places.map(({ id }) => id).sort()).toEqual(
    [...ALL, "letterbox"].sort(),
  );
});

it.each([0, 1, 2, 3, 4, 5, 6])("everything is drawn after %i rooms", (count) => {
  const state = courtyardGame(count);
  expect(restoredRooms(state)).toEqual(rooms.slice(0, count));
  for (const key of courtyardPictures(state)) {
    expect(drawn).toContain(`/public/${pictureFile(key)}`);
  }
});

it("a restored room leaves something behind", () => {
  const pictures = (count: number) => courtyardPictures(courtyardGame(count));
  expect(pictures(2)).not.toContain("baby-dragon-blue");
  expect(pictures(3)).toContain("baby-dragon-blue");
  expect(pictures(4)).toContain("familiar-owl");
  expect(pictures(6)).toContain("creature-cloud");
});
