import type { askers } from "./quests";

export interface Character {
  name: string;
  role: string;
  /** Said the first time they ask for help. Leave it out to skip the meeting. */
  greeting?: string;
}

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
};
