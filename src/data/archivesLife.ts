import type { FlyingBook, Glow, LivingRoom } from "./livingRooms";

/** The last stage, where the locked book comes home. */
const HOME = 10;

/** The colour of each flying book, its place in the air and where it lands. */
const BOOKS: [string, number, number, number, number][] = [
  ["red", 640, 170, 648, 374],
  ["green", 960, 150, 966, 334],
  ["blue", 380, 200, 466, 324],
  ["purple", 1180, 190, 1070, 324],
  ["red", 1080, 100, 928, 378],
  ["blue", 800, 230, 793, 328],
  ["green", 500, 110, 569, 334],
  ["purple", 280, 150, 364, 490],
  ["red", 1290, 140, 1194, 504],
];

/** The small treasures in the cabinet. */
const ARTEFACTS = [
  [1172, 590],
  [1232, 572],
  [1163, 640],
  [1202, 641],
  [1241, 634],
];

const books = BOOKS.map(
  ([colour, x, y, landsX, landsY], index): FlyingBook => ({
    id: `flying-book-${colour}`,
    x,
    y,
    width: 78,
    loop: { width: 300, height: 120 },
    from: index + 1,
    lands: { x: landsX, y: landsY, from: HOME },
  }),
);

const artefacts = ARTEFACTS.map(
  ([x, y], index): Glow => ({
    x,
    y,
    width: 54,
    height: 54,
    tint: 0xffd873,
    brightest: 0.6,
    duration: 1900,
    delay: index * 760,
    from: 8,
  }),
);

/** What moves in the Forbidden Archives. */
export const archivesLife: LivingRoom = {
  pictures: [
    "archives-abandoned",
    "archives-keys",
    "archives-cursed",
    "archives-quills",
    "archives-lamps",
    "archives-manuscripts",
    "archives-seals",
    "archives-ink",
    "archives-artefacts",
    "archives-bookcase",
    "archives-book",
  ],
  dimmest: 0.84,
  guests: [
    { id: "cats-asleep", x: 768, y: 958, width: 206, from: 0, until: HOME, asleep: true },
    { id: "cats-awake", x: 768, y: 958, width: 194, from: HOME, blinks: true },
    { id: "creature-dustbunny", x: 560, y: 978, width: 96, from: 2, blinks: true, hops: true },
    { id: "creature-bookworm", x: 1000, y: 986, width: 98, from: 5, blinks: true },
    { id: "creature-paperbird", x: 1012, y: 498, width: 84, from: 8, blinks: true, floats: true },
  ],
  books,
  // The lamp on the mending table.
  flames: [{ x: 230, y: 788, size: 140, from: 5 }],
  glows: [
    ...artefacts,
    // Lights on the pillars.
    ...[466, 1070].map((x, index) => ({
      x,
      y: 300,
      width: 190,
      height: 170,
      tint: 0xffa040,
      brightest: 0.28,
      duration: 3800 + index * 700,
      from: 0,
    })),
    // The green lamps.
    ...[968, 1026, 1085].map((x, index) => ({
      x,
      y: 704,
      width: 120,
      height: 110,
      tint: 0x60ff70,
      brightest: 0.45,
      duration: 3400,
      delay: index * 500,
      from: 4,
    })),
    // The star above the locked book, and the light from its pages.
    {
      x: 793,
      y: 394,
      width: 110,
      height: 110,
      tint: 0xffe08a,
      brightest: 0.95,
      duration: 2600,
      from: HOME,
    },
    {
      x: 812,
      y: 600,
      width: 130,
      height: 80,
      tint: 0xffc860,
      brightest: 0.42,
      duration: 3000,
      delay: 2400,
      from: HOME,
    },
  ],
  sparks: [
    // Dust in the light.
    { x: 768, y: 520, halfWidth: 560, height: 420, tint: [0xb89a78, 0x8f7d86], from: 0 },
    // Bubbles in the ink maker.
    { x: 1415, y: 612, halfWidth: 26, height: 36, tint: [0xe0a0ff, 0xb870ff], from: 7 },
    { x: 793, y: 550, halfWidth: 46, height: 60, tint: [0xffe08a], from: HOME },
  ],
  // Ink that drips into the bottles.
  waterfalls: [
    { x: 1384, y: 682, halfWidth: 2, height: 24, tint: 0xd070ff, from: 7 },
    { x: 1430, y: 682, halfWidth: 2, height: 24, tint: 0x70ff90, from: 7 },
    { x: 1474, y: 682, halfWidth: 2, height: 24, tint: 0x70b0ff, from: 7 },
  ],
  // One of the calm, cursed books.
  snores: [{ x: 120, y: 610, from: 2 }],
  curl: { x: 1262, y: 728, width: 84, from: 3 },
  opening: { id: "locked-book", x: 790, y: 605, width: 82, from: HOME },
};
