import { describe, expect, it } from "vitest";
import { getItem } from "../data/items";
import {
  bringWater,
  clearPath,
  clearYard,
  fillShelf,
  mendFloor,
  placeChair,
  projects,
  quests,
  repairShelf,
  rollOutRug,
  welcomeCat,
  rooms,
  type ProjectId,
  type Quest,
} from "../data/quests";
import { newGame } from "./bingoSystem";
import {
  bringGenerators,
  cluesFound,
  completeTask,
  currentQuest,
  currentTasks,
  isMeetingDue,
  isHalfway,
  newAcquaintance,
  pagesFound,
  startNextProject,
  talesFound,
  taskNeeds,
} from "./questSystem";

const SHELF_DONE = [repairShelf.id, fillShelf.id];
const CORNER_DONE = projects.corner.map(({ id }) => id);
const ROOMS_DONE = rooms.flatMap((room) => projects[room].map(({ id }) => id));
const GARDEN_DONE = projects.garden.map(({ id }) => id);

const ready = newGame(["plank", "twig", "hammer", "plank", "plank", null]);

describe("currentQuest", () => {
  it("moves on as quests are finished and stays on the last one", () => {
    const at = (...completedQuests: string[]) =>
      currentQuest({ project: "shelf", completedQuests });
    expect(at()).toBe(repairShelf);
    expect(at(repairShelf.id)).toBe(fillShelf);
    expect(at(...SHELF_DONE)).toBe(fillShelf);
  });
});

describe("taskNeeds", () => {
  it("counts materials on the board, up to the amount needed", () => {
    const task = {
      id: "t",
      needs: [
        { itemId: "plank", count: 2 },
        { itemId: "hammer", count: 1 },
      ],
    };
    expect(taskNeeds(["plank", "plank", "plank"], task)).toEqual([
      { itemId: "plank", have: 2, count: 2 },
      { itemId: "hammer", have: 0, count: 1 },
    ]);
  });
});

describe("completeTask", () => {
  const [first, second, third] = repairShelf.tasks.map(({ id }) => id);

  it("takes only its own materials, once, in any order", () => {
    const result = completeTask(ready, third);
    expect(result?.usedCells).toEqual([0, 3]);
    expect(result?.finished).toBeNull();
    expect(result?.state).toEqual({
      ...ready,
      board: [null, "twig", "hammer", null, "plank", null],
      completedTasks: [third],
    });
    expect(currentTasks(result!.state).map(({ id }) => id)).toEqual([
      first,
      second,
    ]);
    expect(completeTask(result!.state, third)).toBeNull();
  });

  it("finishes the stage with its last task", () => {
    const state = { ...ready, completedTasks: [first, third] };
    const result = completeTask(state, second);
    expect(result?.finished).toBe(repairShelf);
    expect(result?.state.completedQuests).toEqual([repairShelf.id]);
    expect(result?.state.completedTasks).toEqual([]);
    expect(currentTasks(result!.state)).toEqual(fillShelf.tasks);
  });

  it("gives energy when the shelf is full, and has no more tasks", () => {
    const [last, ...others] = fillShelf.tasks;
    const result = completeTask(
      {
        ...newGame(["book"]),
        completedQuests: [repairShelf.id],
        completedTasks: others.map(({ id }) => id),
      },
      last.id,
    );
    expect(result?.state.energy.amount).toBe(110);
    expect(currentTasks(result!.state)).toEqual([]);
  });

  it("takes nothing when a material is missing or the task is not current", () => {
    const state = newGame(["plank", "book"]);
    expect(completeTask(state, third)).toBeNull();
    expect(completeTask(state, fillShelf.tasks[0].id)).toBeNull();
    expect(state.board).toEqual(["plank", "book"]);
  });
});

describe("startNextProject", () => {
  const shelfDone = { ...newGame(["twig", null]), completedQuests: SHELF_DONE };

  it("opens the reading corner after the first full shelf", () => {
    const next = startNextProject(shelfDone);
    expect(next.project).toBe("corner");
    expect(currentQuest(next)).toBe(mendFloor);
  });

  it("opens the garden after the next full shelf", () => {
    const next = startNextProject({
      ...shelfDone,
      completedQuests: [...CORNER_DONE, ...SHELF_DONE],
    });
    expect(next.project).toBe("garden");
    expect(currentQuest(next)).toBe(clearPath);
    expect(next.completedQuests).toEqual(CORNER_DONE);
  });

  it("opens the dragon yard after the garden and another shelf", () => {
    const next = startNextProject({
      ...shelfDone,
      completedQuests: [...CORNER_DONE, ...GARDEN_DONE, ...SHELF_DONE],
    });
    expect(next.project).toBe("yard");
    expect(currentQuest(next)).toBe(clearYard);
  });

  it("opens the academy after the yard and another shelf", () => {
    const yardDone = projects.yard.map(({ id }) => id);
    const next = startNextProject({
      ...shelfDone,
      completedQuests: [
        ...CORNER_DONE,
        ...GARDEN_DONE,
        ...yardDone,
        ...SHELF_DONE,
      ],
    });
    expect(next.project).toBe("academy");
    expect(currentQuest(next)).toBe(projects.academy[0]);
  });

  it.each([
    ["conservatory", ["conservatory", "observatory", "archives", "story", "zodiac"]],
    ["observatory", ["observatory", "archives", "story", "zodiac"]],
    ["archives", ["archives", "story", "zodiac"]],
    ["story", ["story", "zodiac"]],
    ["zodiac", ["zodiac"]],
  ] as const)("opens the %s after the room before it and a shelf", (room, left) => {
    const last = left.flatMap((name) => projects[name].map(({ id }) => id));
    const next = startNextProject({
      ...shelfDone,
      completedQuests: [
        ...ROOMS_DONE.filter((id) => !last.includes(id)),
        ...SHELF_DONE,
      ],
    });
    expect(next.project).toBe(room);
  });

  it("brings a new shelf when every room was finished before", () => {
    const next = startNextProject({
      ...shelfDone,
      completedQuests: [...ROOMS_DONE, ...SHELF_DONE],
    });
    expect(next.project).toBe("shelf");
    expect(currentQuest(next)).toBe(repairShelf);
    expect(next.completedQuests).toEqual(ROOMS_DONE);
  });

  it("tidies the garden's pieces away when leaving it", () => {
    const next = startNextProject({
      ...newGame(["flower-cart", "petal", "caterpillar", "seed", "plank"]),
      project: "garden",
      completedQuests: [...CORNER_DONE, ...GARDEN_DONE],
    });
    expect(next.project).toBe("shelf");
    expect(next.board).toEqual([null, null, null, null, "plank"]);
  });

  it("tidies only the corner's pieces away when leaving it", () => {
    const next = startNextProject({
      ...newGame(["twig", "candlemaker-box", "thread", "toolbox", "lantern", null]),
      project: "corner",
      completedQuests: CORNER_DONE,
    });
    expect(next.project).toBe("shelf");
    expect(next.board).toEqual(["twig", null, null, "toolbox", null, null]);
    expect(currentQuest(next)).toBe(repairShelf);
  });

  it("does not move on from an unfinished project", () => {
    const state = { ...shelfDone, completedQuests: [repairShelf.id] };
    expect(startNextProject(state)).toBe(state);
  });
});

describe("bringGenerators", () => {
  const corner = (board: (string | null)[], ...completedQuests: string[]) => ({
    ...newGame(board),
    project: "corner" as const,
    completedQuests,
  });

  it("brings each generator with the stage that needs it", () => {
    expect(bringGenerators(corner([null, null]))).toBeNull();
    const rug = bringGenerators(corner(["twig", null, null], mendFloor.id));
    expect(rug?.state.board).toEqual(["twig", null, "sewing-basket"]);
    expect(rug?.cells).toEqual([2]);
    expect(bringGenerators(rug!.state)).toBeNull();
    const chair = corner(rug!.state.board, mendFloor.id, rollOutRug.id);
    expect(bringGenerators(chair)?.state.board).toEqual([
      "twig",
      "furniture-crate",
      "sewing-basket",
    ]);
  });

  it("waits when the board is full, and brings nothing for a shelf", () => {
    expect(bringGenerators(corner(["twig"], mendFloor.id))).toBeNull();
    expect(bringGenerators(newGame([null, null]))).toBeNull();
  });
});

describe("finishing a room's stages", () => {
  /** A room with only the last task of this stage left. */
  const lastTask = (
    quest: Quest,
    extra: string[] = [],
    project: ProjectId = "corner",
  ) => {
    const stages = projects[project];
    const task = quest.tasks[quest.tasks.length - 1];
    const pieces = task.needs.flatMap(({ itemId, count }) =>
      Array<string>(count).fill(itemId),
    );
    const state = {
      ...newGame([...pieces, ...extra]),
      project,
      completedQuests: stages.slice(0, stages.indexOf(quest)).map((q) => q.id),
      completedTasks: quest.tasks.slice(0, -1).map(({ id }) => id),
    };
    return completeTask(state, task.id);
  };

  it("tidies the crate and spare chair pieces away", () => {
    const extra = ["furniture-crate", "chair-frame", "twig"];
    const result = lastTask(placeChair, extra);
    expect(result?.usedCells).toEqual([0]);
    expect(result?.state.board).toEqual([null, null, null, "twig"]);
  });

  it("tidies the wheelbarrow and spare stones away", () => {
    const extra = ["wheelbarrow", "pebble", "rain-barrel"];
    const result = lastTask(bringWater, extra, "garden");
    expect(result?.state.board).toEqual([null, null, null, "rain-barrel"]);
  });

  it.each([
    ["corner", 10, 20],
    ["garden", 10, 20],
    ["yard", 10, 20],
    ["academy", 20, 40],
    ["conservatory", 20, 60],
    ["observatory", 20, 60],
    ["archives", 20, 60],
    ["story", 20, 60],
    ["zodiac", 20, 60],
  ] as const)("gives the same energy for each %s stage, and more for the last", (room, energy, last) => {
    const gained = projects[room].map(
      (quest) =>
        lastTask(quest, [], room)!.state.energy.amount - 100,
    );
    const early = Array(gained.length - 1).fill(energy);
    expect(gained).toEqual([...early, last]);
  });

  it("has no more tasks after the last stage", () => {
    expect(currentTasks(lastTask(welcomeCat)!.state)).toEqual([]);
  });

  it.each([
    ["corner", 200],
    ["garden", 400],
    ["yard", 500],
    ["academy", 2200],
    ["conservatory", 3176],
    ["observatory", 3408],
    ["archives", 3614],
    ["story", 3710],
    ["zodiac", 5912],
  ] as const)("takes the right number of taps in the %s", (room, expected) => {
    const taps = projects[room]
      .flatMap(({ tasks }) => tasks.flatMap(({ needs }) => needs))
      .reduce((sum, need) => {
        return sum + need.count * 2 ** (getItem(need.itemId).level - 1);
      }, 0);
    expect(taps).toBe(expected);
  });

  it("can make everything a stage asks for with the generators in the room", () => {
    for (const room of rooms) {
      const made = new Set(["twig", "mallet", "page"]);
      for (const { tasks, brings = [], tidies = [] } of projects[room]) {
        for (const id of brings) {
          const { produces, surprise } = getItem(id);
          for (const item of [produces, surprise]) if (item) made.add(item);
        }
        const makes = (id: string) =>
          [...made].some((first) => {
            let next: string | null = first;
            while (next && next !== id) next = getItem(next).mergesInto;
            return next === id;
          });
        for (const { itemId } of tasks.flatMap(({ needs }) => needs)) {
          expect(makes(itemId), itemId).toBe(true);
        }
        for (const id of tidies) made.delete(id);
      }
    }
  });
});

it("gives every task its own id", () => {
  const ids = quests.flatMap(({ tasks }) => tasks.map(({ id }) => id));
  expect(new Set(ids).size).toBe(ids.length);
});

it("starts each quest with the drawing the one before it ended on", () => {
  for (const list of Object.values(projects)) {
    const starts = list.slice(1).map(({ before }) => before);
    expect(starts).toEqual(list.slice(0, -1).map(({ after }) => after));
  }
});

it("only has quests that ask for known items", () => {
  for (const { tasks, brings = [] } of quests) {
    const needed = tasks.flatMap(({ needs }) => needs.map((n) => n.itemId));
    for (const id of [...needed, ...brings]) {
      expect(() => getItem(id)).not.toThrow();
    }
  }
});

describe("the unfinished story", () => {
  const { story } = projects;

  it("gives a page in every stage, and no clues", () => {
    const completedQuests = story.map(({ id }) => id);
    expect(pagesFound({ completedQuests })).toEqual(story);
    expect(cluesFound({ completedQuests })).toEqual([]);
    expect(pagesFound({ completedQuests: [] })).toEqual([]);
  });

  it("begins with the first meeting, once", () => {
    const due = (project: ProjectId, metShopkeeper: boolean) =>
      isMeetingDue({ project, metShopkeeper });
    expect(due("story", false)).toBe(true);
    expect(due("story", true)).toBe(false);
    expect(due("archives", false)).toBe(false);
  });

  it("sends each old friend home after its last stage, with its pieces", () => {
    const visits = [
      ["sewing-basket", "cushion", 2, 3],
      ["flower-cart", "rose-arch", 3, 4],
      ["hay-barrel", "nest", 4, 5],
      ["wandmaker-box", "moonstone-wand", 5, 6],
      ["bulb-basket", "moon-orchid", 6, 7],
      ["star-bucket", "star-fountain", 7, 8],
    ] as const;
    for (const [generator, piece, from, to] of visits) {
      expect(story[from - 1].brings).toContain(generator);
      expect(story[to - 1].tidies).toContain(generator);
      expect(story[to - 1].tidies).toContain(piece);
    }
    const gone = visits.map(([generator]) => generator as string);
    const stays = story.flatMap(({ brings = [] }) => brings);
    expect(stays.filter((id) => !gone.includes(id))).toEqual([
      "ribbon-drawer",
      "tea-cupboard",
      "paper-stack",
      "type-case",
      "feather-basket",
    ]);
  });
});

describe("the zodiac sanctuary", () => {
  const { zodiac } = projects;

  it("has 24 tasks and a star tale in every stage", () => {
    const completedQuests = zodiac.map(({ id }) => id);
    expect(zodiac.map(({ tasks }) => tasks.length)).toEqual(Array(6).fill(24));
    expect(talesFound({ completedQuests })).toEqual(zodiac);
    expect(pagesFound({ completedQuests })).toEqual([]);
    expect(cluesFound({ completedQuests })).toEqual([]);
  });

  it("gives a present once, when half of the tasks are done", () => {
    const [quest] = zodiac;
    const finish = (index: number) => {
      const { id, needs } = quest.tasks[index];
      const board = needs.flatMap(({ itemId, count }) =>
        Array<string>(count).fill(itemId),
      );
      const completedTasks = quest.tasks.slice(0, index).map((task) => task.id);
      return completeTask(
        { ...newGame(board), project: "zodiac", completedTasks },
        id,
      )!;
    };
    expect(finish(11).halfway).toBe(quest);
    expect(finish(11).state.energy.amount).toBe(120);
    expect(finish(10).halfway).toBeUndefined();
    expect(finish(12).state.energy.amount).toBe(100);
    expect(isHalfway(repairShelf, 2)).toBe(false);
  });

  it("introduces Selene at the start, and Orion in the second stage", () => {
    const at = (done: number) =>
      newAcquaintance({
        project: "zodiac",
        completedQuests: zodiac.slice(0, done).map(({ id }) => id),
      })?.asker;
    expect([0, 1, 2, 3, 4, 5].map(at)).toEqual([
      "selene",
      "orion",
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
  });

  it("has smaller tasks beside each piece of level ten", () => {
    for (const { tasks } of zodiac) {
      const big = tasks.findIndex(({ needs }) =>
        needs.some(({ itemId }) => getItem(itemId).level === 10),
      );
      if (big >= 0) expect(big).toBe(17);
    }
  });
});

describe("newAcquaintance", () => {
  const academy = projects.academy;
  const after = (stages: number) =>
    newAcquaintance({
      project: "academy",
      completedQuests: academy.slice(0, stages).map(({ id }) => id),
    });

  it("introduces each teacher before the first stage they ask for", () => {
    expect(after(2)?.asker).toBe("witch");
    expect(after(3)?.asker).toBe("warlock");
  });

  it("remembers the teachers in later rooms", () => {
    const met = [...academy, projects.conservatory[0]].map(({ id }) => id);
    const state = { project: "conservatory", completedQuests: met } as const;
    expect(currentQuest(state).asker).toBe("witch");
    expect(newAcquaintance(state)).toBeNull();
  });

  it("does not introduce anyone twice, or the cats", () => {
    for (const stages of [0, 1, 4, 5, 6, 7, 8, 9]) {
      expect(after(stages)).toBeNull();
    }
  });
});

describe("cluesFound", () => {
  it("keeps the clues of finished stages, in order", () => {
    const [first, second] = projects.conservatory;
    expect(cluesFound({ completedQuests: [] })).toEqual([]);
    expect(cluesFound({ completedQuests: [second.id, first.id] })).toEqual([
      first,
      second,
    ]);
  });

  it.each(["conservatory", "observatory", "archives"] as const)(
    "has a clue in every stage of the %s",
    (room) => {
      expect(projects[room].every(({ clue }) => clue)).toBe(true);
    },
  );
});
