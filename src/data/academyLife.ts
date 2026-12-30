/**
 * What moves in the Moonveil Academy. Places are in pixels on the original
 * 1536 x 1024 room picture. `from` is the number of finished stages it takes
 * to appear.
 */
export const PICTURE = { width: 1536, height: 1024 };

/** The room pictures in order: abandoned, then one for each finished stage. */
export const academyPictures = [
  "academy-abandoned",
  "academy-brooms",
  "academy-library",
  "academy-herbs",
  "academy-potions",
  "academy-wands",
  "academy-circle",
  "academy-crystal",
  "academy-alchemy",
  "academy-familiars",
];

export interface Familiar {
  /** Named after a file in public/assets/familiars/. */
  id: string;
  /** Where its feet are. */
  x: number;
  y: number;
  width: number;
  from: number;
  /** Its other drawing, with closed eyes. The spirit fox always smiles. */
  blinks: boolean;
  /** Hops now and then. The others tilt their heads instead. */
  hops?: boolean;
  flip?: boolean;
}

export const familiars: Familiar[] = [
  { id: "familiar-owl", x: 272, y: 306, width: 98, from: 2, blinks: true },
  {
    id: "familiar-toad",
    x: 930,
    y: 742,
    width: 104,
    from: 3,
    blinks: true,
    hops: true,
  },
  {
    id: "familiar-raven",
    x: 432,
    y: 880,
    width: 128,
    from: 5,
    blinks: true,
    hops: true,
  },
  {
    id: "familiar-spirit-fox",
    x: 905,
    y: 1000,
    width: 128,
    from: 7,
    blinks: false,
    flip: true,
  },
  {
    id: "familiar-ginger-kitten",
    x: 1322,
    y: 894,
    width: 92,
    from: 9,
    blinks: true,
  },
  {
    id: "familiar-black-kitten",
    x: 1194,
    y: 1004,
    width: 92,
    from: 9,
    blinks: true,
  },
];

/** Flames and lamps that flicker. `size` is how wide the light is. */
export const flames = [
  { x: 130, y: 690, size: 150, from: 0 },
  { x: 86, y: 226, size: 170, from: 4 },
  { x: 180, y: 632, size: 210, from: 4 },
  { x: 560, y: 134, size: 210, from: 6 },
  { x: 1397, y: 527, size: 90, from: 8 },
];

export const cauldron = { x: 176, y: 480, halfWidth: 56, from: 4 };
export const books = { x: 474, y: 430, halfWidth: 62, height: 260, from: 2 };
export const runeCircle = { x: 702, y: 806, width: 330, height: 290, from: 6 };
export const crystalBall = { x: 1030, y: 729, radius: 42, from: 7 };

/** The glass where shooting stars pass, behind the frame of the window. */
export const nightSky = { x: 990, y: 50, width: 330, height: 350 };

/** Outlines of the curtains above their ties, and the way they billow. */
export const curtains = [
  {
    billow: 1,
    outline: [
      [985, 0],
      [1018, 0],
      [1004, 100],
      [984, 235],
      [953, 335],
      [916, 432],
      [880, 404],
      [886, 215],
      [905, 140],
      [940, 65],
    ],
  },
  {
    billow: -1,
    outline: [
      [1268, 0],
      [1300, 0],
      [1350, 62],
      [1400, 140],
      [1424, 215],
      [1424, 398],
      [1382, 430],
      [1348, 335],
      [1314, 235],
      [1286, 110],
    ],
  },
];
