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
  /** Another drawing of the asker, used once it is drawn. */
  portrait?: string;
  /** What the asker says once the stage is done. */
  doneText: string;
  /** Said instead, when the text above does not suit the asker. */
  thanks?: string;
  /** Found after the thank-you. A part of the story in WORLD.md. */
  clue?: string;
  /** A drawing of the clue, in public/assets/clues/. */
  cluePicture?: string;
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

// The conservatory: longer than the academy, and each stage gives a clue. The
// numbers are planned in CONSERVATORY.md.

export const tidyPotting: Quest = {
  id: "conservatory-potting",
  title: "Tidy the potting bench",
  asker: "mons",
  doneText: "Please water around me. I am working.",
  clue:
    "A plant label in an old, neat handwriting: “Back in one chapter.”",
  cluePicture: "clue-01-plant-label",
  tasks: tasks(
    "conservatory-potting",
    { "ball-of-twine": 2 },
    { plank: 1, hammer: 1 },
    { "garden-trowel": 1 },
    { "plank-stack": 1 },
    { "pruning-shears": 1 },
    { "garden-trowel": 1, "tool-kit": 1 },
    { "tool-belt": 1 },
    { "plank-stack": 1, "ball-of-twine": 1 },
    { "silver-watering-can": 1 },
    { "pruning-shears": 1, hammer: 1 },
    { bookshelf: 1 },
    { "tool-belt": 1, "garden-trowel": 1 },
    { "glass-cloche": 1 },
    { "master-gardeners-set": 1 },
  ),
  energy: 20,
  before: "conservatory-abandoned",
  after: "conservatory-potting",
  brings: ["potting-crate"],
};

export const wakeFlowers: Quest = {
  id: "conservatory-flowers",
  title: "Wake the flower beds",
  asker: "witch",
  portrait: "elara-mons",
  doneText: "They sing at midnight. Mons sings louder.",
  clue:
    "The bluebells hum a tune. The dragon reader knows it from the bookshop.",
  cluePicture: "clue-02-bluebell-song",
  tasks: tasks(
    "conservatory-flowers",
    { "waking-bulb": 2 },
    { "enchanted-bud": 1 },
    { plank: 1, hammer: 1 },
    { "singing-bluebell": 1 },
    { "garden-trowel": 1, "waking-bulb": 1 },
    { starlily: 1 },
    { "pruning-shears": 1, plank: 1 },
    { "singing-bluebell": 1, "garden-trowel": 1 },
    { "snapping-bloom": 1 },
    { starlily: 1, "ball-of-twine": 1 },
    { "tool-belt": 1 },
    { "enchanted-bud": 1, "plank-stack": 1 },
    { "moon-orchid": 1 },
    { "queen-of-the-night": 1 },
  ),
  energy: 20,
  before: "conservatory-potting",
  after: "conservatory-flowers",
  brings: ["bulb-basket"],
};

export const untangleVines: Quest = {
  id: "conservatory-arch",
  title: "Untangle the vine arch",
  asker: "witch",
  portrait: "elara-mons",
  doneText: "I asked them nicely. You asked them better!",
  clue:
    "A reading chair behind the vines, with a cup that is still warm.",
  cluePicture: "clue-03-hidden-reading-chair",
  tasks: tasks(
    "conservatory-arch",
    { "leafy-vine": 2 },
    { "coil-of-vine": 1 },
    { "garden-trowel": 1, hammer: 1 },
    { "blossoming-vine": 1 },
    { "enchanted-bud": 1, "leafy-vine": 1 },
    { "glowberry-vine": 1 },
    { "blossoming-vine": 1, "plank-stack": 1 },
    { "pruning-shears": 1, "enchanted-bud": 1 },
    { "vine-wreath": 1 },
    { "glowberry-vine": 1, "garden-trowel": 1 },
    { "singing-bluebell": 1, "coil-of-vine": 1 },
    { starlily: 1 },
    { "vine-swing": 1 },
    { "living-archway": 1 },
  ),
  energy: 20,
  before: "conservatory-flowers",
  after: "conservatory-arch",
  brings: ["tangled-urn"],
};

export const startWaterfall: Quest = {
  id: "conservatory-waterfall",
  title: "Start the little waterfall",
  asker: "comfort-reader",
  doneText: "Listen. The best reading music there is!",
  clue:
    "A brass bookmark in the pond, shaped like a star.",
  cluePicture: "clue-04-star-bookmark",
  tasks: tasks(
    "conservatory-waterfall",
    { "rain-jar": 2 },
    { "watering-can": 1 },
    { plank: 1, "garden-trowel": 1 },
    { "bird-bath": 1 },
    { "watering-can": 1, "enchanted-bud": 1 },
    { fountain: 1 },
    { "blossoming-vine": 1, "rain-jar": 1 },
    { "tool-belt": 1, "watering-can": 1 },
    { starlily: 1 },
    { fountain: 1, "plank-stack": 1 },
    { "glowberry-vine": 1, "garden-trowel": 1 },
    { fountain: 1, "singing-bluebell": 1 },
    { "silver-watering-can": 1 },
    { "vine-wreath": 1, "bird-bath": 1 },
  ),
  energy: 20,
  before: "conservatory-arch",
  after: "conservatory-waterfall",
  brings: ["rain-barrel"],
};

export const lightMushrooms: Quest = {
  id: "conservatory-mushrooms",
  title: "Light the mushroom grove",
  asker: "witch",
  portrait: "elara-mons",
  doneText: "Do not eat the blue ones. Rowan did.",
  clue:
    "The mushrooms light up one by one, like footsteps towards the old tree.",
  cluePicture: "clue-05-mushroom-trail",
  tasks: tasks(
    "conservatory-mushrooms",
    { "baby-mushroom": 2 },
    { "spotted-mushroom": 1 },
    { "watering-can": 1, "baby-mushroom": 1 },
    { "mushroom-cluster": 1 },
    { "coil-of-vine": 1, "garden-trowel": 1 },
    { glowcap: 1 },
    { "mushroom-cluster": 1, "enchanted-bud": 1 },
    { "bird-bath": 1, "pruning-shears": 1 },
    { "fairy-ring": 1 },
    { glowcap: 1, "coil-of-vine": 1 },
    { "singing-bluebell": 1, "spotted-mushroom": 1 },
    { "glowberry-vine": 1, "watering-can": 1 },
    { "mushroom-cottage": 1 },
    { "moonlit-grove": 1 },
  ),
  energy: 20,
  before: "conservatory-waterfall",
  after: "conservatory-mushrooms",
  brings: ["mossy-log"],
};

export const hangLanterns: Quest = {
  id: "conservatory-lanterns",
  title: "Hang the fairy lanterns",
  asker: "dragon-reader",
  doneText: "Now I can read until morning. Again.",
  clue:
    "By lantern light, faint writing shows on the glass: “It listens.”",
  cluePicture: "clue-06-it-listens",
  tasks: tasks(
    "conservatory-lanterns",
    { firefly: 2 },
    { "jar-of-fireflies": 1 },
    { plank: 1, hammer: 1 },
    { "fairy-light": 1 },
    { "coil-of-vine": 1, firefly: 1 },
    { "string-of-fairy-lights": 1 },
    { "fairy-light": 1, "spotted-mushroom": 1 },
    { "pruning-shears": 1, "singing-bluebell": 1 },
    { "fairy-lantern": 1 },
    { "string-of-fairy-lights": 1, "blossoming-vine": 1 },
    { glowcap: 1 },
    { "jar-of-fireflies": 1, "plank-stack": 1 },
    { "lantern-tree": 1 },
    { "fairy-chandelier": 1 },
  ),
  energy: 20,
  before: "conservatory-mushrooms",
  after: "conservatory-lanterns",
  brings: ["firefly-trunk"],
};

export const feedPlants: Quest = {
  id: "conservatory-snappers",
  title: "Feed the hungry plants",
  asker: "warlock",
  doneText: "It was only a small bite. We are friends now.",
  clue:
    "The biggest plant spits out a page. It is blank, but it turns by itself.",
  cluePicture: "clue-07-turning-page",
  tasks: tasks(
    "conservatory-snappers",
    { "filled-vial": 2 },
    { "healing-potion": 1 },
    { "spotted-mushroom": 1, "enchanted-bud": 1 },
    { "bubbling-brew": 1 },
    { "watering-can": 1, "filled-vial": 1 },
    { starlily: 1 },
    { "bubbling-brew": 1, "pruning-shears": 1 },
    { "mushroom-cluster": 1, "coil-of-vine": 1 },
    { "witch-elixir": 1 },
    { "snapping-bloom": 1 },
    { "witch-elixir": 1, "jar-of-fireflies": 1 },
    { "bird-bath": 1, "healing-potion": 1 },
    { "moonglow-potion": 1 },
    { "moon-orchid": 1 },
  ),
  energy: 20,
  before: "conservatory-lanterns",
  after: "conservatory-snappers",
  brings: ["vial-crate"],
};

export const openMoonwings: Quest = {
  id: "conservatory-moonwings",
  title: "Open the moonwing house",
  asker: "comfort-reader",
  doneText: "One landed on my book. I dare not turn the page!",
  clue:
    "Every moonwing settles on the same root of the old tree.",
  cluePicture: "clue-08-moonwings-on-root",
  tasks: tasks(
    "conservatory-moonwings",
    { "silver-caterpillar": 2 },
    { "silver-chrysalis": 1 },
    { "enchanted-bud": 1, "silver-caterpillar": 1 },
    { "dusk-moth": 1 },
    { "watering-can": 1, "coil-of-vine": 1 },
    { moonwing: 1 },
    { "dusk-moth": 1, "jar-of-fireflies": 1 },
    { "singing-bluebell": 1, "garden-trowel": 1 },
    { "pair-of-moonwings": 1 },
    { moonwing: 1, "mushroom-cluster": 1 },
    { "fairy-light": 1, "blossoming-vine": 1 },
    { starlily: 1, "silver-chrysalis": 1 },
    { "moonwing-garden": 1 },
    { "moonwing-queen": 1 },
  ),
  energy: 20,
  before: "conservatory-snappers",
  after: "conservatory-moonwings",
  brings: ["silk-nest"],
};

export const healMoonTree: Quest = {
  id: "conservatory-moontree",
  title: "Heal the moon tree",
  asker: "witch",
  portrait: "elara-mons",
  doneText: "It is awake. And it is holding something.",
  clue:
    "Behind the roots, someone turns a page.",
  cluePicture: "clue-09-page-in-the-roots",
  tasks: tasks(
    "conservatory-moontree",
    { "moon-sprout": 2 },
    { "magical-herb": 1 },
    { "bird-bath": 1, "garden-trowel": 1 },
    { "herb-bouquet": 1 },
    { "silver-chrysalis": 1, "spotted-mushroom": 1 },
    { mandrake: 1 },
    { "fairy-light": 1, "magical-herb": 1 },
    { "glowberry-vine": 1, "singing-bluebell": 1 },
    { moonflower: 1 },
    { moonwing: 1, "watering-can": 1 },
    { "fairy-ring": 1 },
    { mandrake: 1, "pruning-shears": 1 },
    { "fairy-lantern": 1 },
    { "moonflower-vine": 1 },
  ),
  energy: 20,
  before: "conservatory-moonwings",
  after: "conservatory-moontree",
  brings: ["moonlit-planter"],
};

export const lookUnderRoots: Quest = {
  id: "conservatory-book",
  title: "Look under the roots",
  asker: "mons",
  doneText: "The conservatory is awake!",
  thanks: "I knew all along. Nobody asked me.",
  clue:
    "The locked book: no title and no keyhole, only small marks that shine like stars.",
  cluePicture: "locked-book",
  tasks: tasks(
    "conservatory-book",
    { "singing-bluebell": 1, "watering-can": 1 },
    { "pruning-shears": 1, "jar-of-fireflies": 1 },
    { glowcap: 1 },
    { "glowberry-vine": 1, "silver-chrysalis": 1 },
    { "herb-bouquet": 1, "mushroom-cluster": 1 },
    { "book-stack": 1 },
    { "string-of-fairy-lights": 1, "garden-trowel": 1 },
    { moonwing: 1, "singing-bluebell": 1 },
    { "bubbling-brew": 1, "blossoming-vine": 1 },
    { fountain: 1, "spotted-mushroom": 1 },
    { mandrake: 1, "fairy-light": 1 },
    { "pair-of-moonwings": 1 },
    { "silver-watering-can": 1, glowcap: 1 },
    { "vine-wreath": 1, "snapping-bloom": 1 },
  ),
  energy: 60,
  before: "conservatory-moontree",
  after: "conservatory-book",
};

// The observatory: a little longer than the conservatory. The numbers are planned in
// OBSERVATORY.md.

export const sweepStardust: Quest = {
  id: "observatory-stardust",
  title: "Sweep up the stardust",
  asker: "odin",
  doneText: "I collected some. It is in my fur.",
  clue:
    "Under the dust, paw prints. Beside them, the prints of someone in slippers.",
  tasks: tasks(
    "observatory-stardust",
    { "pinch-of-stardust": 2 },
    { "pouch-of-stardust": 1 },
    { plank: 1, hammer: 1 },
    { "stardust-hourglass": 1 },
    { "plank-stack": 1 },
    { "pouch-of-stardust": 1, "tool-kit": 1 },
    { "falling-star": 1 },
    { book: 1, plank: 1 },
    { "stardust-hourglass": 1, "pinch-of-stardust": 1 },
    { "star-in-a-jar": 1 },
    { bookshelf: 1 },
    { "falling-star": 1, hammer: 1 },
    { "book-stack": 1, "pouch-of-stardust": 1 },
    { "star-fountain": 1 },
    { "heart-of-a-star": 1 },
  ),
  energy: 20,
  before: "observatory-abandoned",
  after: "observatory-stardust",
  brings: ["star-bucket"],
};

export const unrollMaps: Quest = {
  id: "observatory-maps",
  title: "Unroll the star maps",
  asker: "warlock",
  portrait: "rowan-odin",
  doneText: "Only one is singed. A personal best.",
  clue:
    "One constellation is not in any book. It looks like a book.",
  tasks: tasks(
    "observatory-maps",
    { "star-thread": 2 },
    { "star-card": 1 },
    { book: 1, "pinch-of-stardust": 1 },
    { "star-chart": 1 },
    { "stardust-hourglass": 1, hammer: 1 },
    { "star-card": 1, plank: 1 },
    { "star-atlas": 1 },
    { "falling-star": 1 },
    { "star-chart": 1, "book-stack": 1 },
    { "star-globe": 1 },
    { "plank-stack": 1, "pouch-of-stardust": 1 },
    { "star-atlas": 1, "stardust-hourglass": 1 },
    { "star-in-a-jar": 1 },
    { "constellation-tapestry": 1 },
    { "living-constellation": 1 },
  ),
  energy: 20,
  before: "observatory-stardust",
  after: "observatory-maps",
  brings: ["map-basket"],
};

export const polishLenses: Quest = {
  id: "observatory-lenses",
  title: "Polish the lenses",
  asker: "warlock",
  portrait: "rowan-odin",
  doneText: "I can see my eyebrows again. Both of them!",
  clue:
    "Among the lenses, a pair of reading glasses. They are still clean.",
  tasks: tasks(
    "observatory-lenses",
    { "magnifying-glass": 2 },
    { "opera-glasses": 1 },
    { hammer: 1, "pouch-of-stardust": 1 },
    { spyglass: 1 },
    { "star-card": 1, "magnifying-glass": 1 },
    { "plank-stack": 1, "star-thread": 1 },
    { "star-sextant": 1 },
    { "star-atlas": 1 },
    { spyglass: 1, "stardust-hourglass": 1 },
    { "brass-telescope": 1 },
    { "falling-star": 1, "tool-kit": 1 },
    { "star-sextant": 1, "star-chart": 1 },
    { "star-globe": 1 },
    { "rolling-telescope": 1 },
    { "royal-telescope": 1 },
  ),
  energy: 20,
  before: "observatory-maps",
  after: "observatory-lenses",
  brings: ["lens-case"],
};

export const lightStarLamps: Quest = {
  id: "observatory-lamps",
  title: "Light the star lamps",
  asker: "comfort-reader",
  doneText: "Bright enough to read. Soft enough to stay.",
  clue:
    "A note under a lamp: “Please leave one lit. I read slowly.”",
  tasks: tasks(
    "observatory-lamps",
    { candle: 2 },
    { lantern: 1 },
    { plank: 1, "pouch-of-stardust": 1 },
    { "mushroom-lamp": 1 },
    { candle: 1, "star-card": 1 },
    { spyglass: 1 },
    { lantern: 1, "stardust-hourglass": 1 },
    { "falling-star": 1 },
    { "mushroom-lamp": 1, "opera-glasses": 1 },
    { "star-atlas": 1, candle: 1 },
    { bookshelf: 1 },
    { "star-sextant": 1, lantern: 1 },
    { "mushroom-lamp": 1, "star-chart": 1 },
    { "star-in-a-jar": 1 },
    { "brass-telescope": 1, "mushroom-lamp": 1 },
  ),
  energy: 20,
  before: "observatory-lenses",
  after: "observatory-lamps",
  brings: ["candlemaker-box"],
};

export const sortMeteorites: Quest = {
  id: "observatory-meteorites",
  title: "Sort the meteorites",
  asker: "warlock",
  portrait: "rowan-odin",
  doneText: "Odin sat on the warm one. It will not hatch. Probably.",
  clue:
    "Inside a hollow stone, a drawing of the academy. It has one floor too many.",
  tasks: tasks(
    "observatory-meteorites",
    { "moon-rock": 2 },
    { "small-meteorite": 1 },
    { "pouch-of-stardust": 1, "moon-rock": 1 },
    { "glowing-meteorite": 1 },
    { "opera-glasses": 1, candle: 1 },
    { "plank-stack": 1, hammer: 1 },
    { "star-geode": 1 },
    { "star-chart": 1, lantern: 1 },
    { "glowing-meteorite": 1, spyglass: 1 },
    { comet: 1 },
    { "falling-star": 1, "star-card": 1 },
    { "star-geode": 1, "stardust-hourglass": 1 },
    { "star-sextant": 1, "book-stack": 1 },
    { "caged-comet": 1 },
    { "sky-island": 1 },
  ),
  energy: 20,
  before: "observatory-lamps",
  after: "observatory-meteorites",
  brings: ["meteorite-crate"],
};

export const openJewelCase: Quest = {
  id: "observatory-jewels",
  title: "Open the jewel case",
  asker: "dragon-reader",
  doneText: "A crown! For reading in, of course.",
  clue:
    "The brass star from the pond fits a hollow in the case. Far below, something goes click.",
  tasks: tasks(
    "observatory-jewels",
    { "star-charm": 2 },
    { "moon-ring": 1 },
    { "small-meteorite": 1, "star-charm": 1 },
    { "star-earrings": 1 },
    { "stardust-hourglass": 1, candle: 1 },
    { "star-card": 1, "opera-glasses": 1 },
    { "moon-pendant": 1 },
    { "glowing-meteorite": 1, "pouch-of-stardust": 1 },
    { "star-earrings": 1, "star-chart": 1 },
    { "sun-brooch": 1 },
    { "star-sextant": 1, lantern: 1 },
    { "moon-pendant": 1, "glowing-meteorite": 1 },
    { comet: 1 },
    { "night-sky-necklace": 1 },
    { "celestial-crown": 1 },
  ),
  energy: 20,
  before: "observatory-meteorites",
  after: "observatory-jewels",
  brings: ["jewel-box"],
};

export const fillStarLibrary: Quest = {
  id: "observatory-library",
  title: "Fill the star library",
  asker: "witch",
  doneText: "Alphabetical, at last. Rowan sorted by colour.",
  clue:
    "A loan card for a book without a title. Borrowed by the shopkeeper, not yet returned.",
  tasks: tasks(
    "observatory-library",
    { "written-spell": 2 },
    { "spell-scroll": 1 },
    { book: 1, "star-thread": 1 },
    { "scroll-bundle": 1 },
    { lantern: 1, "star-charm": 1 },
    { "glowing-meteorite": 1, "written-spell": 1 },
    { spellbook: 1 },
    { "star-earrings": 1, "pouch-of-stardust": 1 },
    { "scroll-bundle": 1, "star-chart": 1 },
    { "star-atlas": 1, "moon-ring": 1 },
    { spellbook: 1, spyglass: 1 },
    { "star-geode": 1, "mushroom-lamp": 1 },
    { "spellbook-stack": 1 },
    { "star-in-a-jar": 1 },
    { "constellation-tapestry": 1 },
  ),
  energy: 20,
  before: "observatory-jewels",
  after: "observatory-library",
  brings: ["school-satchel"],
};

export const turnPlanets: Quest = {
  id: "observatory-planets",
  title: "Turn the planets again",
  asker: "comfort-reader",
  doneText: "They go round so gently. I almost fell asleep.",
  clue:
    "The planets stop in a straight line. Every one points at the same empty spot on the floor.",
  tasks: tasks(
    "observatory-planets",
    { "tiny-moon": 2 },
    { "little-planet": 1 },
    { "spell-scroll": 1, "tiny-moon": 1 },
    { "ringed-planet": 1 },
    { "moon-ring": 1, "small-meteorite": 1 },
    { "stardust-hourglass": 1, "opera-glasses": 1 },
    { "pair-of-planets": 1 },
    { "scroll-bundle": 1, lantern: 1 },
    { "ringed-planet": 1, "star-earrings": 1 },
    { "planet-mobile": 1 },
    { "star-geode": 1, "star-card": 1 },
    { "pair-of-planets": 1, "scroll-bundle": 1 },
    { "moon-pendant": 1, "stardust-hourglass": 1 },
    { "clockwork-planets": 1 },
    { "pocket-galaxy": 1 },
  ),
  energy: 20,
  before: "observatory-library",
  after: "observatory-planets",
  brings: ["planet-chest"],
};

export const wakeTelescope: Quest = {
  id: "observatory-telescope",
  title: "Wake the great telescope",
  asker: "warlock",
  portrait: "rowan-odin",
  doneText: "Nothing exploded. I am almost disappointed.",
  clue:
    "Mons has carried up the locked book. Its stars match the sky, but the sky is missing one.",
  tasks: tasks(
    "observatory-telescope",
    { "polished-crystal": 2 },
    { "rune-stone": 1 },
    { spyglass: 1, "tiny-moon": 1 },
    { "rune-set": 1 },
    { "glowing-meteorite": 1, lantern: 1 },
    { "ringed-planet": 1, "star-card": 1 },
    { pendulum: 1 },
    { "falling-star": 1, "moon-ring": 1 },
    { "rune-set": 1, spyglass: 1 },
    { "sun-brooch": 1 },
    { "pair-of-planets": 1, "spell-scroll": 1 },
    { "magic-mirror": 1 },
    { pendulum: 1, "glowing-meteorite": 1 },
    { "brass-telescope": 1, "mushroom-lamp": 1 },
    { "crystal-ball": 1 },
  ),
  energy: 20,
  before: "observatory-planets",
  after: "observatory-telescope",
  brings: ["velvet-pouch"],
};

export const readNightSky: Quest = {
  id: "observatory-book",
  title: "Read the night sky",
  asker: "odin",
  doneText: "The observatory is awake!",
  thanks: "I found the last star. It was not up. It was down.",
  clue:
    "The missing star shines on the cover. It points down, below the academy.",
  tasks: tasks(
    "observatory-book",
    { "stardust-hourglass": 1, "star-card": 1 },
    { spyglass: 1, "little-planet": 1 },
    { "star-geode": 1 },
    { "star-earrings": 1, "scroll-bundle": 1 },
    { "mushroom-lamp": 1, "rune-stone": 1 },
    { "book-stack": 1, "star-chart": 1 },
    { "pair-of-planets": 1, "pouch-of-stardust": 1 },
    { "star-sextant": 1, "moon-ring": 1 },
    { pendulum: 1, "small-meteorite": 1 },
    { "star-atlas": 1, "spell-scroll": 1 },
    { "ringed-planet": 1, "glowing-meteorite": 1 },
    { "moon-pendant": 1, "opera-glasses": 1 },
    { "star-in-a-jar": 1, "star-atlas": 1 },
    { "brass-telescope": 1, "rune-set": 1 },
    { "planet-mobile": 1, "star-globe": 1 },
  ),
  energy: 60,
  before: "observatory-telescope",
  after: "observatory-book",
};

// The archives: the longest room so far. The numbers are planned in ARCHIVES.md.

export const sortKeys: Quest = {
  id: "archives-keys",
  title: "Sort the secret keys",
  asker: "mons",
  portrait: "mons-odin",
  doneText: "The right key was under me. It always is.",
  clue:
    "One hook is empty. Its label says: “Below the academy. Mind the step.”",
  tasks: tasks(
    "archives-keys",
    { "rusty-key": 2 },
    { "brass-key": 1 },
    { plank: 1, hammer: 1 },
    { "ring-of-keys": 1 },
    { "plank-stack": 1 },
    { "brass-key": 1, "tool-kit": 1 },
    { "moon-key": 1 },
    { book: 1, plank: 1 },
    { "ring-of-keys": 1, "rusty-key": 1 },
    { "book-stack": 1 },
    { "winged-key": 1 },
    { bookshelf: 1 },
    { "moon-key": 1, hammer: 1 },
    { "clockwork-key": 1 },
    { "book-stack": 1, "brass-key": 1 },
    { "key-to-every-door": 1 },
  ),
  energy: 20,
  before: "archives-abandoned",
  after: "archives-keys",
  brings: ["key-box"],
};

export const calmBooks: Quest = {
  id: "archives-cursed",
  title: "Calm the cursed books",
  asker: "witch",
  portrait: "elara-rowan",
  doneText: "They only wanted to be read aloud. Who does not?",
  clue:
    "The books whisper all day. When the locked book is carried past, they go quiet and listen.",
  tasks: tasks(
    "archives-cursed",
    { "muttering-note": 2 },
    { "grumpy-booklet": 1 },
    { book: 1, "rusty-key": 1 },
    { "snoring-book": 1 },
    { "ring-of-keys": 1, hammer: 1 },
    { "grumpy-booklet": 1, plank: 1 },
    { "biting-book": 1 },
    { "moon-key": 1 },
    { "snoring-book": 1, "book-stack": 1 },
    { "chained-book": 1 },
    { "plank-stack": 1, "brass-key": 1 },
    { "biting-book": 1, "ring-of-keys": 1 },
    { "tool-kit": 1, "grumpy-booklet": 1 },
    { "winged-key": 1 },
    { "flying-book": 1 },
    { "book-dragon": 1 },
  ),
  energy: 20,
  before: "archives-keys",
  after: "archives-cursed",
  brings: ["rattling-trunk"],
};

export const sharpenQuills: Quest = {
  id: "archives-quills",
  title: "Sharpen the quills",
  asker: "comfort-reader",
  doneText: "It writes my shopping list in rhyme.",
  clue:
    "One quill writes by itself: “I can hear you tidying. How lovely.”",
  tasks: tasks(
    "archives-quills",
    { "raven-feather": 2 },
    { "simple-quill": 1 },
    { hammer: 1, "brass-key": 1 },
    { "silver-quill": 1 },
    { "grumpy-booklet": 1, "raven-feather": 1 },
    { "plank-stack": 1, "muttering-note": 1 },
    { "peacock-quill": 1 },
    { "biting-book": 1 },
    { "silver-quill": 1, "ring-of-keys": 1 },
    { "quill-and-inkpot": 1 },
    { "moon-key": 1, "tool-kit": 1 },
    { "peacock-quill": 1, "snoring-book": 1 },
    { "book-stack": 1, "simple-quill": 1 },
    { "chained-book": 1 },
    { "self-writing-quill": 1 },
    { "phoenix-quill": 1 },
  ),
  energy: 20,
  before: "archives-cursed",
  after: "archives-quills",
  brings: ["feather-basket"],
};

export const lightGreenLamps: Quest = {
  id: "archives-lamps",
  title: "Light the reading lamps",
  asker: "dragon-reader",
  doneText: "Now it looks like a place where dragons do their homework.",
  clue:
    "One lamp was already lit. Under it, a pair of slippers, neatly side by side.",
  tasks: tasks(
    "archives-lamps",
    { firefly: 2 },
    { "jar-of-fireflies": 1 },
    { plank: 1, "simple-quill": 1 },
    { "fairy-light": 1 },
    { firefly: 1, "grumpy-booklet": 1 },
    { "ring-of-keys": 1 },
    { "jar-of-fireflies": 1, "silver-quill": 1 },
    { "string-of-fairy-lights": 1 },
    { "snoring-book": 1, "jar-of-fireflies": 1 },
    { "peacock-quill": 1, firefly: 1 },
    { bookshelf: 1 },
    { "string-of-fairy-lights": 1, "brass-key": 1 },
    { "fairy-light": 1, "snoring-book": 1 },
    { "book-stack": 1, "fairy-light": 1 },
    { "winged-key": 1 },
    { "quill-and-inkpot": 1, "fairy-light": 1 },
  ),
  energy: 20,
  before: "archives-quills",
  after: "archives-lamps",
  brings: ["firefly-trunk"],
};

export const mendManuscripts: Quest = {
  id: "archives-manuscripts",
  title: "Mend the lost manuscripts",
  asker: "witch",
  portrait: "elara-rowan",
  doneText: "Rowan glued two stories together. It is a better ending.",
  clue:
    "A mended page shows a small bookshop with two cats in the window. It is this one.",
  tasks: tasks(
    "archives-manuscripts",
    { "torn-page": 2 },
    { "mended-page": 1 },
    { "simple-quill": 1, "torn-page": 1 },
    { "painted-page": 1 },
    { "jar-of-fireflies": 1, "brass-key": 1 },
    { "plank-stack": 1, hammer: 1 },
    { "sewn-manuscript": 1 },
    { "snoring-book": 1, "jar-of-fireflies": 1 },
    { "painted-page": 1, "silver-quill": 1 },
    { "manuscript-case": 1 },
    { "moon-key": 1, "grumpy-booklet": 1 },
    { "sewn-manuscript": 1, "fairy-light": 1 },
    { "book-stack": 1, "mended-page": 1 },
    { "peacock-quill": 1, "book-stack": 1 },
    { "golden-manuscript": 1 },
    { "lost-story": 1 },
  ),
  energy: 20,
  before: "archives-lamps",
  after: "archives-manuscripts",
  brings: ["archive-box"],
};

export const pressSeals: Quest = {
  id: "archives-seals",
  title: "Press the ancient seals",
  asker: "warlock",
  portrait: "elara-rowan",
  doneText: "I sealed my sleeve to the table. Otherwise, perfect.",
  clue:
    "A letter with a star on its seal: “To whoever mends the shelves. Thank you. Please go on.”",
  tasks: tasks(
    "archives-seals",
    { "stick-of-sealing-wax": 2 },
    { "wax-seal": 1 },
    { "mended-page": 1, "stick-of-sealing-wax": 1 },
    { "seal-stamp": 1 },
    { "ring-of-keys": 1, firefly: 1 },
    { "simple-quill": 1, "grumpy-booklet": 1 },
    { "sealed-letter": 1 },
    { "painted-page": 1, plank: 1 },
    { "seal-stamp": 1, "ring-of-keys": 1 },
    { "ribbon-seal": 1 },
    { "biting-book": 1, "jar-of-fireflies": 1 },
    { "sealed-letter": 1, "painted-page": 1 },
    { "tool-kit": 1, "wax-seal": 1 },
    { "manuscript-case": 1 },
    { "stone-seal": 1 },
    { "great-seal": 1 },
  ),
  energy: 20,
  before: "archives-manuscripts",
  after: "archives-seals",
  brings: ["sealing-set"],
};

export const brewInk: Quest = {
  id: "archives-ink",
  title: "Brew the magic ink",
  asker: "warlock",
  portrait: "elara-rowan",
  doneText: "Invisible ink! I had it here a moment ago.",
  clue:
    "The blank page drinks the ink, and words appear: “I only went in to find the ending. Then the book closed.”",
  tasks: tasks(
    "archives-ink",
    { "filled-vial": 2 },
    { "healing-potion": 1 },
    { book: 1, "stick-of-sealing-wax": 1 },
    { "bubbling-brew": 1 },
    { "jar-of-fireflies": 1, "torn-page": 1 },
    { "seal-stamp": 1, "filled-vial": 1 },
    { "witch-elixir": 1 },
    { "ring-of-keys": 1, "grumpy-booklet": 1 },
    { "bubbling-brew": 1, "silver-quill": 1 },
    { "sewn-manuscript": 1, "wax-seal": 1 },
    { "witch-elixir": 1, "fairy-light": 1 },
    { "healing-potion": 1, "plank-stack": 1 },
    { "chained-book": 1 },
    { "sealed-letter": 1, "snoring-book": 1 },
    { "moonglow-potion": 1 },
    { "golden-manuscript": 1 },
  ),
  energy: 20,
  before: "archives-seals",
  after: "archives-ink",
  brings: ["vial-crate"],
};

export const wakeArtefacts: Quest = {
  id: "archives-artefacts",
  title: "Wake the artefacts",
  asker: "comfort-reader",
  doneText: "The cup fills itself. I may never leave.",
  clue:
    "The music box plays the tune of the bluebells. Somewhere, someone hums along.",
  tasks: tasks(
    "archives-artefacts",
    { "clay-cat": 2 },
    { "bronze-amulet": 1 },
    { "wax-seal": 1, "clay-cat": 1 },
    { "silver-bell": 1 },
    { "healing-potion": 1, "mended-page": 1 },
    { "silver-quill": 1, "jar-of-fireflies": 1 },
    { "endless-teacup": 1 },
    { "seal-stamp": 1, "brass-key": 1 },
    { "silver-bell": 1, "bubbling-brew": 1 },
    { "puzzle-box": 1 },
    { "sewn-manuscript": 1, "jar-of-fireflies": 1 },
    { "endless-teacup": 1, "seal-stamp": 1 },
    { "biting-book": 1, "healing-potion": 1 },
    { "book-stack": 1, "bronze-amulet": 1 },
    { "enchanted-music-box": 1 },
    { "pocket-door": 1 },
  ),
  energy: 20,
  before: "archives-ink",
  after: "archives-artefacts",
  brings: ["relic-suitcase"],
};

export const fillBookcase: Quest = {
  id: "archives-bookcase",
  title: "Fill the great bookcase",
  asker: "witch",
  portrait: "elara-rowan",
  doneText: "Every book is home. All but one.",
  clue:
    "In the middle, one empty place with a star above it. It is just as wide as the locked book.",
  tasks: tasks(
    "archives-bookcase",
    { "star-thread": 2 },
    { "star-card": 1 },
    { "ring-of-keys": 1, "clay-cat": 1 },
    { "star-chart": 1 },
    { "bubbling-brew": 1, "mended-page": 1 },
    { "seal-stamp": 1, "star-card": 1 },
    { "star-atlas": 1 },
    { "peacock-quill": 1, "bronze-amulet": 1 },
    { "star-chart": 1, "snoring-book": 1 },
    { "puzzle-box": 1 },
    { "sealed-letter": 1, "healing-potion": 1 },
    { "star-globe": 1 },
    { "star-atlas": 1, "painted-page": 1 },
    { "string-of-fairy-lights": 1, "book-stack": 1 },
    { "quill-and-inkpot": 1, "moon-key": 1 },
    { "constellation-tapestry": 1 },
  ),
  energy: 20,
  before: "archives-artefacts",
  after: "archives-bookcase",
  brings: ["map-basket"],
};

export const bringBookHome: Quest = {
  id: "archives-book",
  title: "Bring the book home",
  asker: "mons",
  portrait: "mons-odin",
  doneText: "The archives are awake!",
  thanks: "We kept the shopkeeper’s place. We sat on it.",
  clue:
    "The clasps open by themselves. Light falls out, and from the other side someone turns a page.",
  tasks: tasks(
    "archives-book",
    { "ring-of-keys": 1, "grumpy-booklet": 1 },
    { "silver-quill": 1, "bronze-amulet": 1 },
    { "sewn-manuscript": 1 },
    { "seal-stamp": 1, "bubbling-brew": 1 },
    { "fairy-light": 1, "star-card": 1 },
    { "book-stack": 1, "ring-of-keys": 1 },
    { "chained-book": 1, "bronze-amulet": 1 },
    { "ribbon-seal": 1, "simple-quill": 1 },
    { "star-globe": 1, "mended-page": 1 },
    { "moonglow-potion": 1, "brass-key": 1 },
    { "silver-bell": 1, "star-chart": 1 },
    { bookshelf: 1, "jar-of-fireflies": 1 },
    { "peacock-quill": 1, "seal-stamp": 1 },
    { "manuscript-case": 1, "endless-teacup": 1 },
    { "winged-key": 1, "star-chart": 1 },
    { "chained-book": 1, "ribbon-seal": 1 },
  ),
  energy: 60,
  before: "archives-bookcase",
  after: "archives-book",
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
  conservatory: [
    tidyPotting,
    wakeFlowers,
    untangleVines,
    startWaterfall,
    lightMushrooms,
    hangLanterns,
    feedPlants,
    openMoonwings,
    healMoonTree,
    lookUnderRoots,
  ] as QuestList,
  observatory: [
    sweepStardust,
    unrollMaps,
    polishLenses,
    lightStarLamps,
    sortMeteorites,
    openJewelCase,
    fillStarLibrary,
    turnPlanets,
    wakeTelescope,
    readNightSky,
  ] as QuestList,
  archives: [
    sortKeys,
    calmBooks,
    sharpenQuills,
    lightGreenLamps,
    mendManuscripts,
    pressSeals,
    brewInk,
    wakeArtefacts,
    fillBookcase,
    bringBookHome,
  ] as QuestList,
};

export type ProjectId = keyof typeof projects;

/** Rooms are restored once, in this order, with a bookshelf before each. */
export const rooms: ProjectId[] = [
  "corner",
  "garden",
  "yard",
  "academy",
  "conservatory",
  "observatory",
  "archives",
];

export const quests: Quest[] = Object.values(projects).flat();
