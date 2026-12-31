import type { Glow, LivingRoom } from "./livingRooms";

/** The stars in the ceiling, which twinkle one by one. */
const ceiling = [
  [768, 72],
  [712, 104],
  [828, 100],
  [646, 132],
  [896, 134],
  [768, 128],
  [680, 88],
  [862, 84],
].map(
  ([x, y], index): Glow => ({
    x,
    y,
    width: 54,
    height: 54,
    tint: 0xdfe4ff,
    brightest: 0.75,
    duration: 1900,
    delay: index * 730,
    from: 6,
  }),
);

/** The middle of each round place on the wheel, clockwise from the top. */
const WHEEL = { left: 576, top: 264, width: 384, height: 453 };
const slots = [
  [0.501, 0.18],
  [0.677, 0.2295],
  [0.78, 0.335],
  [0.8145, 0.471],
  [0.763, 0.603],
  [0.652, 0.697],
  [0.499, 0.731],
  [0.346, 0.697],
  [0.235, 0.603],
  [0.1835, 0.471],
  [0.221, 0.335],
  [0.328, 0.2295],
].map(([x, y]): [number, number] => [
  WHEEL.left + x * WHEEL.width,
  WHEEL.top + y * WHEEL.height,
]);

/** What moves in the Zodiac Sanctuary. */
export const zodiacLife: LivingRoom = {
  pictures: [
    "zodiac-overgrown",
    "zodiac-mosaic",
    "zodiac-lanterns",
    "zodiac-wheel",
    "zodiac-library",
    "zodiac-shrine",
    "zodiac-ceiling",
  ],
  tidied: "zodiac-cleared",
  dimmest: 0.8,
  guests: [],
  wheel: { slots, size: 56, from: 3 },
  mosaic: { x: 724, y: 835, halfWidth: 277, halfHeight: 92 },
  cushion: { x: 1340, y: 868, width: 224, from: 5 },
  flames: [
    { x: 1009, y: 603, size: 120, from: 2 },
    { x: 1141, y: 603, size: 120, from: 2 },
    { x: 1090, y: 646, size: 120, from: 2 },
  ],
  glows: [
    ...ceiling,
    { x: 722, y: 850, width: 560, height: 210, tint: 0xffd890, brightest: 0.16, duration: 4600, from: 1 },
  ],
  sparks: [
    { x: 470, y: 520, halfWidth: 340, height: 420, tint: [0xffe9a8, 0xd9c2ff], from: 0 },
    { x: 1060, y: 520, halfWidth: 340, height: 420, tint: [0xffe9a8, 0xd9c2ff], from: 0 },
    { x: 1306, y: 850, halfWidth: 130, height: 150, tint: [0xffe9a8], from: 5 },
  ],
  sky: {
    area: { x: 1270, y: 225, width: 180, height: 200 },
    starsFrom: { x: [1240, 1300], y: [245, 320] },
  },
};
