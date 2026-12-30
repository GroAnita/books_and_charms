import * as Phaser from "phaser";
import {
  PICTURE,
  academyPictures,
  books,
  cauldron,
  crystalBall,
  curtains,
  familiars,
  flames,
  nightSky,
  runeCircle,
  type Familiar,
} from "../data/academyLife";

const LIGHT = "soft-light";
const STAR = "shooting-star";
const SWIRL = "crystal-swirl";
const SWIRL_SIZE = 128;
const CURTAIN_STRIPS = 26;
/** How far a curtain billows, in pixels on the room picture. */
const CURTAIN_SWAY = 9;
const ADD = Phaser.BlendModes.ADD;

/**
 * Slow, quiet movement on top of a drawing of the academy: steam, candlelight,
 * curtains, shooting stars and the familiars. Players who ask their device for
 * less motion see the familiars sitting still.
 */
export class RoomLife {
  /** Has the same middle as the drawing, so the two can be turned together. */
  readonly view: Phaser.GameObjects.Container;
  private scene: Phaser.Scene;
  private stage: number;
  private tweens: Phaser.Tweens.Tween[] = [];
  private timers = new Set<Phaser.Time.TimerEvent>();
  private ownTextures: string[] = [];

  /** Returns null for a drawing that has nothing to bring to life. */
  static create(scene: Phaser.Scene, drawing: Phaser.GameObjects.Image) {
    const stage = academyPictures.indexOf(drawing.texture.key);
    return stage === -1 ? null : new RoomLife(scene, drawing, stage);
  }

  private constructor(
    scene: Phaser.Scene,
    drawing: Phaser.GameObjects.Image,
    stage: number,
  ) {
    this.scene = scene;
    this.stage = stage;
    this.view = scene.add
      .container(drawing.x, drawing.y)
      .setScale(drawing.displayWidth / PICTURE.width);
    const isStill = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!isStill) {
      this.createTextures();
      this.addShootingStars(drawing.texture.key);
      this.addCurtains(drawing.texture.key);
      this.addFlames();
      if (stage >= books.from) this.addBookSparks();
      if (stage >= cauldron.from) this.addSteam();
      if (stage >= runeCircle.from) this.addRuneLight();
      if (stage >= crystalBall.from) this.addCrystalSwirl();
    }
    for (const familiar of familiars) {
      if (stage >= familiar.from) this.addFamiliar(familiar, isStill);
    }
  }

  destroy() {
    for (const timer of this.timers) timer.remove();
    this.timers.clear();
    this.scene.tweens.killTweensOf(this.view);
    for (const tween of this.tweens) tween.remove();
    this.view.destroy();
    for (const key of this.ownTextures) this.scene.textures.remove(key);
  }

  private addFamiliar(familiar: Familiar, isStill: boolean) {
    const { id, width, blinks, hops, flip = false } = familiar;
    if (!this.scene.textures.exists(id)) return;
    const [x, y] = place(familiar.x, familiar.y);
    const body = this.scene.add.image(x, y, id).setOrigin(0.5, 1);
    const scale = width / body.width;
    body.setScale(scale).setFlipX(flip).setTint(this.roomLight());
    this.view.add(body);
    if (isStill) return;
    this.tween({
      targets: body,
      scaleY: scale * 1.03,
      duration: Phaser.Math.Between(1900, 2600),
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
    const shut = `${id}-blink`;
    if (blinks && this.scene.textures.exists(shut)) {
      this.nowAndThen(2500, 7000, () => {
        body.setTexture(shut);
        this.later(150, () => body.setTexture(id));
      });
    }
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

  /** The room is darker and bluer in the first stages, so its guests are too. */
  private roomLight() {
    const progress = this.stage / (academyPictures.length - 1);
    const blue = 0.36 * (1 - progress);
    const channel = (value: number) => {
      const light = 0.84 + 0.18 * progress;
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
    for (const flame of flames) {
      if (this.stage < flame.from) continue;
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
    const [x, y] = place(cauldron.x, cauldron.y);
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

  private addBookSparks() {
    const [x, y] = place(books.x, books.y);
    const sparks = this.scene.add.particles(x, y, LIGHT, {
      x: { min: -books.halfWidth, max: books.halfWidth },
      y: { min: -books.height / 2, max: books.height / 2 },
      speedX: { min: -6, max: 6 },
      speedY: { min: -16, max: -6 },
      scale: { min: 0.08, max: 0.17 },
      alpha: { values: [0, 1, 0] },
      tint: [0xffe08a, 0xd6a5ff],
      blendMode: ADD,
      lifespan: 3600,
      frequency: 420,
      advance: 3600,
    });
    this.view.add(sparks);
  }

  private addRuneLight() {
    const { x, y, width, height } = runeCircle;
    const light = this.addLight(x, y, width, height);
    light.setTint(0xa855ff).setAlpha(0.12);
    this.tween({
      targets: light,
      alpha: 0.6,
      duration: 2600,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  private addCrystalSwirl() {
    const [x, y] = place(crystalBall.x, crystalBall.y);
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
    const sky = this.scene.add.container(0, 0);
    this.view.add(sky);
    const frame = this.copyWindowFrame(key);
    if (!frame) return;
    const [left, top] = place(nightSky.x, nightSky.y);
    const cover = this.scene.add.image(left, top, frame).setOrigin(0);
    cover.setDisplaySize(nightSky.width, nightSky.height);
    this.view.add(cover);
    this.nowAndThen(6000, 18000, () => {
      const [x, y] = place(
        Phaser.Math.Between(1020, 1120),
        Phaser.Math.Between(90, 170),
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
    });
  }

  /** Copies the window without its blue panes. */
  private copyWindowFrame(key: string) {
    return this.copyFromPicture(`${key}-window`, key, nightSky, (context) => {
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
    curtains.forEach(({ outline, billow }, index) => {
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
      if (copy) this.billow(copy, area, billow);
    });
  }

  /** Moves thin strips of a curtain in a slow wave. Its ends stay in place. */
  private billow(
    key: string,
    area: { x: number; y: number; width: number; height: number },
    direction: number,
  ) {
    const texture = this.scene.textures.get(key);
    const { width, height } = texture.getSourceImage();
    const [left, top] = place(area.x, area.y);
    const strips = Array.from({ length: CURTAIN_STRIPS }, (_, index) => {
      const start = Math.round((index * height) / CURTAIN_STRIPS);
      const end = Math.round(((index + 1) * height) / CURTAIN_STRIPS);
      texture.add(index, 0, 0, start, width, end - start);
      return this.scene.add
        .image(left, top + (start * area.height) / height, key, index)
        .setOrigin(0)
        .setScale(area.width / width, area.height / height);
    });
    this.view.add(strips);
    const wave = { phase: 0 };
    this.tween({
      targets: wave,
      phase: Math.PI * 2,
      duration: 8000,
      repeat: -1,
      onUpdate: () =>
        strips.forEach((strip, index) => {
          const share = index / (CURTAIN_STRIPS - 1);
          const push = 0.5 + 0.5 * Math.sin(wave.phase - share * 3);
          const reach = Math.sin(share * Math.PI) * CURTAIN_SWAY;
          strip.x = left + direction * push * reach;
        }),
    });
  }

  /** Copies a part of the room picture to a texture and edits it there. */
  private copyFromPicture(
    copy: string,
    key: string,
    area: { x: number; y: number; width: number; height: number },
    edit: (context: CanvasRenderingContext2D) => void,
  ) {
    const { textures } = this.scene;
    const picture = textures.get(key).getSourceImage() as HTMLImageElement;
    const scale = picture.width / PICTURE.width;
    if (textures.exists(copy)) textures.remove(copy);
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
    const [left, top] = place(x, y);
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
}

/** From pixels on the room picture to a place in the view. */
function place(x: number, y: number): [number, number] {
  return [x - PICTURE.width / 2, y - PICTURE.height / 2];
}
