export interface Challenge {
  /** Saved with a player's card, so never change it once released. */
  id: string;
  /** Reads well after "Read ", for example "a book with a blue cover". */
  text: string;
  icon: string;
}

export const challenges: Challenge[] = [
  // Cover
  { id: "blue-cover", text: "a book with a blue cover", icon: "📘" },
  { id: "green-cover", text: "a book with a green cover", icon: "📗" },
  { id: "red-cover", text: "a book with a red cover", icon: "📕" },
  { id: "flower-cover", text: "a book with flowers on the cover", icon: "🌸" },
  { id: "animal-cover", text: "a book with an animal on the cover", icon: "🦊" },
  { id: "gold-cover", text: "a book with gold on the cover", icon: "✨" },
  // Title
  { id: "one-word-title", text: "a book with a one-word title", icon: "🏷️" },
  { id: "moon-title", text: "a book with “moon” in the title", icon: "🌙" },
  { id: "name-title", text: "a book with a name in the title", icon: "✍️" },
  { id: "number-title", text: "a book with a number in the title", icon: "🔢" },
  { id: "colour-title", text: "a book with a colour in the title", icon: "🎨" },
  // Genre
  { id: "cozy-fantasy", text: "a cozy fantasy", icon: "🍄" },
  { id: "romance", text: "a romance", icon: "💗" },
  { id: "mystery", text: "a mystery", icon: "🔍" },
  { id: "rare-genre", text: "a genre you rarely explore", icon: "🧭" },
  { id: "poetry", text: "a book of poems", icon: "🪶" },
  { id: "true-story", text: "a true story", icon: "📰" },
  { id: "short-stories", text: "a book of short stories", icon: "📑" },
  { id: "graphic-novel", text: "a graphic novel", icon: "💬" },
  { id: "classic", text: "a classic", icon: "🏛️" },
  // Author
  { id: "new-author", text: "a book by a new-to-you author", icon: "👋" },
  { id: "favourite-author", text: "a book by a favourite author", icon: "⭐" },
  { id: "debut", text: "an author’s first book", icon: "🌱" },
  // To-be-read pile
  { id: "oldest-unread", text: "your oldest unread book", icon: "🕰️" },
  { id: "newest-unread", text: "the newest book on your shelf", icon: "🎁" },
  { id: "meaning-to-read", text: "a book you keep meaning to read", icon: "🔖" },
  { id: "borrowed", text: "a borrowed book", icon: "🤝" },
  { id: "reread", text: "an old favourite again", icon: "☕" },
  // Length and format
  { id: "under-250", text: "a book under 250 pages", icon: "📄" },
  { id: "over-500", text: "a book over 500 pages", icon: "🧱" },
  { id: "audiobook", text: "an audiobook", icon: "🎧" },
  { id: "series", text: "a book in a series", icon: "🔗" },
  // Surprise
  { id: "no-blurb", text: "a book without reading the blurb", icon: "🎲" },
  { id: "friend-pick", text: "a book a friend recommends", icon: "💌" },
  { id: "first-line", text: "a book you pick by its first line", icon: "💭" },
  // Seasons and places
  { id: "autumn", text: "a book that feels like autumn", icon: "🍂" },
  { id: "winter", text: "a book set in winter", icon: "❄️" },
  { id: "summer", text: "a book that feels like summer", icon: "☀️" },
  { id: "another-country", text: "a book set in another country", icon: "🌍" },
  { id: "by-the-sea", text: "a book set by the sea", icon: "🌊" },
  // Magical and cozy
  { id: "witch", text: "a book with a witch", icon: "🧹" },
  { id: "dragon", text: "a book with a dragon", icon: "🐉" },
  { id: "ghost", text: "a book with a ghost", icon: "👻" },
  { id: "forest", text: "a book with a magical forest", icon: "🌲" },
  { id: "cat", text: "a book with a cat", icon: "🐈" },
  { id: "bookshop", text: "a book with a bookshop or library", icon: "📚" },
  { id: "food", text: "a book that makes you hungry", icon: "🧁" },
  { id: "adventure", text: "a book with a big adventure", icon: "⛰️" },
  // Midnight
  { id: "dark-fantasy", text: "a dark fantasy", icon: "🗡️" },
  { id: "vampire", text: "a book with a vampire", icon: "🦇" },
  { id: "black-cover", text: "a book with a black cover", icon: "🖤" },
  { id: "gothic", text: "a gothic story", icon: "🥀" },
  { id: "secrets", text: "a book full of secrets", icon: "🗝️" },
  { id: "curse", text: "a book with a curse", icon: "🔮" },
  { id: "after-dark", text: "a book you read after dark", icon: "🕯️" },
  // Comfort
  { id: "happy-ending", text: "a book with a happy ending", icon: "🌈" },
  { id: "small-town", text: "a book set in a small town", icon: "🏡" },
  { id: "found-family", text: "a book about a found family", icon: "🫶" },
  { id: "tea", text: "a book to enjoy with tea", icon: "🫖" },
  { id: "cozy-mystery", text: "a cozy mystery", icon: "🧶" },
  { id: "pastel-cover", text: "a book with a pastel cover", icon: "🎀" },
  // Epic
  { id: "epic-fantasy", text: "an epic fantasy", icon: "⚔️" },
  { id: "quest", text: "a book with a quest", icon: "🏹" },
  { id: "map", text: "a book with a map inside", icon: "🗺️" },
  { id: "unlikely-hero", text: "a book with an unlikely hero", icon: "🛡️" },
  { id: "castle", text: "a book with a castle", icon: "🏰" },
  { id: "magic-school", text: "a book with a school of magic", icon: "🪄" },
  { id: "treasure", text: "a book with a treasure", icon: "💎" },
  // Autumn
  { id: "orange-cover", text: "a book with an orange cover", icon: "🧡" },
  { id: "leaf-cover", text: "a book with leaves on the cover", icon: "🍁" },
  { id: "rainy-day", text: "a book you read on a rainy day", icon: "☔" },
  { id: "school", text: "a book set at a school", icon: "🏫" },
  { id: "old-house", text: "a book set in an old house", icon: "🏚️" },
  { id: "halloween", text: "a book for Halloween", icon: "🎃" },
  { id: "atmosphere", text: "a book with a misty, moody feel", icon: "🌫️" },
  // From your own shelves
  { id: "was-a-gift", text: "a book you were given", icon: "🎀" },
  { id: "put-down", text: "a book you once put down", icon: "⏸️" },
  {
    id: "bought-for-cover",
    text: "a book you bought for its cover",
    icon: "🖼️",
  },
  {
    id: "picked-from-shelf",
    text: "a book a friend picks from your shelf",
    icon: "👉",
  },
  {
    id: "unread-favourite",
    text: "an unread book by a favourite author",
    icon: "💛",
  },
  // Animals
  { id: "cat-cover", text: "a book with a cat on the cover", icon: "🐾" },
  { id: "dog", text: "a book with a dog", icon: "🐕" },
  { id: "bird", text: "a book with a bird", icon: "🦉" },
  { id: "horse", text: "a book with a horse", icon: "🐎" },
  { id: "talking-animal", text: "a book with a talking animal", icon: "🐸" },
  { id: "animal-narrator", text: "a story told by an animal", icon: "🐭" },
  {
    id: "animal-friendship",
    text: "a book about an animal friendship",
    icon: "🐻",
  },
  { id: "magical-creature", text: "a book with a magical creature", icon: "🦄" },
  { id: "wild-animals", text: "a book about wild animals", icon: "🐺" },
  // Around the world
  { id: "translated", text: "a translated book", icon: "🔤" },
  { id: "africa", text: "a book set in Africa", icon: "🦁" },
  { id: "asia", text: "a book set in Asia", icon: "🏮" },
  { id: "europe", text: "a book set in Europe", icon: "🚲" },
  { id: "north-america", text: "a book set in North America", icon: "🗽" },
  { id: "south-america", text: "a book set in South America", icon: "🦜" },
  { id: "oceania", text: "a book set in Oceania", icon: "🐨" },
  { id: "dream-trip", text: "a book set where you want to travel", icon: "🧳" },
  { id: "big-city", text: "a book set in a big city", icon: "🌆" },
  { id: "journey", text: "a book about a long journey", icon: "🚂" },
  {
    id: "author-abroad",
    text: "a book by an author from another country",
    icon: "✈️",
  },
];

const challengesById = new Map(challenges.map((entry) => [entry.id, entry]));

export function findChallenge(id: string): Challenge | undefined {
  return challengesById.get(id);
}
