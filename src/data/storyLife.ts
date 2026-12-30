import type { Glow, Hanging, LivingRoom } from "./livingRooms";

/** The number of finished stages when the bookshop on the page lights up. */
const DOOR = 9;

/** Paper clouds and stars on thin threads. */
const CLOUDS = [
  [250, 150, 168],
  [620, 118, 140],
  [1330, 164, 176],
];
const STARS = [
  [96, 236, 46],
  [418, 204, 54],
  [510, 96, 42],
  [812, 196, 50],
  [1178, 112, 54],
  [1468, 268, 44],
];

const hanging = [
  ...CLOUDS.map(
    ([x, y, width]): Hanging => ({ id: "paper-cloud", x, y, width, from: 3, drifts: true }),
  ),
  ...STARS.map(
    ([x, y, width]): Hanging => ({ id: "paper-star", x, y, width, from: 7 }),
  ),
];

/** The windows of the bookshop, which light up one after the other. */
const windows = [
  [690, 486],
  [776, 500],
  [858, 486],
  [774, 386],
  [704, 404],
  [848, 404],
  [852, 338],
].map(
  ([x, y], index): Glow => ({
    x,
    y,
    width: 110,
    height: 130,
    tint: 0xffa840,
    brightest: 0.42,
    duration: 2600,
    delay: index * 900,
    from: DOOR,
  }),
);

/** The golden leaves of the moon tree. */
const leaves = [
  [120, 440],
  [168, 400],
  [216, 418],
  [268, 436],
  [190, 452],
].map(
  ([x, y], index): Glow => ({
    x,
    y,
    width: 74,
    height: 74,
    tint: 0xffe28a,
    brightest: 0.6,
    duration: 1700,
    delay: index * 620,
    from: 6,
  }),
);

/** What moves in the Unfinished Story, on the pages of an open book. */
export const storyLife: LivingRoom = {
  pictures: [
    "story-blank",
    "story-shelf",
    "story-corner",
    "story-garden",
    "story-nest",
    "story-academy",
    "story-moontree",
    "story-tower",
    "story-library",
    "story-door",
    "story-ending",
  ],
  dimmest: 1,
  isPaper: true,
  // Where each stage's pop-up scene stands. The last page is in the middle.
  spreadsFrom: [
    [164, 740],
    [1090, 720],
    [452, 710],
    [1382, 740],
    [1350, 490],
    [192, 490],
    [474, 470],
    [1066, 470],
    [768, 460],
    [768, 800],
  ],
  guests: [
    { id: "popup-nest", x: 1382, y: 838, width: 262, from: 4, rocks: true },
    { id: "shopkeeper-reading", x: 768, y: 922, width: 226, from: 0, until: DOOR, blinks: true, sits: true },
    { id: "shopkeeper-writing", x: 768, y: 922, width: 236, from: DOOR, sits: true },
    { id: "creature-inkling", x: 592, y: 916, width: 80, from: 2, blinks: true, hops: true },
    { id: "creature-paperwhale", x: 1010, y: 232, width: 150, from: 5, blinks: true, floats: true },
    { id: "creature-snailknight", x: 966, y: 914, width: 96, from: 8, blinks: true },
  ],
  hanging,
  writing: {
    id: "paper-writing",
    width: 250,
    places: [
      [330, 262],
      [1180, 236],
      [780, 120],
      [1080, 84],
    ],
    eveningFrom: 7,
  },
  flames: [],
  glows: [...windows, ...leaves],
  sparks: [
    { x: 192, y: 440, halfWidth: 100, height: 120, tint: [0xffe9a8], from: 6 },
  ],
  steam: { x: 1334, y: 492, halfWidth: 12, from: 5 },
  fireflies: [{ x: 768, y: 780, width: 1240, height: 240, count: 9, from: DOOR }],
};
