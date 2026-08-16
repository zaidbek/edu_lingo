import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X, RotateCcw, PartyPopper, Zap, Type } from "lucide-react";
import { useApp } from "../lib/store";
import { LANG_OPTIONS } from "../lib/mock";
import { buildSession, GAME_LANGS } from "../lib/letterGame";

export const Route = createFileRoute("/game")({
  head: () => ({
    meta: [
      { title: "Заполни букву — EDU Lingo" },
      { name: "description", content: "Игра на заполнение пропущенной буквы: английский, русский, корейский и узбекский." },
      { property: "og:title", content: "Заполни букву — EDU Lingo" },
      { property: "og:description", content: "Собери слово, угадав пропущенную букву, и получи XP." },
    ],
  }),
  component: LetterGame,
});

const ROUNDS = 8;

function LetterGame() {
  const { t, user, lang, addXp } = useApp();
  const [target, setTarget] = useState(user?.target && GAME_LANGS.includes(user.target) ? user.target : "en");
  const [session, setSession] = useState(() => buildSession(target, ROUNDS));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [done, setDone] = useState(false);
  const [dir, setDir] = useState(0);

  const langOptions = useMemo(() => LANG_OPTIONS.filter((o) => GAME_LANGS.includes(o.value)), []);

  const startLang = (value) => {
    setTarget(value);
    setSession(buildSession(value, ROUNDS));
    setI(0);
    setPicked(null);
    setCorrectCount(0);
    setDone(false);
  };

  const round = session[i];

  const choose = (option) => {
    if (picked) return;
    setPicked(option);
    const isCorrect = option === round.correct;
    if (isCorrect) setCorrectCount((c) => c + 1);
    setTimeout(() => {
      if (i + 1 >= session.length) {
        addXp(40, isCorrect ? 1 : 0);
        setDone(true);
      } else {
        setDir(1);
        setI((n) => n + 1);
        setPicked(null);
      }
    }, 550);
  };

  const restart = () => startLang(target);

  if (done) {
    return (
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass mx-auto max-w-lg rounded-3xl p-10 text-center">
        <motion.div animate={{ rotate: [0, -12, 12, 0] }} transition={{ duration: 1.2, repeat: Infinity }} className="text-6xl">
          🔤
        </motion.div>
        <h1 className="mt-4 text-3xl font-extrabold">{t("letterGameDone")}</h1>
        <p className="mt-2 text-muted-foreground">
          {correctCount} {t("correctOf")} {session.length} 🔥
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button onClick={restart} className="flex items-center gap-2 rounded-2xl neo-btn px-6 py-3 font-extrabold">
            <RotateCcw className="h-4 w-4" /> {t("again")}
          </button>
          <Link to="/" className="flex items-center gap-2 rounded-2xl border border-border px-6 py-3 font-bold">
            <PartyPopper className="h-4 w-4" /> {t("toHome")}
          </Link>
        </div>
      </motion.div>
    );
  }

  const progress = Math.round((i / session.length) * 100);

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold">
          <Type className="h-5 w-5 text-primary" /> {t("letterGame")}
        </h1>
        <div className="flex gap-1.5">
          {langOptions.map((o) => (
            <button
              key={o.value}
              onClick={() => startLang(o.value)}
              className={`rounded-xl px-2.5 py-1.5 text-sm font-bold transition ${
                target === o.value ? "neo-btn" : "border border-border text-muted-foreground"
              }`}
              title={o[lang] ?? o.uz}
            >
              {o.flag}
            </button>
          ))}
        </div>
      </header>

      <p className="text-sm text-muted-foreground">{t("letterGameHint")}</p>

      <div className="flex items-center gap-3">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
          <motion.div animate={{ width: `${progress}%` }} className="h-full rounded-full bg-primary" />
        </div>
        <span className="flex items-center gap-1 text-sm font-bold text-accent">
          <Zap className="h-4 w-4" /> {i}/{session.length}
        </span>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={i}
          initial={{ x: dir * 120, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -dir * 160, opacity: 0 }}
          className="glass space-y-6 rounded-3xl p-8 text-center"
        >
          <div className="flex flex-wrap justify-center gap-2">
            {round.letters.map((ch, idx) => (
              <span
                key={idx}
                className={`grid h-12 w-10 place-items-center rounded-xl text-2xl font-extrabold sm:h-14 sm:w-12 sm:text-3xl ${
                  idx === round.blankIndex
                    ? picked
                      ? picked === round.correct
                        ? "border-2 border-primary bg-primary/15 text-primary"
                        : "border-2 border-destructive bg-destructive/10 text-destructive"
                      : "border-2 border-dashed border-primary/50 bg-muted"
                    : "bg-muted"
                }`}
              >
                {idx === round.blankIndex ? (picked ?? "") : ch}
              </span>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">{round.translation}</p>

          <div className="grid grid-cols-4 gap-3">
            {round.options.map((opt) => {
              const isPicked = picked === opt;
              const showCorrect = picked && opt === round.correct;
              return (
                <button
                  key={opt}
                  onClick={() => choose(opt)}
                  disabled={!!picked}
                  className={`rounded-2xl py-4 text-xl font-extrabold transition ${
                    showCorrect
                      ? "border-2 border-primary bg-primary/15 text-primary"
                      : isPicked
                        ? "border-2 border-destructive bg-destructive/10 text-destructive"
                        : "neo-btn"
                  } disabled:opacity-90`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {picked && (
            <p className={`flex items-center justify-center gap-1.5 text-sm font-bold ${picked === round.correct ? "text-primary" : "text-destructive"}`}>
              {picked === round.correct ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
              {picked === round.correct ? t("correct") : `${t("wrong")}: ${round.correct}`}
            </p>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
