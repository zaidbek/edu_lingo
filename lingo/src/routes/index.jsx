import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Flame, Zap, Play, Target, BookOpen, Trophy } from "lucide-react";
import { useApp, levelFromXp } from "../lib/store";
import { LANG_OPTIONS } from "../lib/mock";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EDU Lingo — твой прогресс и тренировки" },
      { name: "description", content: "Личный дашборд EDU Lingo: уровень, XP, стрик и быстрый вход в тренажёр карточек." },
      { property: "og:title", content: "EDU Lingo — твой прогресс" },
      { property: "og:description", content: "Уровень, XP, огненный стрик и тренажёр слов в один клик." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { t, user, lang } = useApp();
  const { level, rest, need } = levelFromXp(user.xp);
  const pct = Math.min(100, Math.round((rest / need) * 100));
  const target = LANG_OPTIONS.find((l) => l.value === (user.target ?? "en"));

  return (
    <div className="space-y-6">
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-6 md:p-8">
        <p className="text-sm font-semibold text-muted-foreground">
          {target?.flag} {target?.[lang]}
        </p>
        <h1 className="mt-1 text-3xl font-extrabold md:text-4xl">Привет, {user.name}! 👋</h1>
        <p className="mt-2 text-muted-foreground">{t("slogan")} — сегодня хватит 10 минут.</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Stat icon={Trophy} label={t("level")} value={level} tone="text-primary" />
          <Stat icon={Zap} label={t("xp")} value={user.xp} tone="text-accent" />
          <Stat icon={Flame} label={t("streak")} value={`${user.streak} ${t("days")}`} tone="text-streak" />
        </div>

        <div className="mt-6">
          <div className="mb-2 flex justify-between text-sm font-semibold text-muted-foreground">
            <span>{t("level")} {level}</span>
            <span>{rest} / {need} XP {t("toNextLevel")}</span>
          </div>
          <div className="h-4 overflow-hidden rounded-full bg-muted">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.8 }}
              className="h-full rounded-full bg-primary"
            />
          </div>
        </div>

        <Link to="/trainer" className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl neo-btn py-4 text-lg font-extrabold sm:w-auto sm:px-10">
          <Play className="h-5 w-5" /> {t("startTraining")}
        </Link>
      </motion.section>

      <div className="grid gap-4 md:grid-cols-3">
        <Card to="/leaderboard" icon={Trophy} title={t("leaderboard")} text="Обгони друзей по XP и займи топ-3." />
        <Card to="/feed" icon={Target} title={t("feed")} text="Делись успехами и вдохновляй других." />
        <Card to="/blog" icon={BookOpen} title={t("blog")} text="Приёмы обучения: дорамы, shadowing, интервалы." />
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value, tone }) {
  return (
    <div className="glass flex items-center gap-3 rounded-2xl p-4">
      <Icon className={`h-8 w-8 ${tone}`} />
      <div>
        <p className="text-xs font-semibold uppercase text-muted-foreground">{label}</p>
        <p className="text-2xl font-extrabold">{value}</p>
      </div>
    </div>
  );
}

function Card({ to, icon: Icon, title, text }) {
  return (
    <Link to={to} className="glass group rounded-3xl p-5 transition hover:-translate-y-1">
      <Icon className="h-7 w-7 text-primary" />
      <h3 className="mt-3 text-lg font-extrabold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
    </Link>
  );
}
