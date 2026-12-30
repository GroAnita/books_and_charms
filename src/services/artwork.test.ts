import { expect, test } from "vitest";
import { Artwork } from "./artwork";

/** Artwork whose pictures arrive when the test says so. */
function setUp() {
  const asked: string[] = [];
  const answers = new Map<string, { arrive: () => void; fail: () => void }>();
  const artwork = new Artwork((key) => {
    asked.push(key);
    return new Promise((resolve, reject) => {
      answers.set(key, { arrive: resolve, fail: () => reject(new Error()) });
    });
  });
  const settle = async (key: string, how: "arrive" | "fail" = "arrive") => {
    answers.get(key)?.[how]();
    await new Promise((resolve) => setTimeout(resolve));
  };
  return { artwork, asked, settle };
}

const many = Array.from({ length: 9 }, (_, index) => `later-${index}`);

test("what the player waits for goes before the rest", async () => {
  const { artwork, asked, settle } = setUp();
  artwork.prepare(many);
  expect(asked).toEqual(many.slice(0, 6));
  void artwork.ready(["now"]);
  await settle("later-0");
  expect(asked[6]).toBe("now");
});

test("resolves when the last picture has arrived", async () => {
  const { artwork, asked, settle } = setUp();
  let isReady = false;
  void artwork.ready(["a", "b"]).then(() => (isReady = true));
  await settle("a");
  expect(isReady).toBe(false);
  await settle("b");
  expect(isReady).toBe(true);
  expect(artwork.isSettled(["a", "b"])).toBe(true);
  await artwork.ready(["a"]);
  expect(asked).toEqual(["a", "b"]);
});

test("new plans never drop what the player waits for", async () => {
  const { artwork, asked, settle } = setUp();
  artwork.prepare(many.slice(0, 6));
  void artwork.ready(["now"]);
  artwork.prepare(["other"]);
  await settle("later-0");
  await settle("later-1");
  expect(asked.slice(6)).toEqual(["now", "other"]);
});

test("tries a missing picture twice, then goes on without it", async () => {
  const { artwork, asked, settle } = setUp();
  const ready = artwork.ready(["gone"]);
  await settle("gone", "fail");
  expect(artwork.isSettled(["gone"])).toBe(false);
  await settle("gone", "fail");
  await ready;
  expect(asked).toEqual(["gone", "gone"]);
});
