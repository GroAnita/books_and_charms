import type * as Phaser from "phaser";
import { pictureFile } from "../systems/pictureSystem";

/** How many pictures are fetched at the same time. */
const AT_ONCE = 6;

/**
 * Fetches pictures when they are needed. Those the player is waiting for go
 * first, and the others follow in the background. A picture that cannot be
 * fetched, or is not drawn yet, counts as settled without being there.
 */
export class Artwork {
  private load: (key: string) => Promise<void>;
  private settled = new Set<string>();
  private queue: string[] = [];
  private loading = new Set<string>();
  private listeners: { missing: Set<string>; done: () => void }[] = [];

  constructor(load: (key: string) => Promise<void>) {
    this.load = load;
  }

  /** True when there is nothing left to wait for. */
  isSettled(keys: string[]): boolean {
    return keys.every((key) => this.settled.has(key));
  }

  /** Fetches these before anything else. Resolves when all are settled. */
  ready(keys: string[]): Promise<void> {
    const missing = new Set(keys.filter((key) => !this.settled.has(key)));
    if (missing.size === 0) return Promise.resolve();
    const urgent = [...missing].filter((key) => !this.loading.has(key));
    this.queue = [
      ...urgent,
      ...this.queue.filter((key) => !missing.has(key)),
    ];
    const done = new Promise<void>((resolve) => {
      this.listeners.push({ missing, done: resolve });
    });
    this.fetchNext();
    return done;
  }

  /** Fetches these in the background, in place of what was still waiting. */
  prepare(keys: string[]) {
    const wanted = this.listeners.flatMap(({ missing }) => [...missing]);
    this.queue = [...new Set([...wanted, ...keys])].filter(
      (key) => !this.settled.has(key) && !this.loading.has(key),
    );
    this.fetchNext();
  }

  private fetchNext() {
    while (this.loading.size < AT_ONCE) {
      const key = this.queue.shift();
      if (key === undefined) return;
      this.loading.add(key);
      void this.fetch(key);
    }
  }

  private async fetch(key: string) {
    // Phones lose their connection now and then, so try twice.
    await this.load(key)
      .catch(() => this.load(key))
      .catch(() => {});
    this.loading.delete(key);
    this.settled.add(key);
    this.listeners = this.listeners.filter(({ missing, done }) => {
      missing.delete(key);
      if (missing.size === 0) done();
      return missing.size > 0;
    });
    this.fetchNext();
  }
}

/** Puts pictures among the game's textures, under the names they are used by. */
export function loadInto(textures: Phaser.Textures.TextureManager) {
  return async (key: string) => {
    const picture = new Image();
    picture.src = pictureFile(key);
    await picture.decode();
    if (!textures.exists(key)) textures.addImage(key, picture);
  };
}
