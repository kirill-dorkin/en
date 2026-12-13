import assert from "node:assert/strict";
import test from "node:test";

import { buildChallenges } from "./lesson-builder";

test("buildChallenges", () => {
  const words = [
    { en: "cat", ru: "кошка" },
    { en: "kitty", ru: "кошка" }, // same translation must never be a wrong option
    { en: "dog", ru: "собака" },
    { en: "bird", ru: "птица" },
  ];
  const challenges = buildChallenges(words);

  assert.equal(challenges.length, 8);
  for (const challenge of challenges) {
    assert.equal(challenge.options.filter((o) => o.correct).length, 1);
    assert.equal(challenge.options.length, 3);
    const texts = challenge.options.map((o) => o.text);
    assert.equal(new Set(texts).size, texts.length);
  }
  assert.equal(challenges[0].question, "Как по-английски «кошка»?");
  assert.equal(challenges[0].options.find((o) => o.correct)?.text, "cat");
  assert.equal(challenges[4].question, "cat");
  assert.equal(challenges[4].options.find((o) => o.correct)?.text, "кошка");
});
