import { academyLife } from "./academyLife";
import { archivesLife } from "./archivesLife";
import { conservatoryLife } from "./conservatoryLife";
import { observatoryLife } from "./observatoryLife";
import { storyLife } from "./storyLife";
import { zodiacLife } from "./zodiacLife";

/** The size of the room pictures that the places are measured on. */
export const PICTURE = { width: 1536, height: 1024 };

/** `from` is the number of finished stages it takes to appear. */
interface Placed {
  x: number;
  y: number;
  from: number;
}

export interface Guest extends Placed {
  /** Named after a file in public/assets/familiars/. x and y are its feet. */
  id: string;
  width: number;
  /** The number of finished stages that makes it leave again. */
  until?: number;
  /** Has another drawing with closed eyes, with -blink after its name. */
  blinks?: boolean;
  /** Hops now and then. The others tilt their heads instead. */
  hops?: boolean;
  /** Sleeps, so it only breathes. */
  asleep?: boolean;
  /** Hangs in the air and drifts up and down. */
  floats?: boolean;
  /** Tilts its head after shooting stars, and only then. */
  stargazes?: boolean;
  /** Rocks gently on its foot, like folded paper. */
  rocks?: boolean;
  /** Sits still in a chair, and only breathes and blinks. */
  sits?: boolean;
  flip?: boolean;
}

/** A light that slowly comes and goes. */
export interface Glow extends Placed {
  width: number;
  height: number;
  tint: number;
  brightest: number;
  /** How long it takes to light up, in ms. */
  duration: number;
  delay?: number;
}

/** Tiny lights that float up. */
export interface Sparks extends Placed {
  halfWidth: number;
  height: number;
  tint: number[];
}

/** Something that flies around in an area with x and y in its middle. */
export interface Flyers extends Placed {
  width: number;
  height: number;
  count: number;
}

/** A book that glides in loops, with x and y in the middle of them. */
export interface FlyingBook extends Placed {
  /** Named after a file in public/assets/familiars/. */
  id: string;
  width: number;
  loop: { width: number; height: number };
  /** Flies here and rests, after this many finished stages. */
  lands?: Placed;
}

/** Small planets that circle around something, and pass behind it. */
export interface Orbit extends Placed {
  /** Named after files in public/assets/familiars/. */
  planets: { id: string; width: number }[];
  halfWidth: number;
  halfHeight: number;
  /** The round thing in the middle, on the room picture. */
  middle: { x: number; y: number; radius: number };
  /** How long one round takes, in ms. */
  duration: number;
}

/**
 * A constellation that grows with the room. One star lights after each stage.
 * When the room is finished, lines join them.
 */
export interface Constellation {
  stars: [number, number][];
  /** Pairs of stars, by their places in the list. */
  lines: [number, number][];
  /** Shines somewhere else in the room when it is finished. */
  lastStar: [number, number];
}

/** Something of paper on a thread, with x and y in its middle. */
export interface Hanging extends Placed {
  /** Named after a file in public/assets/familiars/. */
  id: string;
  width: number;
  /** Moves a little from side to side. The others turn around instead. */
  drifts?: boolean;
}

/** Faint handwriting that appears in one place at a time, and fades again. */
export interface Writing {
  /** A white drawing in public/assets/familiars/, coloured by the game. */
  id: string;
  width: number;
  places: [number, number][];
  /** Written in gold from this many finished stages, when the sky is dark. */
  eveningFrom: number;
}

export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** What moves in one room. RoomLife.ts draws it on top of the picture. */
export interface LivingRoom {
  /** Its pictures in order: abandoned, then one for each finished stage. */
  pictures: string[];
  /** Another picture of the start, for when the worst is cleared away. */
  tidied?: string;
  /** The size of its pictures, when it is not PICTURE. */
  size?: { width: number; height: number };
  /** How bright the first picture is, from 0 to 1. Guests are as dark. */
  dimmest: number;
  /** A bright world of paper, where nothing is dark at first. */
  isPaper?: boolean;
  /** Where the colour of each stage runs out from, when it does. */
  spreadsFrom?: [number, number][];
  guests: Guest[];
  /** Flames and lamps that flicker. `size` is how wide the light is. */
  flames: (Placed & { size: number })[];
  glows: Glow[];
  sparks: Sparks[];
  /** The glass where shooting stars pass, behind the frame of the window. */
  sky?: { area: Area; starsFrom: { x: [number, number]; y: [number, number] } };
  steam?: Placed & { halfWidth: number };
  /** A ball with light swirling inside. */
  crystalBall?: Placed & { radius: number };
  /** Outlines of the curtains above their ties, and the way they billow. */
  curtains?: { billow: number; outline: number[][] }[];
  /**
   * Plants that sway, with a drawing like the guests. `roots` is how far down
   * the drawing they stand still, as a share of its height.
   */
  plants?: (Placed & { id: string; width: number; roots: number })[];
  /** Falling water, or something else that trickles in another colour. */
  waterfalls?: (Placed & {
    halfWidth: number;
    height: number;
    tint?: number;
  })[];
  /** Rings in water. */
  ripples?: (Placed & { width: number })[];
  fireflies?: Flyers[];
  moonwings?: Flyers[];
  books?: FlyingBook[];
  /** Someone who snores in the room picture. */
  snores?: Placed[];
  /** A curl that a quill writes in the air now and then. */
  curl?: Placed & { width: number };
  /**
   * The closed drawing of something that is open in the room picture. It fades
   * away, so it looks as if it opens. x and y are the middle of its foot.
   */
  opening?: Placed & { id: string; width: number };
  hanging?: Hanging[];
  writing?: Writing;
  orbit?: Orbit;
  constellation?: Constellation;
  /** Where the medallions of the awake guardians go, in the order of the signs. */
  wheel?: { slots: [number, number][]; size: number; from: number };
  /** The signs on the floor, in a ring that is flat like the floor. */
  mosaic?: { x: number; y: number; halfWidth: number; halfHeight: number };
  /** Where the guardian that the player has chosen lies. */
  cushion?: Placed & { width: number };
}

export const livingRooms: LivingRoom[] = [
  academyLife,
  conservatoryLife,
  observatoryLife,
  archivesLife,
  storyLife,
  zodiacLife,
];

/** The number of finished stages in a room picture, or -1 when it is not its own. */
export function stageIn({ pictures, tidied }: LivingRoom, picture: string) {
  return picture === tidied ? 0 : pictures.indexOf(picture);
}
