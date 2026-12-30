import { expect, it } from "vitest";
import { projects, rooms, type ProjectId } from "../data/quests";
import { startingBoard } from "../data/startingBoard";
import { roomGame } from "../services/devShortcuts";
import { newGame } from "./bingoSystem";
import {
  pictureFile,
  picturesNow,
  picturesSoon,
  picturesUpTo,
  revealPictures,
  roomPictures,
} from "./pictureSystem";

/** The names of all the picture files. Nothing is opened. */
const drawn = Object.keys(import.meta.glob("/public/assets/**/*.webp"));

const stages = rooms.flatMap((room) =>
  projects[room].map((quest, index) => ({
    room,
    name: `${room} ${index + 1}`,
    quest,
    state: roomGame(room, index + 1),
  })),
);

/** Rooms that can be played while their drawings are on the way. */
const UNDRAWN: ProjectId[] = ["story"];
const drawnStages = stages.filter(({ room }) => !UNDRAWN.includes(room));

it.each(drawnStages)("every picture for $name is drawn", ({ state }) => {
  for (const key of picturesSoon(state)) {
    expect(drawn).toContain(`/public/${pictureFile(key)}`);
  }
});

it.each(stages)("$name has its own pictures ready", ({ state, quest }) => {
  const soon = picturesSoon(state);
  expect(soon).toEqual(expect.arrayContaining(revealPictures(quest)));
  for (const { needs } of quest.tasks) {
    for (const { itemId } of needs) expect(soon).toContain(itemId);
  }
});

it("a new game starts with only a few pictures", () => {
  const now = picturesNow(newGame(startingBoard));
  expect(now.length).toBeLessThan(15);
  expect(now).toContain("plank");
  expect(now).not.toContain("shelf-broken");
});

it("gets the next stage ready before it begins", () => {
  const soon = picturesSoon(roomGame("observatory", 4));
  expect(soon).toContain("meteorite-crate");
  expect(soon).toContain("rowan-odin");
  expect(soon).not.toContain("jewel-box");
});

it("gets the shelf ready when a room is nearly finished", () => {
  expect(picturesSoon(roomGame("observatory", 10))).toContain("shelf-broken");
});

it("a room picture brings the guests that are there", () => {
  expect(roomPictures("observatory-lenses")).toEqual([
    "observatory-lenses",
    "odin-stargazing",
    "odin-stargazing-blink",
    "creature-mouse",
    "creature-mouse-blink",
  ]);
  expect(roomPictures("garden-seed")).toEqual(["garden-seed", "story-seed"]);
});

it("the archives bring their flying books, and the locked book at the end", () => {
  const books = roomPictures("archives-cursed");
  expect(books).toContain("flying-book-green");
  expect(books).not.toContain("flying-book-blue");
  expect(books).not.toContain("locked-book");
  expect(roomPictures("archives-book")).toContain("locked-book");
});

it("knows the pictures that came before", () => {
  expect(picturesUpTo("observatory-maps")).toEqual([
    "observatory-abandoned",
    "observatory-stardust",
    "observatory-maps",
  ]);
});
