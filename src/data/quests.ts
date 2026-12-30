/** One card above the board. */
export interface Task {
  /** Saved while the stage is being played, so keep it unique. */
  id: string;
  needs: { itemId: string; count: number }[];
}

/** Who can ask for things. Portraits are in public/assets/portraits/. */
export const askers = [
  "mons",
  "odin",
  "comfort-reader",
  "dragon-reader",
  "witch",
  "warlock",
] as const;

/** One stage of a project. Its drawing changes when every task is done. */
export interface Quest {
  id: string;
  title: string;
  /** Whose portrait is beside the cards. */
  asker: (typeof askers)[number];
  /** What the asker says once the stage is done. */
  doneText: string;
  /** Said instead, when the text above does not suit the asker. */
  thanks?: string;
  tasks: Task[];
  /** Energy the player gets for finishing the stage. */
  energy?: number;
  /** Furniture drawings, named after files in public/assets/furniture/. */
  before: string;
  after: string;
  /** Generators that arrive on the board with this stage. */
  brings?: string[];
  /** Items nobody needs after this stage, so they leave the board. */
  tidies?: string[];
}

/** Numbers the tasks, from lists like { plank: 2, hammer: 1 }. */
function tasks(stage: string, ...lists: Record<string, number>[]): Task[] {
  return lists.map((list, index) => ({
    id: `${stage}-${index + 1}`,
    needs: Object.entries(list).map(([itemId, count]) => ({ itemId, count })),
  }));
}

export const repairShelf: Quest = {
  id: "repair-bookshelf",
  title: "Repair the bookshelf",
  asker: "mons",
  doneText: "The bookshelf is good as new!",
  tasks: tasks("repair", { plank: 1 }, { hammer: 1 }, { plank: 2 }),
  before: "shelf-broken",
  after: "shelf-repaired",
};

export const fillShelf: Quest = {
  id: "fill-bookshelf",
  title: "Fill the bookshelf",
  asker: "comfort-reader",
  doneText: "Every shelf is full of stories!",
  tasks: tasks("fill", { book: 1 }, { booklet: 2 }, { "book-stack": 1 }),
  energy: 10,
  before: "shelf-repaired",
  after: "shelf-full",
};

// The corner takes 200 generator taps in all, which a test keeps an eye on.

export const mendFloor: Quest = {
  id: "corner-floor",
  title: "Mend the floor",
  asker: "mons",
  doneText: "Not a creak to be heard!",
  tasks: tasks(
    "floor",
    { plank: 2 },
    { "plank-stack": 1 },
    { plank: 2, "tool-kit": 1 },
    { "plank-stack": 1, "tool-kit": 1 },
  ),
  energy: 10,
  before: "corner-empty",
  after: "corner-floor",
};

export const rollOutRug: Quest = {
  id: "corner-rug",
  title: "Roll out the rug",
  asker: "comfort-reader",
  doneText: "So soft under your feet!",
  tasks: tasks(
    "rug",
    { "needle-and-thread": 2 },
    { fabric: 1 },
    { "needle-and-thread": 1, "button-pile": 1 },
    { thread: 1, fabric: 1 },
  ),
  energy: 10,
  before: "corner-floor",
  after: "corner-rug",
  brings: ["sewing-basket"],
};

export const placeChair: Quest = {
  id: "corner-chair",
  title: "Find a place to sit",
  asker: "mons",
  doneText: "What a lovely place to sit!",
  tasks: tasks(
    "chair",
    { plank: 1, hammer: 1 },
    { "plank-stack": 1 },
    { "tool-kit": 1 },
    { fabric: 1, "button-pile": 1 },
    { armchair: 1 },
  ),
  energy: 10,
  before: "corner-rug",
  after: "corner-chair",
  brings: ["furniture-crate"],
  tidies: ["furniture-crate", "chair-frame", "padded-chair", "armchair"],
};

export const lightCorner: Quest = {
  id: "corner-light",
  title: "Bring light and stories",
  asker: "dragon-reader",
  doneText: "Just right for reading at night!",
  tasks: tasks(
    "light",
    { candle: 2 },
    { "book-stack": 1 },
    { lantern: 1 },
    { "mushroom-lamp": 1 },
    { "book-stack": 1 },
  ),
  energy: 10,
  before: "corner-chair",
  after: "corner-lamp",
  brings: ["candlemaker-box"],
};

export const makeCosy: Quest = {
  id: "corner-cosy",
  title: "Make the corner cosy",
  asker: "comfort-reader",
  doneText: "Now you will never want to leave!",
  tasks: tasks(
    "cosy",
    { "small-plant": 1 },
    { cushion: 1 },
    { "button-jar": 1 },
    { "large-potted-plant": 1 },
    { cushion: 1 },
  ),
  energy: 10,
  before: "corner-lamp",
  after: "corner-finished",
  brings: ["gardening-basket"],
};

export const welcomeCat: Quest = {
  id: "corner-cat",
  title: "A cat moves in",
  asker: "odin",
  doneText: "Your reading corner is ready!",
  tasks: tasks(
    "cat",
    { "needle-and-thread": 1 },
    { book: 1, candle: 1 },
    { sprout: 1, lantern: 1 },
  ),
  energy: 20,
  before: "corner-finished",
  after: "corner-cat",
};

// The garden takes 400 generator taps. The plan for it is in GARDEN.md.

export const clearPath: Quest = {
  id: "garden-path",
  title: "Clear the path",
  asker: "mons",
  doneText: "At last, a warm stone to nap on!",
  tasks: tasks(
    "path",
    { stone: 2, hammer: 1 },
    { "paving-stone": 2 },
    { "stone-path": 1 },
    { "paving-stone": 1, "tool-kit": 1 },
    { "stone-path": 1, "tool-kit": 1 },
    { "garden-wall": 1 },
  ),
  energy: 10,
  before: "garden-overgrown",
  after: "garden-path",
  brings: ["wheelbarrow"],
};

export const bringWater: Quest = {
  id: "garden-water",
  title: "Bring back the water",
  asker: "odin",
  doneText: "I only want to look at the fish.",
  tasks: tasks(
    "water",
    { "rain-jar": 2 },
    { "paving-stone": 1, "tool-kit": 1 },
    { "watering-can": 2 },
    { "bird-bath": 1 },
    { "stone-path": 1, "tool-kit": 1 },
    { fountain: 1 },
  ),
  energy: 10,
  before: "garden-path",
  after: "garden-water",
  brings: ["rain-barrel"],
  tidies: [
    "wheelbarrow",
    "pebble",
    "stone",
    "paving-stone",
    "stone-path",
    "garden-wall",
  ],
};

export const growRoses: Quest = {
  id: "garden-roses",
  title: "Grow the rose arch",
  asker: "comfort-reader",
  doneText: "It smells like a happy ending!",
  tasks: tasks(
    "roses",
    { blossom: 2 },
    { plank: 2 },
    { "rose-bunch": 1, "watering-can": 1 },
    { "plank-stack": 1, hammer: 1 },
    { "rose-garland": 1 },
    { "bird-bath": 1, "rose-bunch": 1 },
    { "rose-arch": 1 },
  ),
  energy: 10,
  before: "garden-water",
  after: "garden-roses",
  brings: ["flower-cart"],
};

export const fillBeds: Quest = {
  id: "garden-flowers",
  title: "Fill the flower beds",
  asker: "comfort-reader",
  doneText: "Even the butterflies came back!",
  tasks: tasks(
    "flowers",
    { sprout: 2 },
    { "small-plant": 1, "rain-jar": 1 },
    { butterfly: 1 },
    { "large-potted-plant": 1 },
    { "small-plant": 2, "watering-can": 1 },
    { "rose-garland": 1 },
    { "butterfly-house": 1 },
    { "large-potted-plant": 1, butterfly: 1 },
  ),
  energy: 10,
  before: "garden-roses",
  after: "garden-flowers",
  brings: ["gardening-basket"],
};

export const lightGarden: Quest = {
  id: "garden-lights",
  title: "Light the garden",
  asker: "dragon-reader",
  doneText: "Now we can read until midnight!",
  tasks: tasks(
    "lights",
    { candle: 2 },
    { "plank-stack": 1, hammer: 1 },
    { lantern: 2 },
    { "mushroom-lamp": 1 },
    { "rose-garland": 1, candle: 1 },
    { lantern: 1, "tool-kit": 1 },
    { "book-stack": 1 },
    { "mushroom-lamp": 1, "plank-stack": 1 },
  ),
  energy: 10,
  before: "garden-flowers",
  after: "garden-lights",
  brings: ["candlemaker-box"],
};

export const plantSeed: Quest = {
  id: "garden-seed",
  title: "Plant the Story Seed",
  asker: "odin",
  doneText: "The first Story Seed is planted!",
  thanks: "I found it between two pages.",
  tasks: tasks(
    "seed",
    { book: 1, candle: 1 },
    { butterfly: 1, "rose-bunch": 1 },
    { "watering-can": 1, sprout: 1 },
    { "large-potted-plant": 1, butterfly: 1 },
    { "book-stack": 1, lantern: 1 },
    { "rose-garland": 1, "rain-jar": 1 },
    { "bird-bath": 1, "rose-garland": 1 },
    { "large-potted-plant": 2 },
  ),
  energy: 20,
  before: "garden-lights",
  after: "garden-seed",
};

// The dragon yard takes 500 generator taps. The plan for it is in DRAGONS.md.

export const clearYard: Quest = {
  id: "yard-clean",
  title: "Clear the yard",
  asker: "mons",
  doneText: "Sunny stones and no brambles. Approved.",
  tasks: tasks(
    "yard-clear",
    { hammer: 1, plank: 1 },
    { "small-hoop": 2 },
    { "plank-stack": 1 },
    { "tool-kit": 1, rope: 2 },
    { "training-hoop": 1, plank: 1 },
    { "plank-stack": 1, "tool-kit": 1 },
    { "training-hoop": 1, "plank-stack": 1 },
  ),
  energy: 10,
  before: "yard-overgrown",
  after: "yard-clean",
  brings: ["rope-crate"],
};

export const buildNests: Quest = {
  id: "yard-nests",
  title: "Build the nests",
  asker: "comfort-reader",
  doneText: "Look, somebody left two eggs!",
  tasks: tasks(
    "yard-nests",
    { "straw-bundle": 2 },
    { nest: 1 },
    { nest: 1, plank: 1 },
    { "cushioned-nest": 1 },
    { "plank-stack": 1, hammer: 1 },
    { "cushioned-nest": 1, "straw-bundle": 1 },
    { "royal-dragon-nest": 1 },
  ),
  energy: 10,
  before: "yard-clean",
  after: "yard-nests",
  brings: ["hay-barrel"],
};

export const fillStore: Quest = {
  id: "yard-food",
  title: "Fill the food store",
  asker: "odin",
  doneText: "I tasted everything, to be safe.",
  tasks: tasks(
    "yard-food",
    { "berry-handful": 2 },
    { "food-bowl": 1 },
    { "food-bowl": 1, plank: 1 },
    { "treat-basket": 1 },
    { "food-bowl": 2 },
    { "treat-basket": 1, nest: 1 },
    { "dragon-feast": 1 },
  ),
  energy: 10,
  before: "yard-nests",
  after: "yard-food",
  brings: ["fruit-basket"],
};

export const buildCourse: Quest = {
  id: "yard-course",
  title: "Build the training course",
  asker: "dragon-reader",
  doneText: "I would try it myself, if I had wings!",
  tasks: tasks(
    "yard-course",
    { "small-hoop": 2 },
    { "training-hoop": 1 },
    { "plank-stack": 1, hammer: 1 },
    { "training-obstacle": 1 },
    { "training-hoop": 1, nest: 1 },
    { "training-obstacle": 1, "tool-kit": 1 },
    { "treat-basket": 1, "training-hoop": 1 },
    { "training-course": 1 },
  ),
  energy: 10,
  before: "yard-food",
  after: "yard-course",
};

export const openLibrary: Quest = {
  id: "yard-library",
  title: "Open the dragon library",
  asker: "dragon-reader",
  doneText: "Chapter one: never wake a sleeping dragon.",
  tasks: tasks(
    "yard-library",
    { scroll: 2 },
    { "training-notes": 1 },
    { "plank-stack": 1, hammer: 1 },
    { "training-notes": 1, book: 1 },
    { "dragon-handbook": 1 },
    { "book-stack": 1 },
    { "dragon-handbook": 1, "training-notes": 1 },
    { "dragon-encyclopedia": 1 },
  ),
  energy: 10,
  before: "yard-course",
  after: "yard-library",
  brings: ["book-pile"],
};

export const makeCave: Quest = {
  id: "yard-cave",
  title: "Make a cosy cave",
  asker: "comfort-reader",
  doneText: "The crystals glow like a night light!",
  tasks: tasks(
    "yard-cave",
    { "small-crystal": 2 },
    { "dragon-cushion": 2 },
    { crystal: 1 },
    { blanket: 1 },
    { blanket: 1, crystal: 1 },
    { "crystal-cluster": 1 },
    { "dragon-bed": 1 },
    { "dragon-bed": 1, "small-crystal": 1 },
    { "enchanted-crystal": 1 },
    { "luxury-dragon-bed": 1 },
  ),
  energy: 10,
  before: "yard-library",
  after: "yard-cave",
  brings: ["mossy-rocks", "linen-chest"],
};

export const welcomeDragons: Quest = {
  id: "yard-dragons",
  title: "Welcome the baby dragons",
  asker: "odin",
  doneText: "The baby dragons are here!",
  thanks: "They hatched! Mons is pretending not to care.",
  tasks: tasks(
    "yard-dragons",
    { "food-bowl": 1 },
    { nest: 1, "dragon-cushion": 1 },
    { crystal: 1, blanket: 1 },
    { "treat-basket": 1, "training-hoop": 1 },
    { "dragon-handbook": 1, crystal: 1 },
    { "cushioned-nest": 1, blanket: 1 },
    { "dragon-bed": 1, "food-bowl": 1 },
    { "dragon-feast": 1 },
    { "royal-dragon-nest": 1 },
  ),
  energy: 20,
  before: "yard-cave",
  after: "yard-dragons",
};

// The academy: eight-step chains, and much longer than the other rooms. The
// plan is in ACADEMY.md.

export const hangBrooms: Quest = {
  id: "academy-brooms",
  title: "Hang up the brooms",
  asker: "mons",
  doneText: "No parking on my tail, please.",
  tasks: tasks(
    "academy-brooms",
    { "broom-straw-bundle": 2 },
    { plank: 1, hammer: 1 },
    { "broom-head": 1 },
    { "plank-stack": 1 },
    { "simple-broom": 1 },
    { "broom-head": 1, "tool-kit": 1 },
    { "ribbon-broom": 1 },
    { "simple-broom": 1, "plank-stack": 1 },
    { "flying-broom": 1 },
    { "ribbon-broom": 1, hammer: 1 },
    { "simple-broom": 1, "broom-head": 1 },
    { "moonrider-broom": 1 },
  ),
  energy: 20,
  before: "academy-abandoned",
  after: "academy-brooms",
  brings: ["broom-cupboard"],
};

export const mendLibrary: Quest = {
  id: "academy-library",
  title: "Mend the spellbook library",
  asker: "dragon-reader",
  doneText: "The books whisper. I whispered back.",
  tasks: tasks(
    "academy-library",
    { "written-spell": 2 },
    { "spell-scroll": 1 },
    { "plank-stack": 1, hammer: 1 },
    { "scroll-bundle": 1 },
    { "spell-scroll": 1, book: 1 },
    { bookshelf: 1 },
    { spellbook: 1 },
    { "scroll-bundle": 1, "simple-broom": 1 },
    { "spellbook-stack": 1 },
    { "book-stack": 1, "spell-scroll": 1 },
    { spellbook: 1, "tool-kit": 1 },
    { "ancient-book": 1 },
  ),
  energy: 20,
  before: "academy-brooms",
  after: "academy-library",
  brings: ["school-satchel"],
};

export const replantHerbs: Quest = {
  id: "academy-herbs",
  title: "Replant the herb garden",
  asker: "witch",
  doneText: "The mandrakes are asleep. Please walk softly.",
  tasks: tasks(
    "academy-herbs",
    { "moon-sprout": 2 },
    { "magical-herb": 1 },
    { plank: 1, hammer: 1 },
    { "herb-bouquet": 1 },
    { "magical-herb": 1, "spell-scroll": 1 },
    { mandrake: 1 },
    { "plank-stack": 1, "broom-head": 1 },
    { mandrake: 1, "magical-herb": 1 },
    { moonflower: 1 },
    { "herb-bouquet": 1, "scroll-bundle": 1 },
    { mandrake: 1, "written-spell": 1 },
    { "enchanted-plant": 1 },
  ),
  energy: 20,
  before: "academy-library",
  after: "academy-herbs",
  brings: ["moonlit-planter"],
};

export const mendCauldron: Quest = {
  id: "academy-potions",
  title: "Mend the cauldron",
  asker: "warlock",
  doneText: "It only exploded once. A personal best!",
  tasks: tasks(
    "academy-potions",
    { "filled-vial": 2 },
    { "healing-potion": 1 },
    { "healing-potion": 1, "magical-herb": 1 },
    { "bubbling-brew": 1 },
    { "tool-kit": 1, hammer: 1 },
    { "witch-elixir": 1 },
    { "bubbling-brew": 1, "herb-bouquet": 1 },
    { "healing-potion": 1, "spell-scroll": 1 },
    { "moonglow-potion": 1 },
    { "witch-elixir": 1, "magical-herb": 1 },
    { "bubbling-brew": 1, "broom-head": 1 },
    { "legendary-potion": 1 },
  ),
  energy: 20,
  before: "academy-herbs",
  after: "academy-potions",
  brings: ["vial-crate"],
};

export const openWorkshop: Quest = {
  id: "academy-wands",
  title: "Open the wand workshop",
  asker: "warlock",
  doneText: "Point it away from your eyebrows. Trust me.",
  tasks: tasks(
    "academy-wands",
    { "carved-stick": 2 },
    { "wooden-wand": 1 },
    { "plank-stack": 1, hammer: 1 },
    { "rune-wand": 1 },
    { "wooden-wand": 1, "healing-potion": 1 },
    { "crystal-wand": 1 },
    { "rune-wand": 1, "tool-kit": 1 },
    { "wooden-wand": 1, "spell-scroll": 1 },
    { "enchanted-wand": 1 },
    { "rune-wand": 1, "herb-bouquet": 1 },
    { "crystal-wand": 1, "filled-vial": 1 },
    { "master-wand": 1 },
  ),
  energy: 20,
  before: "academy-potions",
  after: "academy-wands",
  brings: ["wandmaker-box"],
};

export const lightCircle: Quest = {
  id: "academy-circle",
  title: "Light the rune circle",
  asker: "witch",
  doneText: "Step inside and make a wish.",
  tasks: tasks(
    "academy-circle",
    { candle: 2 },
    { lantern: 1 },
    { "wooden-wand": 1, candle: 1 },
    { "mushroom-lamp": 1 },
    { "scroll-bundle": 1, lantern: 1 },
    { "rune-wand": 1, "magical-herb": 1 },
    { spellbook: 1, candle: 1 },
    { "mushroom-lamp": 1, "bubbling-brew": 1 },
    { "crystal-wand": 1, lantern: 1 },
    { grimoire: 1 },
  ),
  energy: 20,
  before: "academy-wands",
  after: "academy-circle",
  brings: ["candlemaker-box"],
};

export const clearCrystalBall: Quest = {
  id: "academy-crystal",
  title: "Clear the crystal ball",
  asker: "comfort-reader",
  doneText: "I see a good book and a warm drink.",
  tasks: tasks(
    "academy-crystal",
    { "polished-crystal": 2 },
    { "rune-stone": 1 },
    { "rune-stone": 1, candle: 1 },
    { "rune-set": 1 },
    { plank: 1, lantern: 1 },
    { pendulum: 1 },
    { "rune-set": 1, "spell-scroll": 1 },
    { "rune-stone": 1, "herb-bouquet": 1 },
    { "magic-mirror": 1 },
    { pendulum: 1, candle: 1 },
    { "rune-set": 1, "wooden-wand": 1 },
    { "orb-of-prophecy": 1 },
  ),
  energy: 20,
  before: "academy-circle",
  after: "academy-crystal",
  brings: ["velvet-pouch"],
};

export const restoreAlchemy: Quest = {
  id: "academy-alchemy",
  title: "Restore the alchemy desk",
  asker: "warlock",
  doneText: "I turned lead into chocolate. Even better!",
  tasks: tasks(
    "academy-alchemy",
    { "healing-potion": 1, "rune-stone": 1 },
    { "tool-kit": 1, hammer: 1 },
    { "bubbling-brew": 1, "magical-herb": 1 },
    { "plank-stack": 1, "filled-vial": 1 },
    { "rune-set": 1, "spell-scroll": 1 },
    { mandrake: 1, lantern: 1 },
    { "witch-elixir": 1, "rune-stone": 1 },
    { pendulum: 1, "scroll-bundle": 1 },
    { moonflower: 1, "healing-potion": 1 },
    { "dragonfire-potion": 1 },
  ),
  energy: 20,
  before: "academy-crystal",
  after: "academy-alchemy",
};

export const welcomeFamiliars: Quest = {
  id: "academy-familiars",
  title: "Welcome the familiars",
  asker: "odin",
  doneText: "The Moonveil Academy is open!",
  thanks: "Two kittens. They are copying my walk.",
  tasks: tasks(
    "academy-familiars",
    { "dragon-cushion": 2 },
    { blanket: 1 },
    { blanket: 1, "magical-herb": 1 },
    { "simple-broom": 1, lantern: 1 },
    { "bubbling-brew": 1, "dragon-cushion": 1 },
    { "dragon-bed": 1 },
    { "rune-wand": 1, "rune-stone": 1 },
    { spellbook: 1, blanket: 1 },
    { mandrake: 1, "mushroom-lamp": 1 },
    { "flying-broom": 1, "dragon-cushion": 1 },
    { "dragon-bed": 1, "herb-bouquet": 1 },
    { "luxury-dragon-bed": 1, "crystal-ball": 1 },
  ),
  energy: 40,
  before: "academy-alchemy",
  after: "academy-familiars",
  brings: ["linen-chest"],
};

type QuestList = [Quest, ...Quest[]];

/**
 * What the player can restore. The stages are in the order they are played, and
 * each starts with the drawing the one before it ended on.
 */
export const projects = {
  shelf: [repairShelf, fillShelf] as QuestList,
  corner: [
    mendFloor,
    rollOutRug,
    placeChair,
    lightCorner,
    makeCosy,
    welcomeCat,
  ] as QuestList,
  garden: [
    clearPath,
    bringWater,
    growRoses,
    fillBeds,
    lightGarden,
    plantSeed,
  ] as QuestList,
  yard: [
    clearYard,
    buildNests,
    fillStore,
    buildCourse,
    openLibrary,
    makeCave,
    welcomeDragons,
  ] as QuestList,
  academy: [
    hangBrooms,
    mendLibrary,
    replantHerbs,
    mendCauldron,
    openWorkshop,
    lightCircle,
    clearCrystalBall,
    restoreAlchemy,
    welcomeFamiliars,
  ] as QuestList,
};

export type ProjectId = keyof typeof projects;

/** Rooms are restored once, in this order, with a bookshelf before each. */
export const rooms: ProjectId[] = ["corner", "garden", "yard", "academy"];

export const quests: Quest[] = Object.values(projects).flat();
