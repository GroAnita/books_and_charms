import type { Glow, LivingRoom } from "./livingRooms";

/** Small stars on the room picture that twinkle, in no special order. */
const TWINKLES = [
  [540, 116],
  [980, 60],
  [404, 215],
  [1084, 184],
  [622, 43],
  [504, 171],
  [1018, 220],
  [697, 31],
  [596, 296],
  [1112, 298],
];

/** The stones in the cabinet, and the colour each of them glows in. */
const METEORITES = [
  [398, 560, 0xff9040],
  [448, 603, 0xb070ff],
  [493, 645, 0x60b0ff],
  [447, 557, 0x5a90ff],
  [399, 607, 0x40e0a0],
  [492, 563, 0xc070ff],
  [399, 648, 0x5a90ff],
  [492, 606, 0xffb050],
  [447, 648, 0xff6070],
];

const twinkles = TWINKLES.map(
  ([x, y], index): Glow => ({
    x,
    y,
    width: 26,
    height: 26,
    tint: 0xdfe8ff,
    brightest: 0.95,
    duration: 1500 + (index % 4) * 450,
    delay: index * 370,
    from: 0,
  }),
);

const meteorites = METEORITES.map(
  ([x, y, tint], index): Glow => ({
    x,
    y,
    width: 62,
    height: 54,
    tint,
    brightest: 0.65,
    duration: 2000,
    delay: index * 440,
    from: 5,
  }),
);

/** What moves in the Celestial Observatory. */
export const observatoryLife: LivingRoom = {
  pictures: [
    "observatory-abandoned",
    "observatory-stardust",
    "observatory-maps",
    "observatory-lenses",
    "observatory-lamps",
    "observatory-meteorites",
    "observatory-jewels",
    "observatory-library",
    "observatory-planets",
    "observatory-telescope",
    "observatory-book",
  ],
  dimmest: 0.84,
  guests: [
    {
      id: "odin-stargazing",
      x: 622,
      y: 992,
      width: 128,
      from: 0,
      until: 10,
      blinks: true,
      stargazes: true,
    },
    {
      id: "odin-star",
      x: 622,
      y: 992,
      width: 128,
      from: 10,
      blinks: true,
      stargazes: true,
    },
    {
      id: "creature-mouse",
      x: 900,
      y: 996,
      width: 88,
      from: 3,
      blinks: true,
      hops: true,
    },
    {
      id: "creature-bat",
      x: 1040,
      y: 356,
      width: 92,
      from: 4,
      blinks: true,
      floats: true,
    },
    {
      id: "creature-cloud",
      x: 1006,
      y: 560,
      width: 118,
      from: 8,
      blinks: true,
      floats: true,
    },
  ],
  flames: [
    { x: 1101, y: 548, size: 150, from: 4 },
    { x: 1146, y: 574, size: 100, from: 4 },
    { x: 1237, y: 548, size: 150, from: 4 },
  ],
  glows: [
    ...twinkles,
    ...meteorites,
    // Starlight on the floor.
    {
      x: 770,
      y: 800,
      width: 460,
      height: 130,
      tint: 0x7f9cff,
      brightest: 0.2,
      duration: 6000,
      from: 0,
    },
    // The sun in the planet machine.
    {
      x: 1031,
      y: 699,
      width: 170,
      height: 170,
      tint: 0xffb84a,
      brightest: 0.4,
      duration: 3200,
      from: 8,
    },
    // The lens of the great telescope.
    {
      x: 878,
      y: 396,
      width: 90,
      height: 100,
      tint: 0xbfe0ff,
      brightest: 0.6,
      duration: 2600,
      from: 9,
    },
    // The locked book.
    {
      x: 776,
      y: 762,
      width: 180,
      height: 150,
      tint: 0xffc860,
      brightest: 0.22,
      duration: 2200,
      from: 10,
    },
  ],
  sparks: [
    // Stardust that lands in the funnel.
    {
      x: 1408,
      y: 495,
      halfWidth: 48,
      height: 60,
      tint: [0xffd873, 0xffedb8],
      from: 1,
    },
    // The locked book.
    {
      x: 776,
      y: 745,
      halfWidth: 50,
      height: 70,
      tint: [0xffe08a],
      from: 10,
    },
  ],
  sky: {
    area: { x: 440, y: 0, width: 660, height: 330 },
    starsFrom: { x: [500, 840], y: [40, 190] },
  },
  // Stardust that trickles into the jars.
  waterfalls: [1376, 1430, 1480].map((x) => ({
    x,
    y: 672,
    halfWidth: 3,
    height: 36,
    tint: 0xffc850,
    from: 1,
  })),
  orbit: {
    x: 1031,
    y: 712,
    halfWidth: 116,
    halfHeight: 34,
    middle: { x: 1031, y: 699, radius: 44 },
    planets: [
      { id: "circling-moon", width: 24 },
      { id: "circling-ringed-planet", width: 46 },
      { id: "circling-green-planet", width: 30 },
      { id: "circling-orange-planet", width: 28 },
    ],
    duration: 26000,
    from: 8,
  },
  // An open book. Its lower right corner is missing.
  constellation: {
    stars: [
      [628, 112],
      [770, 286],
      [912, 116],
      [694, 92],
      [640, 262],
      [846, 94],
      [770, 126],
      [702, 250],
      [838, 252],
    ],
    lines: [
      [0, 3],
      [3, 6],
      [6, 5],
      [5, 2],
      [0, 4],
      [4, 7],
      [7, 1],
      [1, 8],
      [6, 1],
    ],
    lastStar: [777, 744],
  },
};
