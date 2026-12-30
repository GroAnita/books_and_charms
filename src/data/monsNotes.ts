/** Why Mons wants something. Each has to suit any piece. */
export const monsNotes = [
  "It is for a nap.",
  "Do not ask why.",
  "Odin has one. Now I need one.",
  "I will guard it. With my eyes closed.",
  "My last one rolled under the shelf.",
  "It would look nice beside my tail.",
  "I had a dream about it. It was a good dream.",
  "I would get it myself, but I just sat down.",
];

/** The same note all day, and another one on most other days. */
export function noteFor(day: string): string {
  const number = Number(day.replaceAll("-", ""));
  return monsNotes[number % monsNotes.length];
}
