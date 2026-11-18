// Word sets for generating user codenames. Keep every word unique across all
// three sets, single-word and capitalised (e.g. "Swift").
export const FIRST_WORDS: readonly string[] = [
  "Swift",
  "Silent",
  "Shady",
  "Sly",
  "Bold",
  "Rogue",
  "Cunning",
  "Nimble",
  "Phantom",
  "Hidden",
  "Daring",
  "Wily",
  "Sneaky",
  "Slick",
  "Covert",
  "Stealthy",
  "Midnight",
  "Crafty",
  "Fearless",
  "Elusive",
];

export const SECOND_WORDS: readonly string[] = [
  "Velvet",
  "Golden",
  "Crimson",
  "Onyx",
  "Silver",
  "Scarlet",
  "Ivory",
  "Cobalt",
  "Emerald",
  "Amber",
  "Obsidian",
  "Copper",
  "Jade",
  "Indigo",
  "Ruby",
  "Ebony",
  "Marble",
  "Sapphire",
  "Azure",
  "Bronze",
];

export const THIRD_WORDS: readonly string[] = [
  "Falcon",
  "Fox",
  "Panther",
  "Raven",
  "Viper",
  "Badger",
  "Lynx",
  "Otter",
  "Magpie",
  "Jackal",
  "Cobra",
  "Ferret",
  "Owl",
  "Wolf",
  "Cat",
  "Heron",
  "Mongoose",
  "Raccoon",
  "Weasel",
  "Jaguar",
];

function pick<T>(words: readonly T[], rng: () => number): T {
  return words[Math.floor(rng() * words.length)];
}

export function generateCodename(rng: () => number = Math.random): string {
  return (
    pick(FIRST_WORDS, rng) + pick(SECOND_WORDS, rng) + pick(THIRD_WORDS, rng)
  );
}
