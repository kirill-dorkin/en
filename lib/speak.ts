// Speaks English text with the browser's built-in voice. Russian text (the
// translations) is skipped, so every card can call this without checking.
export const speak = (text: string) => {
  if (typeof speechSynthesis === "undefined" || /[а-яё]/i.test(text)) return;

  speechSynthesis.cancel();
  speechSynthesis.speak(
    Object.assign(new SpeechSynthesisUtterance(text), { lang: "en-US" })
  );
};
