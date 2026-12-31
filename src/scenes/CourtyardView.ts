import * as Phaser from "phaser";
import {
  COURTYARD,
  GROUND,
  LANTERN,
  SKY,
  cats,
  guardianSpot,
  places,
  shopkeeper,
  type Place,
  type PlaceId,
} from "../data/courtyard";
import type { Artwork } from "../services/artwork";
import {
  courtyardPlaces,
  isShopkeeperHome,
  restoredRooms,
} from "../systems/courtyardSystem";
import { isGiftReady } from "../systems/giftSystem";
import { LOGO } from "../systems/pictureSystem";
import { isPostWaiting } from "../systems/letterSystem";
import { isRequestOpen } from "../systems/requestSystem";
import { guardianOf, type SignId } from "../data/zodiac";
import { guardianOutside, isStarReady } from "../systems/zodiacSystem";
import type { GameState } from "../types/GameState";
import { FONT, GOLD, createBadge } from "./buttons";
import { RoomLife } from "./RoomLife";
import { createCover } from "./screen";

const DOOR = { x: 360, y: 740, width: 170, height: 310, label: 876, besideShopkeeper: 312 };
/** The foot of the lantern that comes with the first restored room. */
const LAMP = { x: 262, y: 1190, height: 88 };
/** How far below its foot the name of a place is written. */
const LABEL_GAP = 24;
/** On the top corner of the noticeboard, while Mons waits for something. */
const BADGE = { x: 680, y: 790 };
/** On the corner of the letterbox. */
const POST_MARK = { x: 490, y: 966 };
/** Above the board and the room. */
/** How far the sky and the ground go in behind the picture, in its pixels. */
const OVERLAP = 30;
/** Fits between the dragon and the cloud. */
const LOGO_WIDTH = 300;
const DEPTH = 2000;
/** How long it takes to walk through the door, in ms. */
const WALK = 480;
const BUBBLE_TIME = 2600;
/** Longer lines are written on two lines, and stay for longer. */
const BUBBLE_WIDTH = 400;
/** How long the book takes to close, and the first steps home, in ms. */
const MONS_WELCOME = "Prrr… you took your time.";
const HOMECOMING = { light: 1100, steps: 2600, words: 5200 };

interface Options {
  /** Called when the player goes in to the merge board. */
  onEnter: () => void;
  onOpenPlace: (id: PlaceId) => void;
  /** Called when the player taps the guardian from the sanctuary. */
  onOpenSigns: () => void;
}

/** What stands on the ground, with its name. */
interface Stand {
  image: Phaser.GameObjects.Image;
  label?: Phaser.GameObjects.Container;
}

/** The start screen, where the scenery is the menu. */
export class CourtyardView {
  private scene: Phaser.Scene;
  private artwork: Artwork;
  private options: Options;
  private state: GameState;
  private screen: Phaser.GameObjects.Container;
  private drawing: Phaser.GameObjects.Image;
  private ground: Phaser.GameObjects.Container;
  private doorSign: Phaser.GameObjects.Container;
  private stands = new Map<PlaceId, Stand>();
  private postMark: Phaser.GameObjects.Container | null = null;
  private postIsWaiting = false;
  private shake: Phaser.Tweens.Tween | null = null;
  private life: RoomLife | null = null;
  private lamp: Phaser.GameObjects.Image | null = null;
  /** The number of restored rooms that the courtyard is drawn for. */
  private stage = -1;
  private bubble: Phaser.GameObjects.Container | null = null;
  private spoken = { mons: 0, odin: 0, shopkeeper: 0 };
  /** The last shopkeeper, once home. */
  private keeper: Phaser.GameObjects.Container | null = null;
  /** The guardian from the sanctuary, and the mark for when one can wake. */
  private guardian: {
    id: SignId | null;
    image: Phaser.GameObjects.Image;
    mark: Phaser.GameObjects.Container;
  } | null = null;
  private giftIsReady = false;
  private badge: Phaser.GameObjects.Container | null = null;
  private energyLabel: Phaser.GameObjects.Text | null = null;
  private isLeaving = false;
  /** What comes after the first look is new, and arrives with a hop. */
  private hasLooked = false;
  private isStill = window.matchMedia("(prefers-reduced-motion: reduce)");

  constructor(
    scene: Phaser.Scene,
    state: GameState,
    artwork: Artwork,
    options: Options,
  ) {
    this.scene = scene;
    this.state = state;
    this.artwork = artwork;
    this.options = options;
    // Covers the board, so nothing behind the courtyard can be pressed.
    const back = createCover(scene, 0x1c1440);
    this.drawing = scene.add.image(360, 640, COURTYARD);
    this.drawing.setScale(1280 / this.drawing.height);
    const beyond = this.createBeyond();
    // Without its picture there is still a night sky, a door and the names.
    this.drawing.setVisible(scene.textures.exists(COURTYARD));
    this.ground = scene.add.container(0, 0);
    const title = this.createTitle();
    this.screen = scene.add
      .container(0, 0, [back, ...beyond, this.drawing, this.ground, title])
      .setDepth(DEPTH)
      .setVisible(false);
    this.addTapArea(DOOR, () => this.enter());
    this.doorSign = this.createLabel(DOOR.x, DOOR.label, "Open the bookshop");
    this.screen.add(this.doorSign);
    for (const cat of cats) {
      this.addTapArea(cat, () => this.speak(cat));
    }
  }

  /** More sky and cobblestones, for phones that are taller than the picture. */
  private createBeyond() {
    const { scene } = this;
    const { scale } = this.drawing;
    return [
      scene.add.image(360, OVERLAP * scale, SKY).setOrigin(0.5, 1),
      scene.add.image(360, 1280 - OVERLAP * scale, GROUND).setOrigin(0.5, 0),
    ].map((image) =>
      image.setScale(scale).setVisible(scene.textures.exists(image.texture.key)),
    );
  }

  /** The logo, or the name in plain letters if it could not be fetched. */
  private createTitle() {
    if (this.scene.textures.exists(LOGO)) {
      const logo = this.scene.add.image(360, 122, LOGO);
      return logo.setScale(LOGO_WIDTH / logo.width);
    }
    return this.scene.add
      .text(360, 78, "Chapters & Charms", {
        fontFamily: FONT,
        fontSize: 50,
        fontStyle: "bold",
        color: "#ffe9b8",
      })
      .setOrigin(0.5)
      .setShadow(0, 3, "#1a0d33", 12, true, true);
  }

  get isOpen() {
    return this.screen.visible;
  }

  open(state: GameState) {
    this.isLeaving = false;
    this.scene.tweens.killTweensOf(this.screen);
    this.screen.setVisible(true).setPosition(0, 0).setScale(1).setAlpha(1);
    this.refresh(state);
  }

  refresh(state: GameState) {
    this.state = state;
    if (!this.isOpen || this.isLeaving) return;
    const stage = restoredRooms(state).length;
    if (!this.life || stage !== this.stage) this.bringToLife(stage);
    const found = courtyardPlaces(state);
    for (const place of places) {
      if (!found.includes(place.id) || this.stands.has(place.id)) continue;
      this.addStand(place, this.hasLooked);
    }
    this.hasLooked = true;
    if (isShopkeeperHome(state)) this.addShopkeeper();
    this.refreshGuardian();
    this.energyLabel?.setText(`Energy  ${state.energy.amount}`);
    this.refreshGift();
    this.refreshPost();
    this.badge?.setVisible(isRequestOpen(state));
  }

  /** The book closes softly, and the last shopkeeper steps out of the door. */
  comeHome(state: GameState) {
    const { scene } = this;
    if (this.isStill.matches) {
      this.open(state);
      this.welcome();
      return;
    }
    const light = createCover(scene, 0xfff3d6)
      .setDepth(DEPTH + 1)
      .setAlpha(0);
    scene.tweens.add({
      targets: light,
      alpha: 1,
      duration: HOMECOMING.light,
      ease: "Sine.easeIn",
      onComplete: () => {
        this.open(state);
        this.stepOut();
        scene.tweens.add({
          targets: light,
          alpha: 0,
          duration: HOMECOMING.light,
          onComplete: () => light.destroy(),
        });
      },
    });
  }

  private stepOut() {
    const { keeper, scene } = this;
    if (!keeper) return;
    const { from, x, y } = shopkeeper;
    keeper.setPosition(from.x, from.y).setScale(0.82).setAlpha(0);
    scene.tweens.add({
      targets: keeper,
      alpha: 1,
      delay: HOMECOMING.light,
      duration: 900,
    });
    scene.tweens.add({
      targets: keeper,
      x,
      y,
      scale: 1,
      delay: HOMECOMING.light + 500,
      duration: HOMECOMING.steps,
      ease: "Sine.easeInOut",
      onComplete: () => this.welcome(),
    });
  }

  /** The first words at home. The player could have gone inside already. */
  private welcome() {
    if (!this.isOpen || this.isLeaving) return;
    this.spoken.shopkeeper = 0;
    this.speakShopkeeper(HOMECOMING.words);
    const mons = cats.find(({ id }) => id === "mons");
    this.scene.time.delayedCall(HOMECOMING.words + 900, () => {
      // Only when nobody has said anything else in the meantime.
      if (!mons || !this.isOpen || this.isLeaving || this.bubble) return;
      this.say(MONS_WELCOME, mons.x, mons.y - mons.height / 2);
    });
  }

  private addShopkeeper() {
    if (this.keeper) return;
    const { artwork, scene } = this;
    const { picture, x, y, height } = shopkeeper;
    const image = scene.add.image(0, 0, "__DEFAULT").setOrigin(0.5, 1);
    image.setVisible(false);
    const keeper = scene.add.container(x, y, [
      this.createShadow(0, 0, 90),
      image,
    ]);
    this.keeper = keeper;
    // Behind everything that stands closer.
    this.ground.addAt(keeper, 0);
    this.doorSign.setX(DOOR.besideShopkeeper);
    const middle = { x, y: y - height / 2 + 10, width: 116, height: height + 20 };
    this.addTapArea(middle, () => this.speakShopkeeper());
    void artwork.ready([picture]).then(() => {
      if (!scene.textures.exists(picture)) return;
      image.setTexture(picture).setVisible(true).setScale(height / image.height);
      if (this.isStill.matches) return;
      // Breathes, like the cats.
      scene.tweens.add({
        targets: image,
        scaleY: image.scaleY * 1.012,
        duration: 2100,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    });
  }

  /** Another guardian takes the place when the player has invited it. */
  private refreshGuardian() {
    const id = guardianOutside(this.state);
    if (!id) return;
    const { x, y, size } = guardianSpot;
    if (!this.guardian) {
      const image = this.scene.add.image(x, y, "__DEFAULT").setOrigin(0.5, 1);
      image.setVisible(false);
      // Behind the letterbox, which stands closer.
      this.ground.addAt([this.createShadow(x, y, size * 0.8), image], 0);
      const mark = createBadge(this.scene, x + 34, y - size + 4);
      this.screen.add(mark);
      const middle = { x, y: y - size / 2, width: size, height: size + 10 };
      this.addTapArea(middle, () => {
        this.press(image);
        this.options.onOpenSigns();
      });
      this.guardian = { id: null, image, mark };
    }
    const { guardian } = this;
    guardian.mark.setVisible(isStarReady(this.state));
    if (guardian.id === id) return;
    guardian.id = id;
    const key = guardianOf(id);
    void this.artwork.ready([key]).then(() => {
      if (guardian.id !== id || !this.scene.textures.exists(key)) return;
      const { image } = guardian;
      this.scene.tweens.killTweensOf(image);
      image.setTexture(key).setVisible(true);
      image.setScale(size / Math.max(image.width, image.height));
      if (this.isStill.matches) return;
      this.scene.tweens.add({
        targets: image,
        scaleY: image.scaleY * 1.03,
        duration: 2300,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    });
  }

  private speakShopkeeper(time?: number) {
    const { id, says, x, y, height } = shopkeeper;
    this.say(this.nextLine(id, says), x, y - height, time);
  }

  private bringToLife(stage: number) {
    this.life?.destroy();
    this.stage = stage;
    this.life = RoomLife.create(this.scene, this.drawing, stage);
    if (!this.life) return;
    this.screen.addAt(this.life.view, this.screen.getIndex(this.drawing) + 1);
    if (this.lamp || stage === 0 || !this.scene.textures.exists(LANTERN)) return;
    this.lamp = this.scene.add.image(LAMP.x, LAMP.y, LANTERN).setOrigin(0.5, 1);
    this.lamp.setScale(LAMP.height / this.lamp.height);
    this.ground.add([this.createShadow(LAMP.x, LAMP.y, 50), this.lamp]);
  }

  /** The door opens on the board after a few steps towards it. */
  enter() {
    if (this.isLeaving) return;
    this.isLeaving = true;
    this.hush();
    const zoom = this.isStill.matches ? 1 : 2.1;
    this.scene.tweens.add({
      targets: this.screen,
      scale: zoom,
      x: DOOR.x * (1 - zoom),
      y: DOOR.y * (1 - zoom),
      duration: WALK,
      ease: "Sine.easeIn",
    });
    this.scene.tweens.add({
      targets: this.screen,
      alpha: 0,
      delay: WALK * 0.45,
      duration: WALK * 0.55,
      onComplete: () => {
        this.screen.setVisible(false);
        this.life?.destroy();
        this.life = null;
        this.options.onEnter();
      },
    });
  }

  private addStand(place: Place, isNew: boolean) {
    const { id, x, y, width } = place;
    const { artwork, scene } = this;
    const label = place.label
      ? this.createLabel(x, y + LABEL_GAP, place.label)
      : undefined;
    const image = scene.add.image(x, y, "__DEFAULT").setOrigin(0.5, 1);
    image.setVisible(false);
    this.ground.add([this.createShadow(x, y, width), image]);
    if (label) this.ground.add(label);
    this.stands.set(id, { image, label });
    if (id === "noticeboard") {
      this.badge = createBadge(scene, BADGE.x, BADGE.y).setVisible(false);
      this.screen.add(this.badge);
    }
    if (id === "letterbox") {
      this.postMark = createBadge(scene, POST_MARK.x, POST_MARK.y);
      this.screen.add(this.postMark.setVisible(false));
    }
    if (id === "stall" && label) {
      this.energyLabel = label.getByName("words") as Phaser.GameObjects.Text;
    }
    // It could still be on its way when it was just earned.
    void artwork.ready([place.picture]).then(() => {
      const isDrawn = scene.textures.exists(place.picture);
      if (isDrawn) {
        image.setTexture(place.picture).setVisible(true);
        image.setScale(width / image.width);
      }
      // Without a picture its name can still be tapped.
      const height = isDrawn ? image.displayHeight : width;
      const middle = { x, y: y - height / 2 + 16, width, height: height + 40 };
      this.addTapArea(middle, () => {
        this.press(image);
        this.options.onOpenPlace(id);
      });
      if (!isDrawn) return;
      if (isNew) this.arrive(image);
      else if (id === "chest") this.bobGift(this.giftIsReady);
    });
  }

  /** Grows up from the ground, for something that was not here before. */
  private arrive(image: Phaser.GameObjects.Image) {
    const { scale } = image;
    image.setScale(0);
    this.scene.tweens.add({
      targets: image,
      scale,
      duration: 520,
      ease: "Back.easeOut",
    });
  }

  private press(image: Phaser.GameObjects.Image) {
    if (this.scene.tweens.isTweening(image)) return;
    this.scene.tweens.add({
      targets: image,
      scale: image.scale * 1.05,
      duration: 90,
      yoyo: true,
    });
  }

  private refreshGift() {
    if (!this.stands.has("chest")) return;
    const ready = isGiftReady(this.state, Date.now());
    if (ready === this.giftIsReady) return;
    this.giftIsReady = ready;
    this.bobGift(ready);
  }

  /** The letterbox shakes now and then while something waits in it. */
  private refreshPost() {
    const image = this.stands.get("letterbox")?.image;
    if (!image) return;
    const isWaiting = isPostWaiting(this.state);
    this.postMark?.setVisible(isWaiting);
    if (isWaiting === this.postIsWaiting) return;
    this.postIsWaiting = isWaiting;
    this.shake?.remove();
    this.shake = null;
    image.setAngle(0);
    if (!isWaiting || this.isStill.matches) return;
    this.shake = this.scene.tweens.add({
      targets: image,
      angle: { from: -2.5, to: 2.5 },
      duration: 90,
      yoyo: true,
      repeat: 2,
      onComplete: () => image.setAngle(0),
      loop: -1,
      loopDelay: 5000,
      delay: 1200,
    });
  }

  /** The chest hops a little while there is a gift in it. */
  private bobGift(ready: boolean) {
    const stand = this.stands.get("chest");
    const place = places.find(({ id }) => id === "chest");
    if (!stand?.image.visible || !place) return;
    this.scene.tweens.killTweensOf(stand.image);
    stand.image.setY(place.y).setScale(place.width / stand.image.width);
    if (!ready || this.isStill.matches) return;
    this.scene.tweens.add({
      targets: stand.image,
      y: place.y - 8,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  /** Each tap gives the next thing that the cat likes to say. */
  private speak(cat: (typeof cats)[number]) {
    if (cat.id === "odin") this.life?.shootStar();
    const top = cat.y - cat.height / 2;
    this.say(this.nextLine(cat.id, cat.says), cat.x, top);
  }

  private nextLine(id: keyof typeof this.spoken, says: readonly string[]) {
    return says[this.spoken[id]++ % says.length];
  }

  /** Words in a bubble, with its point just above this place. */
  private say(line: string, x: number, top: number, time = 0) {
    this.hush();
    const { scene } = this;
    const words = scene.add
      .text(0, 0, line, {
        fontFamily: FONT,
        fontSize: 25,
        color: "#3b2145",
        align: "center",
        wordWrap: { width: BUBBLE_WIDTH },
      })
      .setOrigin(0.5);
    const width = words.width + 44;
    const half = words.height / 2 + 12;
    const paper = scene.add.graphics().fillStyle(0xfffaef);
    paper.fillRoundedRect(-width / 2, -half, width, half * 2, 24);
    paper.fillTriangle(-12, half - 3, 12, half - 3, 0, half + 15);
    paper.lineStyle(2, GOLD);
    paper.strokeRoundedRect(-width / 2, -half, width, half * 2, 24);
    const y = top - half - 19;
    const bubble = scene.add.container(x, y, [paper, words]);
    this.bubble = bubble;
    this.screen.add(bubble);
    bubble.setScale(0.6);
    scene.tweens.add({
      targets: bubble,
      scale: 1,
      duration: 220,
      ease: "Back.easeOut",
    });
    scene.tweens.add({
      targets: bubble,
      alpha: 0,
      delay: Math.max(time, BUBBLE_TIME, line.length * 75),
      duration: 400,
      onComplete: () => {
        if (this.bubble === bubble) this.hush();
      },
    });
  }

  private hush() {
    if (!this.bubble) return;
    this.scene.tweens.killTweensOf(this.bubble);
    this.bubble.destroy();
    this.bubble = null;
  }

  private addTapArea(
    area: { x: number; y: number; width: number; height: number },
    onTap: () => void,
  ) {
    const zone = this.scene.add
      .zone(area.x, area.y, area.width, area.height)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => {
        if (!this.isLeaving) onTap();
      });
    this.screen.add(zone);
  }

  private createShadow(x: number, y: number, width: number) {
    const shadow = this.scene.add.graphics();
    for (const [size, alpha] of [
      [1.08, 0.14],
      [1, 0.16],
      [0.9, 0.18],
    ]) {
      shadow.fillStyle(0x0a0414, alpha);
      shadow.fillEllipse(x, y - 6, width * size, width * size * 0.17);
    }
    return shadow;
  }

  private createLabel(x: number, y: number, words: string) {
    const text = this.scene.add
      .text(0, 0, words, { fontFamily: FONT, fontSize: 23, color: "#ffe9b8" })
      .setOrigin(0.5)
      .setName("words");
    // Leaves room for energy with four digits.
    const width = Math.max(text.width, 132) + 30;
    const plate = this.scene.add.graphics();
    plate.fillStyle(0x28123a, 0.9);
    plate.fillRoundedRect(-width / 2, -19, width, 38, 19);
    plate.lineStyle(2, 0xd8ab5b);
    plate.strokeRoundedRect(-width / 2, -19, width, 38, 19);
    return this.scene.add.container(x, y, [plate, text]);
  }
}
