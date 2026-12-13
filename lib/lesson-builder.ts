import type { Word } from "./words";

export type LessonWord = Word & { imageSrc?: string };

export type NewChallenge = {
  type: "SELECT" | "ASSIST";
  question: string;
  options: { text: string; correct: boolean; imageSrc?: string }[];
};

const shuffle = <T>(items: T[]) => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Every word gets two questions: pick the English word for a Russian one,
// then pick the translation of the English word. Wrong options come from
// the same lesson, and never repeat the right answer's text.
export const buildChallenges = (words: LessonWord[]): NewChallenge[] => {
  const withOthers = (word: LessonWord, key: "en" | "ru") => {
    const seen = new Set([word[key]]);
    const others = shuffle(words).filter(
      (other) => !seen.has(other[key]) && seen.add(other[key])
    );

    return shuffle([word, ...others.slice(0, 2)]);
  };

  return [
    ...words.map((word) => ({
      type: "SELECT" as const,
      question: `Как по-английски «${word.ru}»?`,
      options: withOthers(word, "en").map((option) => ({
        text: option.en,
        correct: option === word,
        imageSrc: option.imageSrc,
      })),
    })),
    ...words.map((word) => ({
      type: "ASSIST" as const,
      question: word.en,
      options: withOthers(word, "ru").map((option) => ({
        text: option.ru,
        correct: option === word,
      })),
    })),
  ];
};
