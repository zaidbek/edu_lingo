import { DECKS } from "./mock";

// "Harfni to'ldirish" / "Заполни букву" — pick a word from the target-language
// deck, blank out one character, and offer 4 candidate characters to fill it
// in with. Works for any script (Latin, Cyrillic, Hangul) because the
// distractor pool is built from the *other* characters actually used in that
// language's own word list — we never hardcode an alphabet.
export const GAME_LANGS = ["en", "ru", "ko", "uz"];

function charPool(lang) {
  const chars = new Set();
  for (const card of DECKS[lang] ?? []) {
    for (const ch of card.front) {
      if (ch.trim()) chars.add(ch);
    }
  }
  return [...chars];
}

function pickDistractors(pool, correct, count) {
  const candidates = pool.filter((c) => c !== correct);
  const picked = [];
  while (candidates.length && picked.length < count) {
    const idx = Math.floor(Math.random() * candidates.length);
    picked.push(candidates.splice(idx, 1)[0]);
  }
  return picked;
}

// Builds one round: { word, translation, letters: [{char, blank}], blankIndex, options }
export function buildRound(lang) {
  const deck = DECKS[lang] ?? DECKS.en;
  const pool = charPool(lang);
  const card = deck[Math.floor(Math.random() * deck.length)];
  const word = card.front;
  const letterIdxs = [...word].map((ch, i) => (ch.trim() ? i : -1)).filter((i) => i !== -1);
  const blankIndex = letterIdxs[Math.floor(Math.random() * letterIdxs.length)];
  const correct = word[blankIndex];

  const distractors = pickDistractors(pool, correct, 3);
  const options = [correct, ...distractors].sort(() => Math.random() - 0.5);

  return {
    word,
    translation: card.back,
    letters: [...word],
    blankIndex,
    correct,
    options:
      options.length >= 2 ? options : [correct, ...pool.filter((c) => c !== correct).slice(0, 2)],
  };
}

export function buildSession(lang, rounds = 8) {
  return Array.from({ length: rounds }, () => buildRound(lang));
}
