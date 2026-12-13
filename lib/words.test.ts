import test from "node:test";
import assert from "node:assert/strict";
import { parseWords, formatWords, grade } from "./words";

test("parseWords", () => {
  const words = parseWords(
    "apple - яблоко\r\nice-cream — мороженое\n\ncat=кот\nмусор без пары\ndog\tсобака\n to give up -  сдаваться "
  );
  assert.deepEqual(words, [
    { en: "apple", ru: "яблоко" },
    { en: "ice-cream", ru: "мороженое" },
    { en: "cat", ru: "кот" },
    { en: "dog", ru: "собака" },
    { en: "to give up", ru: "сдаваться" },
  ]);
  assert.deepEqual(parseWords(formatWords(words)), words);
});

test("grade", () => {
  const words = [
    { en: "a", ru: "а" },
    { en: "b", ru: "б" },
    { en: "c", ru: "в" },
  ];
  assert.equal(grade(words, ["а", "x", "в"]), 2);
  assert.equal(grade(words, []), 0);
});
