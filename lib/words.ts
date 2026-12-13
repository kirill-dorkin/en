export type Word = { en: string; ru: string };

// One pair per line: "apple - яблоко", "apple = яблоко" or tab-separated.
// A dash needs spaces around it so "ice-cream - мороженое" keeps its hyphen.
export function parseWords(text: string): Word[] {
  const words: Word[] = [];
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^(.+?)(?:\s+[-–—]\s+|\s*=\s*|\t+)(.+)$/);
    const en = m?.[1].trim();
    const ru = m?.[2].trim();
    if (en && ru) words.push({ en, ru });
  }
  return words;
}

export const formatWords = (words: Word[]) =>
  words.map((w) => `${w.en} - ${w.ru}`).join("\n");

export const grade = (words: Word[], answers: string[]) =>
  words.filter((w, i) => answers[i] === w.ru).length;
