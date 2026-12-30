/** Twelve signs in the order they have on the wheel, clockwise from the top. */
export const signs = [
  { id: "aries", name: "Aries", guardian: "a little fire ram", says: "I will go first! Where are we going?" },
  { id: "taurus", name: "Taurus", guardian: "a mossy baby bull", says: "Is it supper soon? I can wait. A little." },
  { id: "gemini", name: "Gemini", guardian: "Castor and Pollux, the twin dragons", says: "Hello! And hello from me, too!" },
  { id: "cancer", name: "Cancer", guardian: "a moon crystal crab", says: "I brought my own house. May I stay?" },
  { id: "leo", name: "Leo", guardian: "a golden lion cub", says: "That was my best roar. Were you scared? No?" },
  { id: "virgo", name: "Virgo", guardian: "a flower fairy", says: "What a lovely shelf. May I sort it by colour?" },
  { id: "libra", name: "Libra", guardian: "two enchanted owls", says: "We agree on everything. No, we do not." },
  { id: "scorpio", name: "Scorpio", guardian: "an amethyst scorpion", says: "I know a secret. I will tell you on Thursday." },
  { id: "sagittarius", name: "Sagittarius", guardian: "a baby winged horse", says: "I flew! Well, I hopped. It was a high hop." },
  { id: "capricorn", name: "Capricorn", guardian: "a little sea-goat", says: "I climb mountains. The wet kind, too." },
  { id: "aquarius", name: "Aquarius", guardian: "a water spirit", says: "I had an idea in the egg. I had nine, in fact." },
  { id: "pisces", name: "Pisces", guardian: "two enchanted koi", says: "We dreamt about you. You had kind hands." },
] as const;

export type SignId = (typeof signs)[number]["id"];

export function findSign(id: unknown) {
  return signs.find((sign) => sign.id === id);
}

/** Named after files in public/assets/familiars/. */
export const eggOf = (id: SignId) => `zodiac-${id}-egg`;
export const guardianOf = (id: SignId) => `zodiac-${id}-guardian`;
export const medallionOf = (id: SignId) => `zodiac-${id}-medallion`;
