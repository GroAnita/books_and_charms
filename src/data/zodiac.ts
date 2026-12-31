/** Twelve signs in the order they have on the wheel, clockwise from the top. */
export const signs = [
  { id: "aries", name: "Aries", element: "fire", guardian: "a little fire ram", says: "I will go first! Where are we going?" },
  { id: "taurus", name: "Taurus", element: "earth", guardian: "a mossy baby bull", says: "Is it supper soon? I can wait. A little." },
  { id: "gemini", name: "Gemini", element: "air", guardian: "Castor and Pollux, the twin dragons", says: "Hello! And hello from me, too!" },
  { id: "cancer", name: "Cancer", element: "water", guardian: "a moon crystal crab", says: "I brought my own house. May I stay?" },
  { id: "leo", name: "Leo", element: "fire", guardian: "a golden lion cub", says: "That was my best roar. Were you scared? No?" },
  { id: "virgo", name: "Virgo", element: "earth", guardian: "a flower fairy", says: "What a lovely shelf. May I sort it by colour?" },
  { id: "libra", name: "Libra", element: "air", guardian: "two enchanted owls", says: "We agree on everything. No, we do not." },
  { id: "scorpio", name: "Scorpio", element: "water", guardian: "an amethyst scorpion", says: "I know a secret. I will tell you on Thursday." },
  { id: "sagittarius", name: "Sagittarius", element: "fire", guardian: "a baby winged horse", says: "I flew! Well, I hopped. It was a high hop." },
  { id: "capricorn", name: "Capricorn", element: "earth", guardian: "a little sea-goat", says: "I climb mountains. The wet kind, too." },
  { id: "aquarius", name: "Aquarius", element: "air", guardian: "a water spirit", says: "I had an idea in the egg. I had nine, in fact." },
  { id: "pisces", name: "Pisces", element: "water", guardian: "two enchanted koi", says: "We dreamt about you. You had kind hands." },
] as const;

/** What an egg dreams of, and needs before it can hatch. */
const dreams = {
  fire: ["zodiac-celestial-candle-trio", "zodiac-zodiac-lantern"],
  earth: ["zodiac-star-geode", "zodiac-floating-crystal"],
  air: ["zodiac-celestial-map", "zodiac-astrology-journal"],
  water: ["zodiac-moonstone-ring", "zodiac-zodiac-bracelet"],
};

/** The four pieces that wake the guardian of a sign. */
export function dreamOf(id: SignId): string[] {
  const { element } = signs.find((sign) => sign.id === id)!;
  return [
    ...dreams[element],
    "zodiac-golden-crescent",
    "zodiac-cracked-magical-egg",
  ];
}

/** The big wishes, which come true in this order. */
export const wishes = [
  {
    /** How many guardians have to be awake first. */
    awake: 4,
    itemId: "zodiac-eternal-starlight",
    asks: "The little ones are a bit afraid of the dark. Orion too, but do not tell him.",
    says: "Look at the lanterns! There are stars in them now.",
  },
  {
    awake: 8,
    itemId: "zodiac-heart-of-the-universe",
    asks: "Eight of them, and all of them dance. The old floor would like to join in.",
    says: "Watch the floor. It remembers every sign, one after the other.",
  },
  {
    awake: 12,
    itemId: "zodiac-amulet-of-the-twelve",
    asks: "All twelve are awake. The wheel would like to turn once more, all the way round.",
    says: "It turns! Come quickly, they are all here.",
  },
] as const;

export type SignId = (typeof signs)[number]["id"];

export function findSign(id: unknown) {
  return signs.find((sign) => sign.id === id);
}

/** Named after files in public/assets/familiars/. */
export const eggOf = (id: SignId) => `zodiac-${id}-egg`;
export const guardianOf = (id: SignId) => `zodiac-${id}-guardian`;
export const medallionOf = (id: SignId) => `zodiac-${id}-medallion`;
