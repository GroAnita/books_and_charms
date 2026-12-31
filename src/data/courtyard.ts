import type { LivingRoom } from "./livingRooms";

export const COURTYARD = "bookshop-courtyard";
/** What is above and below it. */
export const SKY = "courtyard-sky";
export const GROUND = "courtyard-ground";
/** Stands in the courtyard after the first room, and on the board as the way out. */
export const LANTERN = "courtyard-lantern";

export type PlaceId =
  | "chest"
  | "journal"
  | "letterbox"
  | "noticeboard"
  | "stall";

export interface Place {
  id: PlaceId;
  /** Named after a file in public/assets/courtyard/. */
  picture: string;
  /** Nothing when the picture says enough. */
  label?: string;
  /** The middle of its foot, and how wide it is, on the 720 x 1280 screen. */
  x: number;
  y: number;
  width: number;
}

/** What can be tapped, from the back to the front. The door is in the picture. */
export const places: Place[] = [
  {
    id: "stall",
    picture: "courtyard-energy-stall",
    label: "Energy",
    x: 128,
    y: 1010,
    width: 236,
  },
  {
    id: "noticeboard",
    picture: "courtyard-quest-board",
    label: "Noticeboard",
    x: 596,
    y: 1000,
    width: 218,
  },
  {
    id: "letterbox",
    picture: "courtyard-letterbox",
    x: 450,
    y: 1086,
    width: 84,
  },
  {
    id: "chest",
    picture: "courtyard-daily-chest",
    label: "Daily gift",
    x: 142,
    y: 1212,
    width: 180,
  },
  {
    id: "journal",
    picture: "courtyard-chapter-journal",
    label: "The story so far",
    x: 582,
    y: 1218,
    width: 180,
  },
];

/** Where the chosen guardian from the sanctuary sits, by its feet. */
export const guardianSpot = { x: 374, y: 1006, size: 94 };

/** The cats, whose drawings move with the rest of the courtyard. */
export const cats = [
  {
    id: "mons",
    x: 366,
    y: 1158,
    width: 160,
    height: 124,
    says: [
      "Prrr…",
      "I am not asleep. I am guarding.",
      "Five more chapters.",
      "Prrrrr… mind the cushion.",
    ],
  },
  {
    id: "odin",
    x: 296,
    y: 1012,
    width: 110,
    height: 150,
    says: [
      "Make a wish!",
      "That one is mine.",
      "Do stars taste of fish?",
      "I have counted them. Twice.",
    ],
  },
] as const;

/** Comes home when the unfinished story has an ending, and stays by the door. */
export const shopkeeper = {
  id: "shopkeeper" as const,
  /** Named after a file in public/assets/courtyard/. */
  picture: "courtyard-shopkeeper",
  /** The middle of the feet, and how tall, on the 720 x 1280 screen. */
  x: 480,
  y: 962,
  height: 212,
  /** The doorstep, where the first steps home begin. */
  from: { x: 372, y: 872 },
  says: [
    "You kept it so beautifully. It is as much yours as mine now.",
    "The kettle is on. It usually is.",
    "Every book is a door, you know.",
    "I read slowly. The books last longer that way.",
    "Mons says I was gone for five minutes. How kind.",
  ],
};

/**
 * What moves in the courtyard, placed on its 1024 x 1536 drawing. `from` is the
 * number of restored rooms, as each room leaves something here.
 */
export const courtyardLife: LivingRoom = {
  pictures: [COURTYARD],
  size: { width: 1024, height: 1536 },
  dimmest: 1,
  guests: [
    { id: "courtyard-odin", x: 435, y: 1296, width: 106, from: 0, stargazes: true },
    { id: "courtyard-mons-asleep", x: 519, y: 1459, width: 168, from: 0, asleep: true },
    // From the dragon yard, the academy and the observatory.
    { id: "baby-dragon-blue", x: 356, y: 366, width: 112, from: 3 },
    { id: "familiar-owl", x: 800, y: 634, width: 76, from: 4, blinks: true },
    { id: "creature-cloud", x: 750, y: 200, width: 112, from: 6, blinks: true, floats: true },
  ],
  // The lantern, which comes from the reading corner.
  flames: [{ x: 394, y: 1382, size: 190, from: 1 }],
  glows: [
    {
      x: 240,
      y: 790,
      width: 330,
      height: 380,
      tint: 0xffa840,
      brightest: 0.3,
      duration: 3600,
      from: 0,
    },
    {
      x: 790,
      y: 790,
      width: 330,
      height: 380,
      tint: 0xffa840,
      brightest: 0.3,
      duration: 4300,
      from: 0,
    },
    // The step in front of the door, which shows the way in.
    {
      x: 514,
      y: 1040,
      width: 420,
      height: 300,
      tint: 0xffc060,
      brightest: 0.42,
      duration: 2100,
      from: 0,
    },
  ],
  sparks: [],
  sky: {
    area: { x: 0, y: 0, width: 1024, height: 340 },
    starsFrom: { x: [240, 640], y: [40, 190] },
  },
  // From the archives.
  books: [
    {
      id: "flying-book-red",
      x: 700,
      y: 450,
      width: 84,
      loop: { width: 320, height: 90 },
      from: 7,
    },
  ],
  // From the garden and the conservatory.
  fireflies: [{ x: 512, y: 1130, width: 780, height: 420, count: 9, from: 2 }],
  moonwings: [{ x: 230, y: 640, width: 260, height: 150, count: 3, from: 5 }],
};
