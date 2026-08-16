import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X, RotateCcw, PartyPopper, Zap } from "lucide-react";
import { useApp } from "../lib/store";
import { DECKS } from "../lib/mock";

export const Route = createFileRoute("/trainer")({
  head: () => ({
    meta: [
      { title: "Тренажёр карточек — EDU Lingo" },
      { name: "description", content: "Интерактивные карточки слов с анимацией переворота: знаю / не знаю, +XP за каждую сессию." },
      { property: "og:title", content: "Тренажёр карточек — EDU Lingo" },
      { property: "og:description", content: "Переворачивай карточки, зарабатывай XP и держи стрик." },
    ],
  }),
  component: Trainer,
});

function Trainer() {
  const { t, user, addXp } = useApp();
  const deck = useMemo(() => DECKS[user.target ?? "en"] ?? DECKS.en, [user.target]);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const [done, setDone] = useState(false);
  const [dir, setDir] = useState(0);

  const answer = (isKnown) => {
    setDir(isKnown ? 1 : -1);
    if (isKnown) setKnown((k) => k + 1);
    setFlipped(false);
    if (i + 1 >= deck.length) {
      addXp(50, known + (isKnown ? 1 : 0));
      setDone(true);
    } else {
      setI((n) => n + 1);
    }
  };

  const restart = () => {
    setI(0);
    setKnown(0);
    setDone(false);
    setFlipped(false);
  };

  if (done) {
    return (
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass mx-auto max-w-lg rounded-3xl p-10 text-center">
        <motion.div animate={{ rotate: [0, -12, 12, 0] }} transition={{ duration: 1.2, repeat: Infinity }} className="text-6xl">
          🎉
        </motion.div>
        <h1 className="mt-4 text-3xl font-extrabold">{t("sessionDone")}</h1>
        <p className="mt-2 text-muted-foreground">
          Ты знал {known} из {deck.length} {t("words")}. Стрик продлён 🔥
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

  const card = deck[i];
  const progress = Math.round((i / deck.length) * 100);

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
          <motion.div animate={{ width: `${progress}%` }} className="h-full rounded-full bg-primary" />
        </div>
        <span className="flex items-center gap-1 text-sm font-bold text-accent">
          <Zap className="h-4 w-4" /> {i}/{deck.length}
        </span>
      </div>

      <div className="card-3d h-72">
        <AnimatePresence mode="wait" initial={false}>
          <motion.button
            key={i}
            initial={{ x: dir * 120, opacity: 0, rotate: dir * 6 }}
            animate={{ x: 0, opacity: 1, rotate: 0 }}
            exit={{ x: -dir * 160, opacity: 0 }}
            onClick={() => setFlipped((f) => !f)}
            className="relative block h-full w-full"
          >
            <motion.div
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ duration: 0.5 }}
              className="card-3d relative h-full w-full"
            >
              <div className="glass backface-hidden absolute inset-0 grid place-items-center rounded-3xl p-6">
                <div>
                  <p className="text-4xl font-extrabold md:text-5xl">{card.front}</p>
                  <p className="mt-4 text-sm text-muted-foreground">{t("tapToFlip")}</p>
                </div>
              </div>
              <div
                className="glass backface-hidden absolute inset-0 grid place-items-center rounded-3xl p-6"
                style={{ transform: "rotateY(180deg)" }}
              >
                <p className="text-4xl font-extrabold text-primary md:text-5xl">{card.back}</p>
              </div>
            </motion.div>
          </motion.button>
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button onClick={() => answer(false)} className="flex items-center justify-center gap-2 rounded-2xl border-2 border-destructive/40 bg-destructive/10 py-4 font-extrabold text-destructive">
          <X className="h-5 w-5" /> {t("dontKnow")}
        </button>
        <button onClick={() => answer(true)} className="flex items-center justify-center gap-2 rounded-2xl neo-btn py-4 font-extrabold">
          <Check className="h-5 w-5" /> {t("know")}
        </button>
      </div>
    </div>
  );
}
