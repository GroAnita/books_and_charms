import type { MergeItem } from "../types/MergeItem";

interface ChainItem {
  id: string;
  name: string;
  energy?: number;
}

interface Generator {
  id: string;
  name: string;
  produces: string;
  /** True when it is drawn once for each size. */
  changes?: boolean;
  /** Made now and then instead, while a task still needs it. */
  surprise?: string;
}

/** Each chain runs from level 1 upwards: two of one item make the next. */
const chains: ChainItem[][] = [
  [
    { id: "twig", name: "Twig" },
    { id: "log", name: "Log" },
    { id: "plank", name: "Plank" },
    { id: "plank-stack", name: "Stack of planks" },
    { id: "bookshelf", name: "Bookshelf" },
  ],
  [
    { id: "mallet", name: "Mallet" },
    { id: "hammer", name: "Hammer" },
    { id: "tool-kit", name: "Tool kit" },
  ],
  [
    { id: "page", name: "Page" },
    { id: "booklet", name: "Booklet" },
    { id: "book", name: "Book" },
    { id: "book-stack", name: "Book stack" },
  ],
  // Each gives more than twice the one before, so merging always pays.
  [
    { id: "magic-spark", name: "Magic Spark", energy: 2 },
    { id: "small-energy-potion", name: "Small Energy Potion", energy: 5 },
    { id: "energy-flask", name: "Energy Flask", energy: 12 },
    { id: "magical-elixir", name: "Magical Elixir", energy: 28 },
    { id: "moonlight-potion", name: "Moonlight Potion", energy: 65 },
  ],
];

/** Only used while a room is being restored. */
const roomChains: ChainItem[][] = [
  [
    { id: "chair-frame", name: "Chair frame" },
    { id: "padded-chair", name: "Padded chair" },
    { id: "armchair", name: "Armchair" },
  ],
  [
    { id: "needle", name: "Needle" },
    { id: "thread", name: "Thread" },
    { id: "needle-and-thread", name: "Needle and thread" },
    { id: "fabric", name: "Fabric" },
    { id: "cushion", name: "Cushion" },
  ],
  [
    { id: "button", name: "Button" },
    { id: "button-pile", name: "Pile of buttons" },
    { id: "button-jar", name: "Button jar" },
  ],
  [
    { id: "wax", name: "Wax" },
    { id: "candle", name: "Candle" },
    { id: "lantern", name: "Lantern" },
    { id: "mushroom-lamp", name: "Mushroom lamp" },
  ],
  [
    { id: "seed", name: "Seed" },
    { id: "sprout", name: "Sprout" },
    { id: "small-plant", name: "Small plant" },
    { id: "large-potted-plant", name: "Large potted plant" },
  ],
  [
    { id: "pebble", name: "Pebble" },
    { id: "stone", name: "Stone" },
    { id: "paving-stone", name: "Paving stone" },
    { id: "stone-path", name: "Stone path" },
    { id: "garden-wall", name: "Garden wall" },
  ],
  [
    { id: "raindrop", name: "Raindrop" },
    { id: "rain-jar", name: "Rain jar" },
    { id: "watering-can", name: "Watering can" },
    { id: "bird-bath", name: "Bird bath" },
    { id: "fountain", name: "Fountain" },
  ],
  [
    { id: "petal", name: "Petal" },
    { id: "blossom", name: "Blossom" },
    { id: "rose-bunch", name: "Bunch of roses" },
    { id: "rose-garland", name: "Rose garland" },
    { id: "rose-arch", name: "Rose arch" },
  ],
  [
    { id: "caterpillar", name: "Caterpillar" },
    { id: "cocoon", name: "Cocoon" },
    { id: "butterfly", name: "Butterfly" },
    { id: "butterfly-house", name: "Butterfly house" },
  ],
  [
    { id: "straw", name: "Straw" },
    { id: "straw-bundle", name: "Straw bundle" },
    { id: "nest", name: "Nest" },
    { id: "cushioned-nest", name: "Cushioned nest" },
    { id: "royal-dragon-nest", name: "Royal dragon nest" },
  ],
  [
    { id: "berry", name: "Berry" },
    { id: "berry-handful", name: "Handful of berries" },
    { id: "food-bowl", name: "Food bowl" },
    { id: "treat-basket", name: "Treat basket" },
    { id: "dragon-feast", name: "Dragon feast" },
  ],
  [
    { id: "rope", name: "Rope" },
    { id: "small-hoop", name: "Small hoop" },
    { id: "training-hoop", name: "Training hoop" },
    { id: "training-obstacle", name: "Training obstacle" },
    { id: "training-course", name: "Training course" },
  ],
  [
    { id: "crystal-shard", name: "Crystal shard" },
    { id: "small-crystal", name: "Small crystal" },
    { id: "crystal", name: "Crystal" },
    { id: "crystal-cluster", name: "Crystal cluster" },
    { id: "enchanted-crystal", name: "Enchanted crystal" },
  ],
  [
    { id: "paper", name: "Paper" },
    { id: "scroll", name: "Scroll" },
    { id: "training-notes", name: "Training notes" },
    { id: "dragon-handbook", name: "Dragon handbook" },
    { id: "dragon-encyclopedia", name: "Dragon encyclopedia" },
  ],
  [
    { id: "dragon-fabric", name: "Velvet" },
    { id: "dragon-cushion", name: "Velvet cushion" },
    { id: "blanket", name: "Blanket" },
    { id: "dragon-bed", name: "Dragon bed" },
    { id: "luxury-dragon-bed", name: "Luxury dragon bed" },
  ],
  [
    { id: "empty-vial", name: "Empty vial" },
    { id: "filled-vial", name: "Filled vial" },
    { id: "healing-potion", name: "Healing potion" },
    { id: "bubbling-brew", name: "Bubbling brew" },
    { id: "witch-elixir", name: "Witch’s elixir" },
    { id: "moonglow-potion", name: "Moonglow potion" },
    { id: "dragonfire-potion", name: "Dragonfire potion" },
    { id: "legendary-potion", name: "Legendary potion" },
  ],
  [
    { id: "willow-twig", name: "Willow twig" },
    { id: "carved-stick", name: "Carved stick" },
    { id: "wooden-wand", name: "Wooden wand" },
    { id: "rune-wand", name: "Rune wand" },
    { id: "crystal-wand", name: "Crystal wand" },
    { id: "enchanted-wand", name: "Enchanted wand" },
    { id: "moonstone-wand", name: "Moonstone wand" },
    { id: "master-wand", name: "Master wand" },
  ],
  [
    { id: "parchment", name: "Parchment" },
    { id: "written-spell", name: "Written spell" },
    { id: "spell-scroll", name: "Spell scroll" },
    { id: "scroll-bundle", name: "Bundle of scrolls" },
    { id: "spellbook", name: "Spellbook" },
    { id: "spellbook-stack", name: "Stack of spellbooks" },
    { id: "grimoire", name: "Grimoire" },
    { id: "ancient-book", name: "Ancient book of magic" },
  ],
  [
    { id: "moon-seed", name: "Moon seed" },
    { id: "moon-sprout", name: "Moon sprout" },
    { id: "magical-herb", name: "Magical herb" },
    { id: "herb-bouquet", name: "Herb bouquet" },
    { id: "mandrake", name: "Mandrake" },
    { id: "moonflower", name: "Moonflower" },
    { id: "moonflower-vine", name: "Moonflower vine" },
    { id: "enchanted-plant", name: "Enchanted plant" },
  ],
  [
    { id: "cloudy-crystal", name: "Cloudy crystal" },
    { id: "polished-crystal", name: "Polished crystal" },
    { id: "rune-stone", name: "Rune stone" },
    { id: "rune-set", name: "Set of runes" },
    { id: "pendulum", name: "Pendulum" },
    { id: "magic-mirror", name: "Magic mirror" },
    { id: "crystal-ball", name: "Crystal ball" },
    { id: "orb-of-prophecy", name: "Orb of prophecy" },
  ],
  [
    { id: "broom-straw", name: "Broom straw" },
    { id: "broom-straw-bundle", name: "Broom straw bundle" },
    { id: "broom-head", name: "Broom head" },
    { id: "simple-broom", name: "Simple broom" },
    { id: "ribbon-broom", name: "Ribboned broom" },
    { id: "flying-broom", name: "Flying broom" },
    { id: "enchanted-broom", name: "Enchanted broom" },
    { id: "moonrider-broom", name: "Moonrider broom" },
  ],
  [
    { id: "plant-label", name: "Plant label" },
    { id: "ball-of-twine", name: "Ball of twine" },
    { id: "garden-trowel", name: "Garden trowel" },
    { id: "pruning-shears", name: "Pruning shears" },
    { id: "tool-belt", name: "Tool belt" },
    { id: "silver-watering-can", name: "Silver watering can" },
    { id: "glass-cloche", name: "Glass cloche" },
    { id: "master-gardeners-set", name: "Master gardener’s set" },
  ],
  [
    { id: "sleeping-bulb", name: "Sleeping bulb" },
    { id: "waking-bulb", name: "Waking bulb" },
    { id: "enchanted-bud", name: "Enchanted bud" },
    { id: "singing-bluebell", name: "Singing bluebell" },
    { id: "starlily", name: "Starlily" },
    { id: "snapping-bloom", name: "Snapping bloom" },
    { id: "moon-orchid", name: "Moon orchid" },
    { id: "queen-of-the-night", name: "Queen of the Night" },
  ],
  [
    { id: "vine-tendril", name: "Vine tendril" },
    { id: "leafy-vine", name: "Leafy vine" },
    { id: "coil-of-vine", name: "Coil of vine" },
    { id: "blossoming-vine", name: "Blossoming vine" },
    { id: "glowberry-vine", name: "Glowberry vine" },
    { id: "vine-wreath", name: "Vine wreath" },
    { id: "vine-swing", name: "Vine swing" },
    { id: "living-archway", name: "Living archway" },
  ],
  [
    { id: "glowing-spore", name: "Glowing spore" },
    { id: "baby-mushroom", name: "Baby mushroom" },
    { id: "spotted-mushroom", name: "Spotted mushroom" },
    { id: "mushroom-cluster", name: "Mushroom cluster" },
    { id: "glowcap", name: "Glowcap" },
    { id: "fairy-ring", name: "Fairy ring" },
    { id: "mushroom-cottage", name: "Mushroom cottage" },
    { id: "moonlit-grove", name: "Moonlit grove" },
  ],
  [
    { id: "glimmer", name: "Glimmer" },
    { id: "firefly", name: "Firefly" },
    { id: "jar-of-fireflies", name: "Jar of fireflies" },
    { id: "fairy-light", name: "Fairy light" },
    { id: "string-of-fairy-lights", name: "String of fairy lights" },
    { id: "fairy-lantern", name: "Fairy lantern" },
    { id: "lantern-tree", name: "Lantern tree" },
    { id: "fairy-chandelier", name: "Fairy chandelier" },
  ],
  [
    { id: "shimmering-egg", name: "Shimmering egg" },
    { id: "silver-caterpillar", name: "Silver caterpillar" },
    { id: "silver-chrysalis", name: "Silver chrysalis" },
    { id: "dusk-moth", name: "Dusk moth" },
    { id: "moonwing", name: "Moonwing" },
    { id: "pair-of-moonwings", name: "Pair of moonwings" },
    { id: "moonwing-garden", name: "Moonwing garden" },
    { id: "moonwing-queen", name: "Moonwing queen" },
  ],
  [
    { id: "speck-of-stardust", name: "Speck of stardust" },
    { id: "pinch-of-stardust", name: "Pinch of stardust" },
    { id: "pouch-of-stardust", name: "Pouch of stardust" },
    { id: "stardust-hourglass", name: "Stardust hourglass" },
    { id: "falling-star", name: "Falling star" },
    { id: "star-in-a-jar", name: "Star in a jar" },
    { id: "star-fountain", name: "Star fountain" },
    { id: "heart-of-a-star", name: "Heart of a star" },
  ],
  [
    { id: "glass-lens", name: "Glass lens" },
    { id: "magnifying-glass", name: "Magnifying glass" },
    { id: "opera-glasses", name: "Opera glasses" },
    { id: "spyglass", name: "Spyglass" },
    { id: "star-sextant", name: "Star sextant" },
    { id: "brass-telescope", name: "Brass telescope" },
    { id: "rolling-telescope", name: "Rolling telescope" },
    { id: "royal-telescope", name: "Royal telescope" },
  ],
  [
    { id: "sky-pebble", name: "Sky pebble" },
    { id: "moon-rock", name: "Moon rock" },
    { id: "small-meteorite", name: "Small meteorite" },
    { id: "glowing-meteorite", name: "Glowing meteorite" },
    { id: "star-geode", name: "Star geode" },
    { id: "comet", name: "Comet" },
    { id: "caged-comet", name: "Caged comet" },
    { id: "sky-island", name: "Sky island" },
  ],
  [
    { id: "star-pin", name: "Star pin" },
    { id: "star-thread", name: "Star thread" },
    { id: "star-card", name: "Star card" },
    { id: "star-chart", name: "Star chart" },
    { id: "star-atlas", name: "Star atlas" },
    { id: "star-globe", name: "Star globe" },
    { id: "constellation-tapestry", name: "Constellation tapestry" },
    { id: "living-constellation", name: "Living constellation" },
  ],
  [
    { id: "silver-bead", name: "Silver bead" },
    { id: "star-charm", name: "Star charm" },
    { id: "moon-ring", name: "Moon ring" },
    { id: "star-earrings", name: "Star earrings" },
    { id: "moon-pendant", name: "Moon pendant" },
    { id: "sun-brooch", name: "Sun brooch" },
    { id: "night-sky-necklace", name: "Night sky necklace" },
    { id: "celestial-crown", name: "Celestial crown" },
  ],
  [
    { id: "cloud-marble", name: "Cloud marble" },
    { id: "tiny-moon", name: "Tiny moon" },
    { id: "little-planet", name: "Little planet" },
    { id: "ringed-planet", name: "Ringed planet" },
    { id: "pair-of-planets", name: "Pair of planets" },
    { id: "planet-mobile", name: "Planet mobile" },
    { id: "clockwork-planets", name: "Clockwork planets" },
    { id: "pocket-galaxy", name: "Pocket galaxy" },
  ],
  [
    { id: "key-tag", name: "Key tag" },
    { id: "rusty-key", name: "Rusty key" },
    { id: "brass-key", name: "Brass key" },
    { id: "ring-of-keys", name: "Ring of keys" },
    { id: "moon-key", name: "Moon key" },
    { id: "winged-key", name: "Winged key" },
    { id: "clockwork-key", name: "Clockwork key" },
    { id: "key-to-every-door", name: "Key to every door" },
  ],
  [
    { id: "crumpled-page", name: "Crumpled page" },
    { id: "muttering-note", name: "Muttering note" },
    { id: "grumpy-booklet", name: "Grumpy booklet" },
    { id: "snoring-book", name: "Snoring book" },
    { id: "biting-book", name: "Biting book" },
    { id: "chained-book", name: "Book in chains" },
    { id: "flying-book", name: "Flying book" },
    { id: "book-dragon", name: "Book dragon" },
  ],
  [
    { id: "downy-feather", name: "Downy feather" },
    { id: "raven-feather", name: "Raven feather" },
    { id: "simple-quill", name: "Simple quill" },
    { id: "silver-quill", name: "Silver quill" },
    { id: "peacock-quill", name: "Peacock quill" },
    { id: "quill-and-inkpot", name: "Quill and inkpot" },
    { id: "self-writing-quill", name: "Self-writing quill" },
    { id: "phoenix-quill", name: "Phoenix quill" },
  ],
  [
    { id: "paper-scrap", name: "Paper scrap" },
    { id: "torn-page", name: "Torn page" },
    { id: "mended-page", name: "Mended page" },
    { id: "painted-page", name: "Painted page" },
    { id: "sewn-manuscript", name: "Sewn manuscript" },
    { id: "manuscript-case", name: "Manuscript in a case" },
    { id: "golden-manuscript", name: "Golden manuscript" },
    { id: "lost-story", name: "The lost story" },
  ],
  [
    { id: "drop-of-sealing-wax", name: "Drop of sealing wax" },
    { id: "stick-of-sealing-wax", name: "Stick of sealing wax" },
    { id: "wax-seal", name: "Wax seal" },
    { id: "seal-stamp", name: "Seal stamp" },
    { id: "sealed-letter", name: "Sealed letter" },
    { id: "ribbon-seal", name: "Ribbon seal" },
    { id: "stone-seal", name: "Stone seal" },
    { id: "great-seal", name: "Great seal of the archives" },
  ],
  [
    { id: "ancient-coin", name: "Ancient coin" },
    { id: "clay-cat", name: "Clay cat" },
    { id: "bronze-amulet", name: "Bronze amulet" },
    { id: "silver-bell", name: "Silver bell" },
    { id: "endless-teacup", name: "Endless teacup" },
    { id: "puzzle-box", name: "Puzzle box" },
    { id: "enchanted-music-box", name: "Enchanted music box" },
    { id: "pocket-door", name: "Pocket door" },
  ],
  [
    { id: "loose-ribbon", name: "Loose ribbon" },
    { id: "paper-bookmark", name: "Paper bookmark" },
    { id: "tassel-bookmark", name: "Bookmark with a tassel" },
    { id: "leather-bookmark", name: "Leather bookmark" },
    { id: "flower-bookmark", name: "Pressed flower bookmark" },
    { id: "silver-bookmark", name: "Silver bookmark" },
    { id: "star-bookmark", name: "Star bookmark" },
    { id: "endless-bookmark", name: "Bookmark that remembers" },
  ],
  [
    { id: "tea-leaf", name: "Tea leaf" },
    { id: "tea-pouch", name: "Tea pouch" },
    { id: "tea-tin", name: "Tea tin" },
    { id: "round-teapot", name: "Round teapot" },
    { id: "tea-tray", name: "Tea tray" },
    { id: "cake-stand", name: "Cake stand" },
    { id: "tea-trolley", name: "Tea trolley" },
    { id: "midnight-tea-party", name: "Midnight tea party" },
  ],
  [
    { id: "folded-corner", name: "Folded corner" },
    { id: "paper-boat", name: "Paper boat" },
    { id: "paper-flower", name: "Paper flower" },
    { id: "paper-fox", name: "Paper fox" },
    { id: "paper-lamp", name: "Paper lamp" },
    { id: "paper-ship", name: "Paper ship" },
    { id: "paper-theatre", name: "Paper theatre" },
    { id: "paper-kingdom", name: "Paper kingdom" },
  ],
  [
    { id: "ink-spot", name: "Ink spot" },
    { id: "first-letter", name: "First letter" },
    { id: "small-word", name: "Small word" },
    { id: "half-sentence", name: "Half a sentence" },
    { id: "whole-sentence", name: "Whole sentence" },
    { id: "written-page", name: "Written page" },
    { id: "last-chapter", name: "Last chapter" },
    { id: "the-ending", name: "The ending" },
  ],
  [
    { id: "zodiac-pinch-of-stardust", name: "Golden stardust" },
    { id: "zodiac-stardust-pouch", name: "Stardust pouch" },
    { id: "zodiac-fallen-star", name: "Fallen star" },
    { id: "zodiac-shooting-star", name: "Shooting star" },
    { id: "zodiac-celestial-star-cluster", name: "Celestial star cluster" },
    { id: "zodiac-golden-crescent", name: "Golden crescent" },
    { id: "zodiac-moon-and-stars-ornament", name: "Moon and stars ornament" },
    { id: "zodiac-celestial-tiara", name: "Celestial tiara" },
    { id: "zodiac-enchanted-star-crown", name: "Enchanted star crown" },
    { id: "zodiac-crown-of-the-cosmos", name: "Crown of the cosmos" },
  ],
  [
    { id: "zodiac-candle-wick", name: "Candle wick" },
    { id: "zodiac-small-purple-candle", name: "Small purple candle" },
    { id: "zodiac-golden-star-candle", name: "Golden star candle" },
    { id: "zodiac-moon-candle", name: "Moon candle" },
    { id: "zodiac-celestial-candle-trio", name: "Celestial candle trio" },
    { id: "zodiac-zodiac-lantern", name: "Zodiac lantern" },
    { id: "zodiac-floating-star-lantern", name: "Floating star lantern" },
    { id: "zodiac-enchanted-moon-lamp", name: "Enchanted moon lamp" },
    { id: "zodiac-golden-celestial-candelabra", name: "Golden celestial candelabra" },
    { id: "zodiac-eternal-starlight", name: "Eternal starlight" },
  ],
  [
    { id: "zodiac-crystal-shard", name: "Violet shard" },
    { id: "zodiac-moonstone", name: "Moonstone" },
    { id: "zodiac-polished-celestial-crystal", name: "Polished celestial crystal" },
    { id: "zodiac-crystal-cluster", name: "Violet crystal cluster" },
    { id: "zodiac-star-geode", name: "Violet geode" },
    { id: "zodiac-floating-crystal", name: "Floating crystal" },
    { id: "zodiac-crystal-obelisk", name: "Crystal obelisk" },
    { id: "zodiac-celestial-orb", name: "Celestial orb" },
    { id: "zodiac-enchanted-crystal-sphere", name: "Enchanted crystal sphere" },
    { id: "zodiac-heart-of-the-universe", name: "Heart of the universe" },
  ],
  [
    { id: "zodiac-golden-bead", name: "Golden bead" },
    { id: "zodiac-star-charm", name: "Golden star charm" },
    { id: "zodiac-crescent-moon-charm", name: "Crescent moon charm" },
    { id: "zodiac-celestial-earrings", name: "Celestial earrings" },
    { id: "zodiac-moonstone-ring", name: "Moonstone ring" },
    { id: "zodiac-zodiac-bracelet", name: "Zodiac bracelet" },
    { id: "zodiac-constellation-necklace", name: "Constellation necklace" },
    { id: "zodiac-celestial-locket", name: "Celestial locket" },
    { id: "zodiac-enchanted-zodiac-pendant", name: "Enchanted zodiac pendant" },
    { id: "zodiac-amulet-of-the-twelve", name: "Amulet of the twelve" },
  ],
  [
    { id: "zodiac-blank-parchment", name: "Blank parchment" },
    { id: "zodiac-zodiac-sketch", name: "Zodiac sketch" },
    { id: "zodiac-constellation-scroll", name: "Constellation scroll" },
    { id: "zodiac-birth-chart", name: "Birth chart" },
    { id: "zodiac-celestial-map", name: "Celestial map" },
    { id: "zodiac-astrology-journal", name: "Astrology journal" },
    { id: "zodiac-zodiac-handbook", name: "Zodiac handbook" },
    { id: "zodiac-enchanted-star-tome", name: "Enchanted star tome" },
    { id: "zodiac-book-of-the-twelve-signs", name: "Book of the twelve signs" },
    { id: "zodiac-grand-zodiac-atlas", name: "Grand zodiac atlas" },
  ],
  [
    { id: "zodiac-star-fragment", name: "Star fragment" },
    { id: "zodiac-celestial-feather", name: "Celestial feather" },
    { id: "zodiac-tiny-star-filled-nest", name: "Tiny star-filled nest" },
    { id: "zodiac-celestial-egg", name: "Celestial egg" },
    { id: "zodiac-glowing-constellation-egg", name: "Glowing constellation egg" },
    { id: "zodiac-enchanted-zodiac-egg", name: "Enchanted zodiac egg" },
    { id: "zodiac-cracked-magical-egg", name: "Cracked magical egg" },
    { id: "zodiac-sleeping-star-spirit", name: "Sleeping star spirit" },
    { id: "zodiac-awakened-star-spirit", name: "Awakened star spirit" },
    { id: "zodiac-zodiac-guardian-summoning-orb", name: "Guardian summoning orb" },
  ],
];

/** Pieces that stay on the board and make new items when tapped. */
const generators: Generator[] = [
  { id: "toolbox", name: "Toolbox", produces: "mallet", changes: true },
  { id: "twig-tree", name: "Twig tree", produces: "twig", changes: true },
  { id: "inkwell", name: "Inkwell", produces: "page", changes: true },
];

/** These arrive with the stage that needs them. See quests.ts. */
const roomGenerators: Generator[] = [
  { id: "furniture-crate", name: "Furniture crate", produces: "chair-frame" },
  {
    id: "sewing-basket",
    name: "Sewing basket",
    produces: "needle",
    surprise: "button",
  },
  { id: "candlemaker-box", name: "Candlemaker box", produces: "wax" },
  {
    id: "gardening-basket",
    name: "Gardening basket",
    produces: "seed",
    surprise: "caterpillar",
  },
  { id: "wheelbarrow", name: "Wheelbarrow", produces: "pebble" },
  { id: "rain-barrel", name: "Rain barrel", produces: "raindrop" },
  { id: "flower-cart", name: "Flower cart", produces: "petal" },
  { id: "rope-crate", name: "Wooden crate", produces: "rope" },
  { id: "hay-barrel", name: "Hay barrel", produces: "straw" },
  { id: "fruit-basket", name: "Fruit basket", produces: "berry" },
  { id: "book-pile", name: "Pile of books", produces: "paper" },
  { id: "mossy-rocks", name: "Mossy rocks", produces: "crystal-shard" },
  { id: "linen-chest", name: "Linen chest", produces: "dragon-fabric" },
  { id: "broom-cupboard", name: "Broom cupboard", produces: "broom-straw" },
  { id: "school-satchel", name: "School satchel", produces: "parchment" },
  { id: "moonlit-planter", name: "Moonlit planter", produces: "moon-seed" },
  { id: "vial-crate", name: "Vial crate", produces: "empty-vial" },
  { id: "wandmaker-box", name: "Wandmaker’s box", produces: "willow-twig" },
  { id: "velvet-pouch", name: "Velvet pouch", produces: "cloudy-crystal" },
  { id: "potting-crate", name: "Potting crate", produces: "plant-label" },
  { id: "bulb-basket", name: "Bulb basket", produces: "sleeping-bulb" },
  { id: "tangled-urn", name: "Tangled urn", produces: "vine-tendril" },
  { id: "mossy-log", name: "Mossy log", produces: "glowing-spore" },
  { id: "firefly-trunk", name: "Firefly trunk", produces: "glimmer" },
  { id: "silk-nest", name: "Silk nest", produces: "shimmering-egg" },
  { id: "star-bucket", name: "Star bucket", produces: "speck-of-stardust" },
  { id: "map-basket", name: "Map basket", produces: "star-pin" },
  { id: "lens-case", name: "Lens case", produces: "glass-lens" },
  { id: "meteorite-crate", name: "Meteorite crate", produces: "sky-pebble" },
  { id: "jewel-box", name: "Jewel box", produces: "silver-bead" },
  { id: "planet-chest", name: "Planet chest", produces: "cloud-marble" },
  { id: "key-box", name: "Key box", produces: "key-tag" },
  { id: "rattling-trunk", name: "Rattling trunk", produces: "crumpled-page" },
  { id: "feather-basket", name: "Feather basket", produces: "downy-feather" },
  { id: "archive-box", name: "Archive box", produces: "paper-scrap" },
  { id: "sealing-set", name: "Sealing set", produces: "drop-of-sealing-wax" },
  { id: "relic-suitcase", name: "Relic suitcase", produces: "ancient-coin" },
  { id: "ribbon-drawer", name: "Ribbon drawer", produces: "loose-ribbon" },
  { id: "tea-cupboard", name: "Tea cupboard", produces: "tea-leaf" },
  {
    id: "paper-stack",
    name: "Stack of coloured paper",
    produces: "folded-corner",
  },
  { id: "type-case", name: "Type case", produces: "ink-spot" },
  {
    id: "zodiac-stardust-chest",
    name: "Stardust chest",
    produces: "zodiac-pinch-of-stardust",
    changes: true,
  },
  {
    id: "zodiac-candle-cabinet",
    name: "Candle cabinet",
    produces: "zodiac-candle-wick",
    changes: true,
  },
  {
    id: "zodiac-crystal-cabinet",
    name: "Crystal cabinet",
    produces: "zodiac-crystal-shard",
    changes: true,
  },
  {
    id: "zodiac-enchanted-jewellery-box",
    name: "Enchanted jewellery box",
    produces: "zodiac-golden-bead",
    changes: true,
  },
  {
    id: "zodiac-astrologers-desk",
    name: "Astrologer’s desk",
    produces: "zodiac-blank-parchment",
    changes: true,
  },
  {
    id: "zodiac-celestial-nest",
    name: "Celestial nest",
    produces: "zodiac-star-fragment",
    changes: true,
  },
];

/** Items with another ID in older saves. */
export const renamed: Record<string, string> = { "wood-basket": "twig-tree" };

export const imagePath = (id: string) => `assets/merge-items/${id}.webp`;

const chainItems: MergeItem[] = [...chains, ...roomChains].flatMap((chain) =>
  chain.map(({ id, name, energy }, index) => ({
    id,
    name,
    energy,
    level: index + 1,
    image: imagePath(id),
    mergesInto: chain[index + 1]?.id ?? null,
  })),
);

export const items: MergeItem[] = [
  ...chainItems,
  ...[...generators, ...roomGenerators].map(
    ({ changes, ...generator }): MergeItem => ({
      ...generator,
      ...(changes && {
        grown: [`${generator.id}-medium`, `${generator.id}-large`],
      }),
      level: 1,
      image: imagePath(generator.id),
      mergesInto: null,
    }),
  ),
];

/** The generators that every board has. */
export const generatorIds = generators.map(({ id }) => id);

/** Everything that is tidied away when a room is finished. */
export const roomItemIds = new Set(
  [...roomChains.flat(), ...roomGenerators].map(({ id }) => id),
);

const itemsById = new Map(items.map((item) => [item.id, item]));

export function isItemId(id: unknown): id is string {
  return typeof id === "string" && itemsById.has(id);
}

export function getItem(id: string): MergeItem {
  const item = itemsById.get(id);
  if (!item) throw new Error(`Unknown item: ${id}`);
  return item;
}

/** A generator and everything it can lead to, for when it leaves the board. */
export function everythingFrom(generatorId: string): string[] {
  const { produces, surprise } = getItem(generatorId);
  const found = [generatorId];
  for (const first of [produces, surprise]) {
    for (let id = first; id; id = getItem(id).mergesInto ?? undefined) {
      found.push(id);
    }
  }
  return found;
}
