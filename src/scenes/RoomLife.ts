import * as Phaser from "phaser";
import {
  PICTURE,
  livingRooms,
  stageIn,
  type Flyers,
  type FlyingBook,
  type Glow,
  type Guest,
  type Hanging,
  type LivingRoom,
  type Sparks,
  type Area,
} from "../data/livingRooms";
import { courtyardLife } from "../data/courtyard";
import { guardianOf, medallionOf, signs, type SignId } from "../data/zodiac";
import type { Zodiac } from "../systems/zodiacSystem";
import { MOONWING } from "../systems/pictureSystem";
import { FONT } from "./buttons";

const LIGHT = "soft-light";
const STAR = "shooting-star";
const SWIRL = "crystal-swirl";
const SWIRL_SIZE = 128;
const DROP = "falling-water";
const RING = "water-ring";
const BRIGHT_STAR = "bright-star";
const STARLIGHT = 0xffe3a0;
const STRIPS = 26;
/** How far a curtain billows, in pixels on the room picture. */
const CURTAIN_SWAY = 9;
const PLANT_SWAY = 7;
/** The threads that paper clouds and stars hang from. */
const THREAD = 0xb99a6a;
/** How long the locked book stays closed, and how long it takes to open, in ms. */
const OPENING = { wait: 1600, time: 2600 };
const ADD = Phaser.BlendModes.ADD;

/**
 * Slow, quiet movement on top of a room picture, such as steam, candlelight,
 * shooting stars, planets and animals. Players who ask their device for less motion see
 * the animals and plants standing still.
 */
export class RoomLife {
  /** Has the same middle as the drawing, so the two can be turned together. */
  readonly view: Phaser.GameObjects.Container;
  private scene: Phaser.Scene;
  private room: LivingRoom;
  private stage: number;
  private size: { width: number; height: number };
  private tweens: Phaser.Tweens.Tween[] = [];
  private timers = new Set<Phaser.Time.TimerEvent>();
  private ownTextures: string[] = [];
  private stargazers: (() => void)[] = [];
  /** Sends a shooting star across the sky, if there is one that moves. */
  shootStar = () => {};

  /**
   * Returns null for a drawing that has nothing to bring to life. A room with
   * the same drawing all the time is told how far the player has come.
   */
  static create(
    scene: Phaser.Scene,
    drawing: Phaser.GameObjects.Image,
    stage?: number,
    zodiac?: Zodiac,
  ) {
    const { key } = drawing.texture;
    const room = [courtyardLife, ...livingRooms].find(
      (room) => stageIn(room, key) >= 0,
    );
    if (!room) return null;
    return new RoomLife(scene, drawing, room, stage ?? stageIn(room, key), zodiac);
  }

  private constructor(
    scene: Phaser.Scene,
    drawing: Phaser.GameObjects.Image,
    room: LivingRoom,
    stage: number,
    zodiac?: Zodiac,
  ) {
    const { key } = drawing.texture;
    this.scene = scene;
    this.room = room;
    this.stage = stage;
    this.size = room.size ?? PICTURE;
    this.view = scene.add
      .container(drawing.x, drawing.y)
      .setScale(drawing.displayWidth / this.size.width);
    const isStill = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    this.createTextures();
    if (!isStill) this.addShootingStars(key);
    this.addConstellation(isStill);
    this.addOrbit(key, isStill);
    if (!isStill) {
      this.addCurtains(key);
      this.addFlames();
      this.here(room.glows).forEach((glow) => this.addGlow(glow));
      this.here(room.sparks).forEach((sparks) => this.addSparks(sparks));
      this.addSteam();
      this.addCrystalSwirl();
      this.addWater();
    }
    for (const thing of this.here(room.hanging)) this.addHanging(thing, isStill);
    this.addPlants(isStill);
    if (!isStill) {
      this.addWriting();
      this.addOpening();
      this.addCurl();
      for (const { x, y } of this.here(room.snores)) {
        this.addSnores(...this.place(x, y));
      }
    }
    if (zodiac) this.addZodiac(zodiac, isStill);
    for (const guest of this.here(room.guests)) this.addGuest(guest, isStill);
    for (const book of this.here(room.books)) this.addBook(book, isStill);
    if (!isStill) {
      this.here(room.moonwings).forEach((area) => this.addMoonwings(area));
      this.here(room.fireflies).forEach((area) => this.addFireflies(area));
    }
  }

  /** The things in a list that are in the room at this stage. */
  private here<T extends { from: number; until?: number }>(list: T[] = []) {
    return list.filter(
      ({ from, until = Infinity }) => this.stage >= from && this.stage < until,
    );
  }

  destroy() {
    for (const timer of this.timers) timer.remove();
    this.timers.clear();
    this.scene.tweens.killTweensOf(this.view);
    for (const tween of this.tweens) tween.remove();
    this.view.destroy();
    for (const key of this.ownTextures) this.scene.textures.remove(key);
  }

  /** The medallions, the glow of the chosen sign and the guardian on its cushion. */
  private addZodiac(zodiac: Zodiac, isStill: boolean) {
    const { sign, awake, companion, wishes } = zodiac;
    const { wheel, cushion } = this.room;
    if (!isStill && wishes > 0) this.addStarlight();
    if (!isStill && wishes > 1) this.addDancingFloor();
    if (wheel && this.stage >= wheel.from) {
      const { slots } = wheel;
      const middle = [0, 1].map(
        (axis) => slots.reduce((sum, slot) => sum + slot[axis], 0) / slots.length,
      );
      const ring = this.scene.add.container(...this.place(middle[0], middle[1]));
      this.view.add(ring);
      signs.forEach(({ id }, index) => {
        const [x, y] = slots[index];
        const spot = { x: x - middle[0], y: y - middle[1] };
        const key = medallionOf(id);
        if (awake.includes(id) && this.scene.textures.exists(key)) {
          const medallion = this.scene.add.image(spot.x, spot.y, key);
          ring.add(medallion.setScale(wheel.size / medallion.width));
        }
        if (id !== sign) return;
        const size = wheel.size * 2.3;
        const glow = { x, y, width: size, height: size, from: wheel.from };
        const tint = 0xffc860;
        const light = isStill
          ? this.addLight(x, y, size, size).setTint(tint).setAlpha(0.5)
          : this.addGlow({ ...glow, tint, brightest: 0.85, duration: 2600 });
        ring.add(light.setPosition(spot.x, spot.y));
      });
      if (!isStill && wishes > 2) this.turnRing(ring);
    }
    if (!cushion || !companion || this.stage < cushion.from) return;
    const id = guardianOf(companion);
    if (!this.scene.textures.exists(id)) return;
    const { width, height } = this.scene.textures.get(id).getSourceImage();
    // Tall ones are as high as the wide ones are wide.
    const share = Math.min(1, width / height);
    this.addGuest({ ...cushion, id, width: cushion.width * share }, isStill);
  }

  /** The medallions wander once around the wheel, and again after a long rest. */
  private turnRing(ring: Phaser.GameObjects.Container) {
    const turn = () => {
      const round = { angle: 0 };
      this.tween({
        targets: round,
        angle: 360,
        duration: 26000,
        ease: "Sine.easeInOut",
        onUpdate: () => {
          ring.setAngle(round.angle);
          // They stay upright on their way.
          for (const child of ring.list) {
            (child as Phaser.GameObjects.Image).setAngle(-round.angle);
          }
        },
      });
    };
    this.later(1500, () => {
      turn();
      this.nowAndThen(60000, 90000, turn);
    });
  }

  /** Small stars rise from the lanterns. */
  private addStarlight() {
    for (const { x, y } of this.here(this.room.flames)) {
      const [left, top] = this.place(x, y);
      const stars = this.scene.add.particles(left, top, BRIGHT_STAR, {
        x: { min: -22, max: 22 },
        speedX: { min: -5, max: 5 },
        speedY: { min: -26, max: -12 },
        scale: { min: 0.12, max: 0.3 },
        rotate: { min: 0, max: 90 },
        alpha: { values: [0, 1, 0] },
        blendMode: ADD,
        lifespan: 3400,
        frequency: 700,
        advance: 3400,
      });
      this.view.add(stars);
    }
  }

  /** The signs on the floor light up one after the other. */
  private addDancingFloor() {
    this.around(1).forEach(([x, y], index, all) => {
      const light = this.addLight(x, y, 130, 74).setTint(0xffd070).setAlpha(0);
      this.tween({
        targets: light,
        alpha: 0.9,
        duration: 1100,
        delay: index * 1000,
        yoyo: true,
        repeat: -1,
        repeatDelay: all.length * 1000 - 2200,
        ease: "Sine.easeInOut",
      });
    });
  }

  /** Twelve places in a ring on the floor, with the first sign at the back. */
  private around(share: number): [number, number][] {
    const { mosaic } = this.room;
    if (!mosaic) return [];
    return signs.map((_, index) => {
      const angle = (index / signs.length) * Math.PI * 2;
      return [
        mosaic.x + Math.sin(angle) * mosaic.halfWidth * share,
        mosaic.y - Math.cos(angle) * mosaic.halfHeight * share,
      ];
    });
  }

  /** The guardians come out on the floor for a little while, but for the one on the cushion. */
  gather(companion: SignId | null) {
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const places = this.around(1.05).flatMap(([x, y], index) => {
      const { id } = signs[index];
      return id === companion ? [] : [{ x, y: y + 44, id: guardianOf(id) }];
    });
    // Those at the back first, so nobody stands on top of someone in front.
    places.sort((a, b) => a.y - b.y);
    places.forEach(({ id, x, y }, index) => {
      if (!this.scene.textures.exists(id)) return;
      const [left, top] = this.place(x, y);
      const body = this.scene.add.image(left, top, id).setOrigin(0.5, 1);
      const scale = 128 / Math.max(body.width, body.height);
      this.view.add(body.setScale(scale));
      if (isStill) return;
      body.setAlpha(0);
      const delay = 1200 + index * 450;
      this.tween({ targets: body, alpha: 1, duration: 900, delay });
      this.tween({
        targets: body,
        y: top - 14,
        duration: 260,
        delay: delay + 2600,
        yoyo: true,
        repeat: 5,
        repeatDelay: 1500,
        ease: "Quad.easeOut",
      });
      this.tween({
        targets: body,
        alpha: 0,
        duration: 1600,
        delay: 21000 + index * 200,
        onComplete: () => body.destroy(),
      });
    });
  }

  private addGuest(guest: Guest, isStill: boolean) {
    const { id, width, blinks, hops, asleep, floats, stargazes } = guest;
    const { flip = false, rocks, sits } = guest;
    if (!this.scene.textures.exists(id)) return;
    const [x, y] = this.place(guest.x, guest.y);
    const body = this.scene.add.image(x, y, id).setOrigin(0.5, 1);
    const scale = width / body.width;
    body.setScale(scale).setFlipX(flip).setTint(this.roomLight());
    this.view.add(body);
    if (isStill) return;
    if (rocks) {
      this.tween({
        targets: body,
        angle: { from: -1.1, to: 1.1 },
        duration: 3200,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
      return;
    }
    this.tween({
      targets: body,
      ...(floats ? { y: y - 12 } : { scaleY: scale * (sits ? 1.012 : 1.03) }),
      duration: asleep || floats ? 2800 : Phaser.Math.Between(1900, 2600),
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
    if (asleep) {
      this.addSnores(x + width * 0.32, y - body.displayHeight * 0.8);
      return;
    }
    const shut = `${id}-blink`;
    if (blinks && this.scene.textures.exists(shut)) {
      this.nowAndThen(2500, 7000, () => {
        body.setTexture(shut);
        this.later(150, () => body.setTexture(id));
      });
    }
    if (stargazes) {
      this.stargazers.push(() =>
        this.tween({
          targets: body,
          angle: 4,
          duration: 900,
          delay: 300,
          hold: 1100,
          yoyo: true,
          ease: "Sine.easeInOut",
        }),
      );
      return;
    }
    if (sits) return;
    this.nowAndThen(7000, 16000, () => {
      if (hops) {
        this.tween({
          targets: body,
          y: y - 12,
          duration: 170,
          yoyo: true,
          ease: "Quad.easeOut",
        });
        return;
      }
      this.tween({
        targets: body,
        angle: Phaser.Math.RND.sign() * 3,
        duration: 700,
        hold: 900,
        yoyo: true,
        ease: "Sine.easeInOut",
      });
    });
  }

  /** Sends a small z up from someone who sleeps. */
  private addSnores(x: number, y: number) {
    this.nowAndThen(2200, 3200, () => {
      const snore = this.scene.add
        .text(x, y, "z", {
          fontFamily: FONT,
          fontSize: 34,
          fontStyle: "italic",
          color: "#fff3d6",
        })
        .setOrigin(0.5)
        .setAlpha(0)
        .setScale(0.6);
      this.view.add(snore);
      this.tween({
        targets: snore,
        x: x + 26,
        y: y - 62,
        scale: 1.1,
        duration: 2600,
        onComplete: () => snore.destroy(),
      });
      this.tween({ targets: snore, alpha: 0.9, duration: 1200, yoyo: true });
    });
  }

  /** The room is darker and bluer in the first stages, so its guests are too. */
  private roomLight() {
    if (this.room.isPaper) return 0xffffff;
    const last = this.room.pictures.length - 1;
    const progress = last > 0 ? this.stage / last : 1;
    const blue = 0.36 * (1 - progress);
    const channel = (value: number) => {
      const { dimmest } = this.room;
      const light = dimmest + (1.03 - dimmest) * progress;
      const share = light * (1 - blue + (blue * value) / 255);
      return Math.round(255 * Math.min(1, share));
    };
    return Phaser.Display.Color.GetColor(
      channel(120),
      channel(130),
      channel(175),
    );
  }

  private addFlames() {
    for (const flame of this.here(this.room.flames)) {
      const light = this.addLight(flame.x, flame.y, flame.size, flame.size);
      light.setTint(0xffb050).setAlpha(0.3);
      const { scale } = light;
      const flicker = () =>
        this.tween({
          targets: light,
          alpha: Phaser.Math.FloatBetween(0.2, 0.46),
          scale: scale * Phaser.Math.FloatBetween(0.92, 1.08),
          duration: Phaser.Math.Between(350, 1000),
          ease: "Sine.easeInOut",
          onComplete: flicker,
        });
      flicker();
    }
  }

  private addSteam() {
    const { steam: cauldron } = this.room;
    if (!cauldron || this.stage < cauldron.from) return;
    const [x, y] = this.place(cauldron.x, cauldron.y);
    const steam = this.scene.add.particles(x, y, LIGHT, {
      x: { min: -cauldron.halfWidth, max: cauldron.halfWidth },
      speedX: { min: -5, max: 5 },
      speedY: { min: -36, max: -20 },
      scale: { start: 0.16, end: 0.55 },
      alpha: { values: [0, 0.45, 0.25, 0] },
      tint: 0xb887ff,
      lifespan: 4200,
      frequency: 380,
      advance: 4200,
    });
    this.view.add(steam);
  }

  private addSparks({ halfWidth, height, tint, ...middle }: Sparks) {
    const [x, y] = this.place(middle.x, middle.y);
    const sparks = this.scene.add.particles(x, y, LIGHT, {
      x: { min: -halfWidth, max: halfWidth },
      y: { min: -height / 2, max: height / 2 },
      speedX: { min: -6, max: 6 },
      speedY: { min: -16, max: -6 },
      scale: { min: 0.08, max: 0.17 },
      alpha: { values: [0, 1, 0] },
      tint,
      blendMode: ADD,
      lifespan: 3600,
      frequency: 420,
      advance: 3600,
    });
    this.view.add(sparks);
  }

  private addGlow(glow: Glow) {
    const { x, y, width, height, tint, brightest, duration, delay } = glow;
    const light = this.addLight(x, y, width, height);
    light.setTint(tint).setAlpha(brightest / 5);
    this.tween({
      targets: light,
      alpha: brightest,
      duration,
      delay,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
    return light;
  }

  private addWater() {
    for (const fall of this.here(this.room.waterfalls)) {
      const [x, y] = this.place(fall.x, fall.y);
      const speed = 62;
      const lifespan = (fall.height / speed) * 1000;
      const water = this.scene.add.particles(x, y, DROP, {
        x: { min: -fall.halfWidth, max: fall.halfWidth },
        speedY: speed,
        alpha: { values: [0, 0.75, 0.75, 0] },
        scaleY: { min: 0.6, max: 1.2 },
        blendMode: ADD,
        tint: fall.tint ?? 0xffffff,
        lifespan,
        frequency: 1100 / fall.halfWidth,
        advance: lifespan,
      });
      this.view.add(water);
    }
    for (const ripple of this.here(this.room.ripples)) {
      const [x, y] = this.place(ripple.x, ripple.y);
      for (const delay of [0, 1300, 2600]) {
        const ring = this.scene.add.image(x, y, RING).setBlendMode(ADD);
        const scale = ripple.width / ring.width;
        ring.setScale(scale * 0.2, scale * 0.08).setAlpha(0.6);
        this.view.add(ring);
        this.tween({
          targets: ring,
          scaleX: scale,
          scaleY: scale * 0.36,
          alpha: 0,
          duration: 3900,
          delay,
          repeat: -1,
        });
      }
    }
  }

  private addFireflies({ count, ...area }: Flyers) {
    for (let i = 0; i < count; i++) {
      const fly = this.addLight(area.x, area.y, 20, 20).setTint(0xffd873);
      const twinkles = Phaser.Math.Between(3, 6);
      this.wander(fly, area, Phaser.Math.Between(18000, 28000), (phase) => {
        fly.setAlpha(0.15 + 0.85 * Math.sin(phase * twinkles) ** 2);
      });
    }
  }

  private addMoonwings({ count, ...area }: Flyers) {
    if (!this.scene.textures.exists(MOONWING)) return;
    for (let i = 0; i < count; i++) {
      const wings = this.scene.add.image(0, 0, MOONWING);
      const scale = 58 / wings.width;
      this.view.add(wings);
      this.wander(wings, area, Phaser.Math.Between(16000, 22000), (phase) => {
        // Folds and opens its wings 60 times on its way around.
        const open = 0.3 + 0.7 * Math.abs(Math.cos(phase * 30));
        wings.setScale(scale * open, scale);
        wings.setAngle(18 * Math.sin(phase * 2));
      });
    }
  }

  /** A book that beats its pages like wings, or rests where it has landed. */
  private addBook(book: FlyingBook, isStill: boolean) {
    const { id, x, y, width, loop, lands } = book;
    if (!this.scene.textures.exists(id)) return;
    const wings = this.scene.add.image(0, 0, id).setOrigin(0.5, 1);
    const scale = width / wings.width;
    wings.setScale(scale).setTint(this.roomLight());
    this.view.add(wings);
    const restsAt = lands && this.stage >= lands.from ? lands : null;
    if (isStill) {
      const { x: left, y: top } = restsAt ?? book;
      wings.setPosition(...this.place(left, top));
      return;
    }
    if (!restsAt) {
      const area = { x, y, ...loop, from: book.from };
      const duration = Phaser.Math.Between(30000, 42000);
      this.wander(wings, area, duration, (phase) => {
        wings.setScale(scale, scale * (0.84 + 0.16 * Math.cos(phase * 24)));
        wings.setAngle(9 * Math.sin(phase * 2));
      });
      return;
    }
    const [startX, startY] = this.place(x, y);
    const [endX, endY] = this.place(restsAt.x, restsAt.y);
    wings.setPosition(startX, startY);
    const flight = { share: 0 };
    this.tween({
      targets: flight,
      share: 1,
      duration: Phaser.Math.Between(4500, 7500),
      delay: Phaser.Math.Between(300, 1500),
      ease: "Sine.easeInOut",
      onUpdate: () => {
        const { share } = flight;
        const beat = 0.16 * (1 - share) * (1 - Math.cos(share * 30));
        wings.setPosition(
          Phaser.Math.Linear(startX, endX, share),
          Phaser.Math.Linear(startY, endY, share) -
            40 * Math.sin(share * Math.PI),
        );
        wings.setScale(scale, scale * (1 - beat));
      },
      onComplete: () =>
        this.tween({
          targets: wings,
          scaleY: scale * 0.93,
          duration: Phaser.Math.Between(2400, 3400),
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        }),
    });
  }

  /** Paper on a thread, which drifts like a cloud or turns like a star. */
  private addHanging(thing: Hanging, isStill: boolean) {
    const { id, width, drifts } = thing;
    if (!this.scene.textures.exists(id)) return;
    const [x, y] = this.place(thing.x, thing.y);
    const [, top] = this.place(thing.x, 0);
    const paper = this.scene.add.image(0, y - top, id);
    const scale = width / paper.width;
    paper.setScale(scale);
    const thread = this.scene.add.graphics().lineStyle(2, THREAD, 0.55);
    thread.lineBetween(0, 0, 0, y - top - paper.displayHeight * 0.4);
    // Hangs from the top of the picture, so it swings from there.
    const hung = this.scene.add.container(x, top, [thread, paper]);
    this.view.add(hung);
    if (isStill) return;
    const sway = {
      targets: hung,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    };
    if (drifts) {
      const duration = Phaser.Math.Between(9000, 13000);
      this.tween({ ...sway, x: { from: x - 16, to: x + 16 }, duration });
      return;
    }
    const duration = Phaser.Math.Between(3400, 4800);
    this.tween({ ...sway, angle: { from: -2, to: 2 }, duration });
    this.tween({
      targets: paper,
      scaleX: { from: scale, to: scale * 0.6 },
      duration: duration * 1.3,
      delay: Phaser.Math.Between(0, 3000),
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  /** Writes a few faint words on the empty paper, and lets them fade. */
  private addWriting() {
    const { writing } = this.room;
    if (!writing || !this.scene.textures.exists(writing.id)) return;
    const { id, places, width, eveningFrom } = writing;
    const colour = this.stage >= eveningFrom ? 0xffe2a0 : 0x8a5a3a;
    let turn = Phaser.Math.Between(0, places.length - 1);
    this.nowAndThen(5200, 8200, () => {
      const [x, y] = this.place(...places[turn++ % places.length]);
      const words = this.scene.add.image(x, y, id).setTint(colour).setAlpha(0.6);
      words.setScale(width / words.width).setAngle(-3).setCrop(0, 0, 0, 0);
      this.view.addAt(words, 0);
      const pen = { share: 0 };
      this.tween({
        targets: pen,
        share: 1,
        duration: 2800,
        ease: "Sine.easeInOut",
        onUpdate: () => {
          words.setCrop(0, 0, words.width * pen.share, words.height);
        },
      });
      this.tween({
        targets: words,
        alpha: 0,
        delay: 3900,
        duration: 2200,
        onComplete: () => words.destroy(),
      });
    });
  }

  /** Fades a closed drawing away, with the open one in the picture below. */
  private addOpening() {
    const { opening } = this.room;
    if (!opening || this.stage < opening.from) return;
    const { id, x, y, width } = opening;
    if (!this.scene.textures.exists(id)) return;
    const closed = this.scene.add
      .image(...this.place(x, y), id)
      .setOrigin(0.5, 1);
    closed.setScale(width / closed.width);
    this.view.add(closed);
    this.tween({
      targets: closed,
      alpha: 0,
      delay: OPENING.wait,
      duration: OPENING.time,
      ease: "Sine.easeInOut",
      onComplete: () => closed.destroy(),
    });
  }

  /** A glowing curl that is written slowly, and fades. */
  private addCurl() {
    const { curl } = this.room;
    if (!curl || this.stage < curl.from) return;
    const [x, y] = this.place(curl.x, curl.y);
    const at = (share: number) => {
      const turn = share * Math.PI * 4;
      return [
        x + (share - 0.5) * curl.width - Math.sin(turn) * curl.width * 0.24,
        y + Math.cos(turn) * curl.width * 0.16,
      ] as const;
    };
    this.nowAndThen(6000, 11000, () => {
      const line = this.scene.add.graphics().setBlendMode(ADD);
      this.view.add(line);
      const pen = { share: 0 };
      this.tween({
        targets: pen,
        share: 1,
        duration: 2600,
        ease: "Sine.easeInOut",
        onUpdate: () => {
          line.clear().lineStyle(4, 0xffc85a, 0.95).beginPath();
          line.moveTo(...at(0));
          for (let step = 0.02; step < pen.share; step += 0.02) {
            line.lineTo(...at(step));
          }
          line.lineTo(...at(pen.share)).strokePath();
        },
      });
      this.tween({
        targets: line,
        alpha: 0,
        delay: 3000,
        duration: 1600,
        onComplete: () => line.destroy(),
      });
    });
  }

  /** Lets something fly in loops of its own, back to where it started. */
  private wander(
    flyer: Phaser.GameObjects.Image,
    area: Omit<Flyers, "count">,
    duration: number,
    onMove: (phase: number) => void,
  ) {
    const [x, y] = this.place(area.x, area.y);
    const start = Phaser.Math.FloatBetween(0, Math.PI * 2);
    const tilt = Phaser.Math.FloatBetween(0, Math.PI * 2);
    const [across, up] = Phaser.Math.RND.pick([
      [1, 2],
      [2, 1],
      [2, 3],
    ]);
    const route = { phase: 0 };
    const move = () => {
      const phase = route.phase + start;
      flyer.setPosition(
        x + (Math.sin(phase * across) * area.width) / 2,
        y + (Math.sin(phase * up + tilt) * area.height) / 2,
      );
      onMove(phase);
    };
    move();
    this.tween({
      targets: route,
      phase: Math.PI * 2,
      duration,
      repeat: -1,
      onUpdate: move,
    });
  }

  /** Plants whose pots stand still while the flowers sway and giggle. */
  private addPlants(isStill: boolean) {
    for (const { id, width, roots, ...spot } of this.here(this.room.plants)) {
      if (!this.scene.textures.exists(id)) continue;
      const { width: w, height: h } = this.scene.textures
        .get(id)
        .getSourceImage();
      const height = (width * h) / w;
      const area = {
        x: spot.x - width / 2,
        y: spot.y - height,
        width,
        height,
      };
      const giggle = { size: 0 };
      const strips = this.wave(id, area, isStill ? 0 : 6000, (share, phase) => {
        const reach = Math.max(0, 1 - share / roots) ** 1.4 * PLANT_SWAY;
        const shake = giggle.size * Math.sin(phase * 40);
        return reach * (Math.sin(phase - share * 2) + shake);
      });
      for (const strip of strips) strip.setTint(this.roomLight());
      if (isStill) continue;
      this.nowAndThen(7000, 15000, () => {
        this.tween({
          targets: giggle,
          size: 0.5,
          duration: 500,
          yoyo: true,
          ease: "Sine.easeInOut",
        });
      });
    }
  }

  private addCrystalSwirl() {
    const { crystalBall } = this.room;
    if (!crystalBall || this.stage < crystalBall.from) return;
    const [x, y] = this.place(crystalBall.x, crystalBall.y);
    const size = crystalBall.radius * 2;
    const swirls = [
      { angle: 360, duration: 14000 },
      { angle: -360, duration: 21000 },
    ];
    for (const { angle, duration } of swirls) {
      const swirl = this.scene.add
        .image(x, y, SWIRL)
        .setDisplaySize(size, size)
        .setBlendMode(ADD)
        .setAlpha(0.55);
      swirl.setFlipX(angle < 0);
      this.view.add(swirl);
      this.tween({ targets: swirl, angle, duration, repeat: -1 });
    }
  }

  /** A star that passes behind the window frame every now and then. */
  private addShootingStars(key: string) {
    if (!this.room.sky) return;
    const { area, starsFrom } = this.room.sky;
    const sky = this.scene.add.container(0, 0);
    this.view.add(sky);
    const frame = this.copyWindowFrame(key, area);
    if (!frame) return;
    const [left, top] = this.place(area.x, area.y);
    const cover = this.scene.add.image(left, top, frame).setOrigin(0);
    cover.setDisplaySize(area.width, area.height);
    this.view.add(cover);
    this.shootStar = () => {
      const [x, y] = this.place(
        Phaser.Math.Between(...starsFrom.x),
        Phaser.Math.Between(...starsFrom.y),
      );
      const star = this.scene.add
        .image(x, y, STAR)
        .setAngle(24)
        .setAlpha(0)
        .setBlendMode(ADD);
      sky.add(star);
      this.tween({
        targets: star,
        x: x + 190,
        y: y + 85,
        duration: 1300,
        onComplete: () => star.destroy(),
      });
      this.tween({ targets: star, alpha: 1, duration: 600, yoyo: true });
      for (const lookUp of this.stargazers) lookUp();
    };
    this.nowAndThen(6000, 18000, () => this.shootStar());
  }

  /** Stars that light one by one, until they are joined by lines. */
  private addConstellation(isStill: boolean) {
    const { constellation, pictures } = this.room;
    if (!constellation) return;
    const { stars, lines, lastStar } = constellation;
    const isFinished = this.stage === pictures.length - 1;
    if (isFinished) {
      const drawing = this.scene.add.graphics().setBlendMode(ADD);
      drawing.lineStyle(3, STARLIGHT);
      for (const [from, to] of lines) {
        drawing.lineBetween(...this.place(...stars[from]), ...this.place(...stars[to]));
      }
      drawing.setAlpha(0.6);
      this.view.add(drawing);
      if (!isStill) {
        this.tween({
          targets: drawing,
          alpha: { from: 0.35, to: 0.75 },
          duration: 3400,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
      }
    }
    const lit = stars.slice(0, this.stage);
    if (isFinished) lit.push(lastStar);
    lit.forEach((spot, index) => {
      const isNewest = index === lit.length - 1;
      const size = isNewest ? 0.95 : 0.7;
      const star = this.scene.add
        .image(...this.place(...spot), BRIGHT_STAR)
        .setBlendMode(ADD)
        .setTint(STARLIGHT)
        .setScale(spot === lastStar ? 0.5 : size);
      this.view.add(star);
      if (isStill) return;
      const twinkle = () =>
        this.tween({
          targets: star,
          alpha: 0.6,
          scale: star.scale * 0.85,
          duration: Phaser.Math.Between(1800, 3000),
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
      if (!isNewest) {
        twinkle();
        return;
      }
      star.setAlpha(0);
      this.tween({
        targets: star,
        alpha: 1,
        duration: 2200,
        delay: 500,
        ease: "Sine.easeOut",
        onComplete: twinkle,
      });
    });
  }

  /** Planets that pass behind a copy of the thing in the middle. */
  private addOrbit(key: string, isStill: boolean) {
    const { orbit } = this.room;
    if (!orbit || this.stage < orbit.from) return;
    const { middle, planets, halfWidth, halfHeight, duration } = orbit;
    const { radius } = middle;
    const area = {
      x: middle.x - radius,
      y: middle.y - radius,
      width: radius * 2,
      height: radius * 2,
    };
    const copy = this.copyFromPicture(
      `${key}-orbit`,
      key,
      area,
      (context) => {
        const half = context.canvas.width / 2;
        context.globalCompositeOperation = "destination-in";
        context.beginPath();
        context.arc(half, half, half, 0, Math.PI * 2);
        context.fill();
      },
    );
    if (!copy) return;
    const behind = this.scene.add.container(0, 0);
    const front = this.scene.add.container(0, 0);
    const cover = this.scene.add
      .image(...this.place(middle.x, middle.y), copy)
      .setDisplaySize(area.width, area.height);
    this.view.add([behind, cover, front]);
    const [x, y] = this.place(orbit.x, orbit.y);
    const drawn = planets
      .filter(({ id }) => this.scene.textures.exists(id))
      .map(({ id, width }, index) => {
        const planet = this.scene.add.image(0, 0, id);
        return {
          planet: planet.setTint(this.roomLight()),
          scale: width / planet.width,
          start: 0.4 + (index * Math.PI * 2) / planets.length,
        };
      });
    const route = { phase: 0 };
    const move = () => {
      for (const { planet, scale, start } of drawn) {
        const nearness = Math.sin(route.phase + start);
        planet.setPosition(
          x + Math.cos(route.phase + start) * halfWidth,
          y + nearness * halfHeight,
        );
        planet.setScale(scale * (1 + 0.14 * nearness));
        const side = nearness > 0 ? front : behind;
        if (planet.parentContainer !== side) side.add(planet);
      }
    };
    move();
    if (isStill) return;
    this.tween({
      targets: route,
      phase: Math.PI * 2,
      duration,
      repeat: -1,
      onUpdate: move,
    });
  }

  /** Copies the window without its blue panes. */
  private copyWindowFrame(key: string, area: Area) {
    return this.copyFromPicture(`${key}-window`, key, area, (context) => {
      const { width, height } = context.canvas;
      const image = context.getImageData(0, 0, width, height);
      const { data } = image;
      for (let i = 0; i < data.length; i += 4) {
        const blueness = data[i + 2] - data[i];
        data[i + 3] *= Phaser.Math.Clamp((34 - blueness) / 16, 0, 1);
      }
      context.putImageData(image, 0, 0);
    });
  }

  private addCurtains(key: string) {
    this.room.curtains?.forEach(({ outline, billow }, index) => {
      const xs = outline.map(([x]) => x);
      const ys = outline.map(([, y]) => y);
      const area = {
        x: Math.min(...xs),
        y: Math.min(...ys),
        width: Math.max(...xs) - Math.min(...xs),
        height: Math.max(...ys) - Math.min(...ys),
      };
      const copy = this.copyFromPicture(
        `${key}-curtain-${index}`,
        key,
        area,
        (context) => {
          context.globalCompositeOperation = "destination-in";
          context.scale(
            context.canvas.width / area.width,
            context.canvas.height / area.height,
          );
          context.beginPath();
          for (const [x, y] of outline) context.lineTo(x - area.x, y - area.y);
          context.closePath();
          context.fill();
        },
      );
      if (!copy) return;
      this.wave(copy, area, 8000, (share, phase) => {
        const push = 0.5 + 0.5 * Math.sin(phase - share * 3);
        return billow * push * Math.sin(share * Math.PI) * CURTAIN_SWAY;
      });
    });
  }

  /**
   * Draws a texture in thin strips that move sideways in a slow wave. `shift`
   * tells how far, for a strip's share of the way down. 0 ms stands still.
   */
  private wave(
    key: string,
    area: { x: number; y: number; width: number; height: number },
    duration: number,
    shift: (share: number, phase: number) => number,
  ) {
    const texture = this.scene.textures.get(key);
    const { width, height } = texture.getSourceImage();
    const [left, top] = this.place(area.x, area.y);
    const strips = Array.from({ length: STRIPS }, (_, index) => {
      const start = Math.round((index * height) / STRIPS);
      const end = Math.round(((index + 1) * height) / STRIPS);
      const frame = `strip-${index}`;
      if (!texture.has(frame)) {
        texture.add(frame, 0, 0, start, width, end - start);
      }
      return this.scene.add
        .image(left, top + (start * area.height) / height, key, frame)
        .setOrigin(0)
        .setScale(area.width / width, area.height / height);
    });
    this.view.add(strips);
    if (duration === 0) return strips;
    const wave = { phase: 0 };
    this.tween({
      targets: wave,
      phase: Math.PI * 2,
      duration,
      repeat: -1,
      onUpdate: () =>
        strips.forEach((strip, index) => {
          strip.x = left + shift(index / (STRIPS - 1), wave.phase);
        }),
    });
    return strips;
  }

  /** Copies a part of the room picture to a texture and edits it there. */
  private copyFromPicture(
    name: string,
    key: string,
    area: { x: number; y: number; width: number; height: number },
    edit: (context: CanvasRenderingContext2D) => void,
  ) {
    const { textures } = this.scene;
    const picture = textures.get(key).getSourceImage() as HTMLImageElement;
    const scale = picture.width / this.size.width;
    // The same picture can fade into itself, and then both need their copies.
    const copy = `${name}-${Phaser.Math.RND.uuid()}`;
    const canvas = textures.createCanvas(
      copy,
      Math.round(area.width * scale),
      Math.round(area.height * scale),
    );
    if (!canvas) return null;
    this.ownTextures.push(copy);
    canvas.context.drawImage(picture, -area.x * scale, -area.y * scale);
    edit(canvas.context);
    canvas.refresh();
    return copy;
  }

  private addLight(x: number, y: number, width: number, height: number) {
    const [left, top] = this.place(x, y);
    const light = this.scene.add
      .image(left, top, LIGHT)
      .setDisplaySize(width, height)
      .setBlendMode(ADD);
    this.view.add(light);
    return light;
  }

  private createTextures() {
    this.createTexture(LIGHT, 128, 128, (context) => {
      const light = context.createRadialGradient(64, 64, 0, 64, 64, 64);
      light.addColorStop(0, "rgba(255, 255, 255, 1)");
      light.addColorStop(0.4, "rgba(255, 255, 255, 0.45)");
      light.addColorStop(1, "rgba(255, 255, 255, 0)");
      context.fillStyle = light;
      context.fillRect(0, 0, 128, 128);
    });
    this.createTexture(STAR, 90, 4, (context) => {
      const tail = context.createLinearGradient(0, 0, 90, 0);
      tail.addColorStop(0, "rgba(190, 215, 255, 0)");
      tail.addColorStop(1, "rgba(255, 255, 255, 1)");
      context.fillStyle = tail;
      context.beginPath();
      context.moveTo(0, 2);
      context.lineTo(87, 0);
      context.arc(88, 2, 2, -Math.PI / 2, Math.PI / 2);
      context.closePath();
      context.fill();
    });
    this.createTexture(BRIGHT_STAR, 64, 64, (context) => {
      const glow = context.createRadialGradient(32, 32, 0, 32, 32, 26);
      glow.addColorStop(0, "rgba(255, 255, 255, 0.7)");
      glow.addColorStop(0.35, "rgba(255, 255, 255, 0.22)");
      glow.addColorStop(1, "rgba(255, 255, 255, 0)");
      context.fillStyle = glow;
      context.fillRect(0, 0, 64, 64);
      context.fillStyle = "#ffffff";
      context.beginPath();
      for (let point = 0; point < 8; point++) {
        const turn = (point * Math.PI) / 4;
        const reach = point % 2 === 0 ? 30 : 5;
        context.lineTo(
          32 + Math.cos(turn) * reach,
          32 + Math.sin(turn) * reach,
        );
      }
      context.closePath();
      context.fill();
    });
    this.createTexture(DROP, 4, 22, (context) => {
      const streak = context.createLinearGradient(0, 0, 0, 22);
      streak.addColorStop(0, "rgba(170, 230, 255, 0)");
      streak.addColorStop(0.6, "rgba(215, 245, 255, 0.8)");
      streak.addColorStop(1, "rgba(170, 230, 255, 0)");
      context.fillStyle = streak;
      context.fillRect(1, 0, 2, 22);
    });
    this.createTexture(RING, 160, 160, (context) => {
      context.strokeStyle = "rgba(180, 235, 255, 0.8)";
      context.lineWidth = 4;
      context.beginPath();
      context.arc(80, 80, 76, 0, Math.PI * 2);
      context.stroke();
    });
    this.createTexture(SWIRL, SWIRL_SIZE, SWIRL_SIZE, (context) => {
      const middle = SWIRL_SIZE / 2;
      context.lineCap = "round";
      for (let arm = 0; arm < 3; arm++) {
        for (let step = 0; step < 60; step++) {
          const share = step / 60;
          const turn = (arm * Math.PI * 2) / 3 + share * 3.4;
          const reach = share * middle * 0.82;
          const x = middle + Math.cos(turn) * reach;
          const y = middle + Math.sin(turn) * reach;
          const size = 10 - share * 4;
          const puff = context.createRadialGradient(x, y, 0, x, y, size);
          puff.addColorStop(0, `rgba(214, 170, 255, ${0.2 * (1 - share)})`);
          puff.addColorStop(1, "rgba(150, 110, 255, 0)");
          context.fillStyle = puff;
          context.fillRect(x - size, y - size, size * 2, size * 2);
        }
      }
    });
  }

  private createTexture(
    key: string,
    width: number,
    height: number,
    draw: (context: CanvasRenderingContext2D) => void,
  ) {
    if (this.scene.textures.exists(key)) return;
    const canvas = this.scene.textures.createCanvas(key, width, height);
    if (!canvas) return;
    draw(canvas.context);
    canvas.refresh();
  }

  private tween(config: Phaser.Types.Tweens.TweenBuilderConfig) {
    this.tweens.push(this.scene.tweens.add(config));
    if (this.tweens.length > 100) {
      this.tweens = this.tweens.filter((tween) => !tween.isDestroyed());
    }
  }

  /** Runs once after `delay` ms, unless the room is closed first. */
  private later(delay: number, run: () => void) {
    const timer = this.scene.time.delayedCall(delay, () => {
      this.timers.delete(timer);
      run();
    });
    this.timers.add(timer);
  }

  /** Keeps running with a new, random pause each time, in ms. */
  private nowAndThen(shortest: number, longest: number, run: () => void) {
    this.later(Phaser.Math.Between(shortest, longest), () => {
      run();
      this.nowAndThen(shortest, longest, run);
    });
  }

  /** From pixels on the room picture to a place in the view. */
  private place(x: number, y: number): [number, number] {
    return [x - this.size.width / 2, y - this.size.height / 2];
  }
}
