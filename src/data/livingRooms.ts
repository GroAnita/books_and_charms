import { academyLife } from "./academyLife";
import { conservatoryLife } from "./conservatoryLife";

/** The size of the room pictures that the places below are measured on. */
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

interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** What moves in one room. RoomLife.ts draws it on top of the picture. */
export interface LivingRoom {
  /** Its pictures in order: abandoned, then one for each finished stage. */
  pictures: string[];
  /** How bright the first picture is, from 0 to 1. Guests are as dark. */
  dimmest: number;
  guests: Guest[];
  /** Flames and lamps that flicker. `size` is how wide the light is. */
  flames: (Placed & { size: number })[];
  glows: Glow[];
  sparks: Sparks[];
  /** The glass where shooting stars pass, behind the frame of the window. */
  sky: { area: Area; starsFrom: { x: [number, number]; y: [number, number] } };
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
  waterfalls?: (Placed & { halfWidth: number; height: number })[];
  /** Rings in water. */
  ripples?: (Placed & { width: number })[];
  fireflies?: Flyers[];
  moonwings?: Flyers[];
}

export const livingRooms: LivingRoom[] = [academyLife, conservatoryLife];
