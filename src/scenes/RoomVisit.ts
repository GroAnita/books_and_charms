import * as Phaser from "phaser";
import { projects, type ProjectId } from "../data/quests";
import { roomNames } from "../data/roomNames";
import { guardianOf, signs } from "../data/zodiac";
import type { Artwork } from "../services/artwork";
import { roomPictures } from "../systems/pictureSystem";
import { zodiacPictures, type Zodiac } from "../systems/zodiacSystem";
import type { GameState } from "../types/GameState";
import { FONT, GOLD, createButton } from "./buttons";
import { RoomLife } from "./RoomLife";
import { createEmptyRoom } from "./drawings";
import { createStorySeed } from "./storySeed";
import { createCover } from "./screen";

const FRAME = { x: 14, y: 300, width: 692, height: 520 };
const DRAWING = { x: 360, y: 560, width: 664, height: 492 };
/** Above the courtyard. */
const DEPTH = 2100;

/** A look around in a finished room, with everything that lives there. */
export class RoomVisit {
  private scene: Phaser.Scene;
  private artwork: Artwork;
  private screen: Phaser.GameObjects.Container | null = null;
  private life: RoomLife | null = null;

  constructor(scene: Phaser.Scene, artwork: Artwork) {
    this.scene = scene;
    this.artwork = artwork;
  }

  open(room: ProjectId, state: GameState, isParty = false) {
    this.close();
    const { scene } = this;
    // Covers the courtyard, so nothing behind the room can be pressed.
    const back = createCover(scene, 0x083c39);
    const frame = scene.add.graphics();
    const { x, y, width, height } = FRAME;
    frame.lineStyle(2, GOLD).strokeRoundedRect(x, y, width, height, 20);
    const lastStage = projects[room][projects[room].length - 1];
    const name = this.text(200, roomNames[room], 42).setColor("#ffe08a");
    const words = this.text(890, lastStage.doneText, 30).setFontStyle("italic");
    const button = createButton(scene, {
      x: 360,
      y: 1160,
      width: 380,
      height: 76,
      fontSize: 28,
      colour: 0x4b2a5c,
      label: "Go back",
      onPress: () => this.close(),
    });
    const screen = scene.add
      .container(0, 0, [back, frame, name, words, ...button.parts])
      .setDepth(DEPTH);
    this.screen = screen;
    const zodiac = room === "zodiac" ? state.zodiac : undefined;
    void this.show(screen, lastStage.after, zodiac, isParty);
  }

  private close() {
    this.life?.destroy();
    this.life = null;
    this.screen?.destroy();
    this.screen = null;
  }

  private async show(
    screen: Phaser.GameObjects.Container,
    picture: string,
    zodiac?: Zodiac,
    isParty = false,
  ) {
    const pictures = [
      ...roomPictures(picture),
      ...(zodiac ? zodiacPictures({ zodiac }) : []),
      ...(isParty ? signs.map(({ id }) => guardianOf(id)) : []),
    ];
    if (!this.artwork.isSettled(pictures)) {
      const waiting = this.draw(
        createEmptyRoom(this.scene, "Lighting the lamps…"),
      );
      screen.add(waiting);
      await this.artwork.ready(pictures);
      // The player could have left again.
      if (this.screen !== screen) return;
      waiting.destroy();
    }
    if (!this.scene.textures.exists(picture)) {
      screen.add(
        this.draw(
          createEmptyRoom(this.scene, "This room is still being drawn"),
        ),
      );
      return;
    }
    const drawing = this.draw(picture);
    screen.add(drawing);
    const seed = createStorySeed(this.scene, drawing);
    if (seed) screen.add(seed);
    this.life = RoomLife.create(this.scene, drawing, undefined, zodiac);
    if (this.life) screen.add(this.life.view);
    if (isParty) this.life?.gather(zodiac?.companion ?? null);
  }

  private draw(key: string) {
    const drawing = this.scene.add.image(DRAWING.x, DRAWING.y, key);
    return drawing.setScale(
      Math.min(DRAWING.width / drawing.width, DRAWING.height / drawing.height),
    );
  }

  private text(y: number, words: string, fontSize: number) {
    return this.scene.add
      .text(360, y, words, {
        fontFamily: FONT,
        fontSize,
        color: "#fffaef",
        align: "center",
        wordWrap: { width: 640 },
      })
      .setOrigin(0.5);
  }
}
