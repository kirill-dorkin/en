"use client";

import { useState, useTransition } from "react";
import { submitQuiz } from "@/app/actions";
import type { Word } from "@/lib/words";

function shuffle<T>(items: T[]) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function Deck({ words }: { words: Word[] }) {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const word = words[i];
  const go = (step: number) => {
    setFlipped(false);
    setI((i + step + words.length) % words.length);
  };
  return (
    <div>
      <button
        type="button"
        className="flip"
        onClick={() => setFlipped(!flipped)}
        aria-label={flipped ? `${word.ru}. Показать слово` : `${word.en}. Показать перевод`}
      >
        {/* key: a new card must appear face up at once, not rotate and flash its translation */}
        <span key={i} className="flip-inner" data-flipped={flipped}>
          <span className="flip-face">
            <span className="font-serif text-4xl font-semibold sm:text-5xl">
              <span className="mark">{word.en}</span>
            </span>
            <span className="text-sm text-soft">Нажмите, чтобы увидеть перевод</span>
          </span>
          <span className="flip-face flip-back">
            <span className="font-serif text-4xl font-semibold sm:text-5xl">{word.ru}</span>
            <span className="text-sm text-white/75">{word.en}</span>
          </span>
        </span>
      </button>
      <div className="mt-4 flex items-center justify-between gap-2">
        <button type="button" className="btn-quiet" onClick={() => go(-1)}>
          Назад
        </button>
        <div className="flex items-center gap-3 text-sm text-soft">
          <span>
            {i + 1} из {words.length}
          </span>
          <button
            type="button"
            className="link"
            onClick={() => {
              speechSynthesis.cancel();
              speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(word.en), { lang: "en-US" }));
            }}
          >
            Послушать
          </button>
        </div>
        <button type="button" className="btn-quiet" onClick={() => go(1)}>
          Дальше
        </button>
      </div>
    </div>
  );
}

type Quiz = { order: number[]; options: string[][] };
type Result = { score: number; total: number };

function Quiz({ words, lessonId }: { words: Word[]; lessonId: string }) {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState(false);
  const [pending, startTransition] = useTransition();

  // Built on click, not on render: random order must not differ between server and browser.
  const start = () => {
    setQuiz({
      order: shuffle(words.map((_, i) => i)),
      options: words.map((w) => {
        const others = [...new Set(words.map((o) => o.ru))].filter((ru) => ru !== w.ru);
        return shuffle([w.ru, ...shuffle(others).slice(0, 3)]);
      }),
    });
    setAnswers([]);
    setStep(0);
    setPicked(null);
    setResult(null);
    setError(false);
  };

  const send = (all: string[]) =>
    startTransition(async () => {
      const saved = await submitQuiz(lessonId, all).catch(() => null);
      if (saved) setResult(saved);
      else setError(true);
    });

  if (!quiz)
    return (
      <div className="sheet text-center">
        <p>
          В тесте {words.length} слов. К каждому нужно выбрать перевод. Проходить можно сколько угодно раз, учитель
          увидит последний результат.
        </p>
        <button type="button" className="btn mt-4" onClick={start}>
          Начать тест
        </button>
      </div>
    );

  if (result) {
    const mistakes = words.filter((w, i) => answers[i] !== w.ru);
    return (
      <div className="sheet" aria-live="polite">
        <p className="font-serif text-4xl font-semibold">
          {result.score} из {result.total}
        </p>
        <p className="mt-1 text-soft">
          {mistakes.length ? "Эти слова стоит повторить:" : "Все слова верно. Результат сохранён."}
        </p>
        <ul className="mt-3 space-y-1">
          {mistakes.map((w) => (
            <li key={w.en}>
              <span className="mark font-serif font-semibold">{w.en}</span> значит «{w.ru}»
            </li>
          ))}
        </ul>
        <button type="button" className="btn mt-5" onClick={start}>
          Пройти ещё раз
        </button>
      </div>
    );
  }

  if (step >= words.length)
    return (
      <div className="sheet text-center" aria-live="polite">
        {error ? (
          <>
            <p className="font-medium text-bad">Результат не сохранился. Проверьте интернет и отправьте ещё раз.</p>
            <button type="button" className="btn mt-4" disabled={pending} onClick={() => (setError(false), send(answers))}>
              Отправить ещё раз
            </button>
          </>
        ) : (
          <p className="text-soft">Считаем результат…</p>
        )}
      </div>
    );

  const index = quiz.order[step];
  const word = words[index];
  const next = () => {
    const all = [...answers];
    all[index] = picked!;
    setAnswers(all);
    setPicked(null);
    setStep(step + 1);
    if (step + 1 === words.length) send(all);
  };

  return (
    <div className="sheet">
      <p className="text-sm text-soft">
        Слово {step + 1} из {words.length}
      </p>
      <p className="mt-2 font-serif text-4xl font-semibold">
        <span className="mark">{word.en}</span>
      </p>
      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {quiz.options[index].map((option) => {
          const state = !picked ? "" : option === word.ru ? "right" : option === picked ? "wrong" : "rest";
          return (
            <button
              key={option}
              type="button"
              disabled={!!picked}
              onClick={() => setPicked(option)}
              className={`rounded-xl border px-4 py-3 text-left font-medium transition-colors ${
                state === "right"
                  ? "border-ok bg-ok text-white"
                  : state === "wrong"
                    ? "border-bad bg-bad text-white"
                    : state === "rest"
                      ? "border-line text-soft"
                      : "cursor-pointer border-line hover:border-ink"
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
      <div className="mt-5 flex min-h-11 items-center justify-between gap-3" aria-live="polite">
        {picked && (
          <>
            <p className={`font-medium ${picked === word.ru ? "text-ok" : "text-bad"}`}>
              {picked === word.ru ? "Верно" : `Неверно. Правильно: ${word.ru}`}
            </p>
            <button type="button" className="btn" autoFocus onClick={next}>
              {step + 1 === words.length ? "Узнать результат" : "Дальше"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function Practice({ words, lessonId }: { words: Word[]; lessonId: string }) {
  const [mode, setMode] = useState<"cards" | "quiz">("cards");
  return (
    <div>
      <div className="mb-4 flex gap-2">
        {(["cards", "quiz"] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
            className={mode === m ? "btn" : "btn-quiet"}
          >
            {m === "cards" ? "Карточки" : "Тест"}
          </button>
        ))}
      </div>
      {mode === "cards" ? <Deck words={words} /> : <Quiz words={words} lessonId={lessonId} />}
    </div>
  );
}
