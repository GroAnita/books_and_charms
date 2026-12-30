import type { askers } from "./quests";

export interface Line {
  says: string;
  answer: string;
}

export interface Character {
  name: string;
  role: string;
  /** Said the first time they ask for help. Leave it out to skip the meeting. */
  greeting?: string;
  /** Said instead by someone who has more to say, with what the player answers. */
  welcome?: Line[];
}

/**
 * What the last shopkeeper says at the first meeting, and what the player
 * answers. It is shown once, and can be read again in the story so far.
 */
export const firstMeeting: Line[] = [
  {
    says: "Oh! You turned the page. I had so hoped that somebody would.",
    answer: "Hello!",
  },
  {
    says: "I am Juniper. I used to have a bookshop. I believe you have been looking after it.",
    answer: "Nice to meet you!",
  },
  {
    says: "This book is about you, you see. It is very good. It only lacks an ending.",
    answer: "About me?",
  },
  { says: "Shall we write it together?", answer: "Yes, let’s!" },
];

/** The people and cats who come back in several rooms. See WORLD.md. */
export const characters: Partial<
  Record<(typeof askers)[number], Character>
> = {
  mons: { name: "Mons", role: "Keeper of secrets" },
  odin: { name: "Odin", role: "Collector of odd treasures" },
  witch: {
    name: "Professor Elara Nightbloom",
    role: "Herbology, enchantments and spellcasting",
    greeting: "Every great spell begins with a little curiosity.",
  },
  warlock: {
    name: "Professor Rowan Ashwick",
    role: "Alchemy, potions and wand crafting",
    greeting: "That was supposed to happen. Probably.",
  },
  // Has a first meeting of four lines instead of a greeting.
  shopkeeper: { name: "Juniper Page", role: "Keeper of the bookshop" },
  selene: {
    name: "Selene",
    role: "Keeper of the eggs",
    welcome: [
      {
        says: "Every star has a story, and every story has a guardian.",
        answer: "Who are you?",
      },
      {
        says: "I am Selene. This sanctuary has forgotten its light.",
        answer: "Oh no!",
      },
      { says: "Will you help us remember?", answer: "Yes, I will!" },
    ],
  },
  orion: {
    name: "Orion",
    role: "Keeper of the wheel",
    greeting: "The wheel is not broken. It is resting. In several pieces.",
  },
};
