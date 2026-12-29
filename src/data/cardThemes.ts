export type ThemeId =
  | "mixed"
  | "midnight"
  | "cozy"
  | "dragon"
  | "autumn"
  | "forgotten"
  | "cat"
  | "world";

export interface CardTheme {
  name: string;
  about: string;
  icon: string;
  /** Behind the free square. Dark enough for light text. */
  colour: string;
  /** IDs from challenges.ts. Missing when any challenge can turn up. */
  challenges?: string[];
}

/** The kinds of bingo card. Their IDs are saved, so do not change them later. */
export const cardThemes: Record<ThemeId, CardTheme> = {
  mixed: {
    name: "A Bit of Everything",
    about: "Surprises from every shelf.",
    icon: "✨",
    colour: "#4b2a5c",
  },
  midnight: {
    name: "The Midnight Reader",
    about: "Dark fantasy, witches and mysteries.",
    icon: "🌙",
    colour: "#232a5c",
    challenges: [
      "witch",
      "ghost",
      "mystery",
      "forest",
      "moon-title",
      "dark-fantasy",
      "vampire",
      "black-cover",
      "gothic",
      "secrets",
      "curse",
      "after-dark",
    ],
  },
  cozy: {
    name: "The Cozy Reader",
    about: "Romance, cozy fantasy and happy endings.",
    icon: "🌸",
    colour: "#8a3558",
    challenges: [
      "cozy-fantasy",
      "romance",
      "food",
      "bookshop",
      "flower-cover",
      "reread",
      "happy-ending",
      "small-town",
      "found-family",
      "tea",
      "cozy-mystery",
      "pastel-cover",
    ],
  },
  dragon: {
    name: "The Dragon’s Library",
    about: "Dragons, adventure and epic fantasy.",
    icon: "🐉",
    colour: "#1f5a45",
    challenges: [
      "dragon",
      "adventure",
      "over-500",
      "series",
      "gold-cover",
      "epic-fantasy",
      "quest",
      "map",
      "unlikely-hero",
      "castle",
      "magic-school",
      "treasure",
    ],
  },
  autumn: {
    name: "Autumn Reading",
    about: "Books for rainy days and falling leaves.",
    icon: "🍂",
    colour: "#8a4312",
    challenges: [
      "autumn",
      "witch",
      "ghost",
      "forest",
      "mystery",
      "orange-cover",
      "leaf-cover",
      "rainy-day",
      "school",
      "old-house",
      "halloween",
      "atmosphere",
    ],
  },
  forgotten: {
    name: "The Forgotten TBR",
    about: "Books already waiting on your shelves.",
    icon: "📚",
    colour: "#5f4022",
    challenges: [
      "oldest-unread",
      "newest-unread",
      "meaning-to-read",
      "no-blurb",
      "first-line",
      "under-250",
      "over-500",
      "was-a-gift",
      "put-down",
      "bought-for-cover",
      "picked-from-shelf",
      "unread-favourite",
    ],
  },
  cat: {
    name: "The Librarian’s Cat",
    about: "Animal companions and magical adventures.",
    icon: "🐈",
    colour: "#2b4f66",
    challenges: [
      "cat",
      "animal-cover",
      "adventure",
      "cat-cover",
      "dog",
      "bird",
      "horse",
      "talking-animal",
      "animal-narrator",
      "animal-friendship",
      "magical-creature",
      "wild-animals",
    ],
  },
  world: {
    name: "Around the World",
    about: "Books from many different countries.",
    icon: "🌍",
    colour: "#1d5870",
    challenges: [
      "another-country",
      "translated",
      "africa",
      "asia",
      "europe",
      "north-america",
      "south-america",
      "oceania",
      "dream-trip",
      "big-city",
      "journey",
      "author-abroad",
    ],
  },
};

export const themeIds = Object.keys(cardThemes) as ThemeId[];

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === "string" && Object.hasOwn(cardThemes, value);
}
