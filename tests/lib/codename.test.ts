import { describe, expect, it } from "vitest";
import {
  FIRST_WORDS,
  SECOND_WORDS,
  THIRD_WORDS,
  generateCodename,
} from "@/lib/codename";

const sets = [FIRST_WORDS, SECOND_WORDS, THIRD_WORDS];

describe("codename word sets", () => {
  it("contain only single capitalised words", () => {
    for (const word of sets.flat()) {
      expect(word).toMatch(/^[A-Z][a-z]+$/);
    }
  });

  it("contain no duplicates within or across sets", () => {
    const all = sets.flat();
    expect(new Set(all).size).toBe(all.length);
  });
});

describe("generateCodename", () => {
  it("joins one word from each set using the provided rng", () => {
    const rng = () => 0;
    expect(generateCodename(rng)).toBe(
      FIRST_WORDS[0] + SECOND_WORDS[0] + THIRD_WORDS[0],
    );
  });

  it("returns a PascalCase string built from one word of each set", () => {
    const codename = generateCodename();
    expect(codename).toMatch(/^[A-Z][a-z]+[A-Z][a-z]+[A-Z][a-z]+$/);
    expect(
      FIRST_WORDS.some((a) =>
        SECOND_WORDS.some(
          (b) =>
            codename.startsWith(a + b) &&
            THIRD_WORDS.includes(codename.slice(a.length + b.length)),
        ),
      ),
    ).toBe(true);
  });
});
