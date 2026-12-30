import { describe, expect, it } from "vitest";
import { projects } from "../data/quests";
import { chainOf, madeFrom, sourceOf } from "./chainSystem";

describe("chainOf", () => {
  it("lists the whole chain from any piece in it", () => {
    const chain = chainOf("spellbook").map(({ id }) => id);
    expect(chain).toEqual([
      "parchment",
      "written-spell",
      "spell-scroll",
      "scroll-bundle",
      "spellbook",
      "spellbook-stack",
      "grimoire",
      "ancient-book",
    ]);
    expect(chainOf("parchment").map(({ id }) => id)).toEqual(chain);
    expect(chainOf("ancient-book").map(({ id }) => id)).toEqual(chain);
  });
});

describe("madeFrom", () => {
  it("finds the piece to merge, and none for the first level", () => {
    expect(madeFrom("spellbook")?.id).toBe("scroll-bundle");
    expect(madeFrom("parchment")).toBeUndefined();
  });
});

describe("sourceOf", () => {
  it("finds the generator of a whole chain", () => {
    expect(sourceOf("spellbook")?.id).toBe("school-satchel");
  });

  it("finds the generator of a surprise", () => {
    expect(sourceOf("button-jar")?.id).toBe("sewing-basket");
  });

  it("knows where everything a task asks for comes from", () => {
    const wanted = Object.values(projects)
      .flat()
      .flatMap(({ tasks }) => tasks.flatMap(({ needs }) => needs));
    for (const { itemId } of wanted) {
      expect(sourceOf(itemId), itemId).toBeDefined();
    }
  });
});
