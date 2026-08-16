import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Flame, Zap, Trophy, LogOut, Moon, Sun, Languages, BookMarked } from "lucide-react";
import { useApp, levelFromXp } from "../lib/store";
import { LANG_OPTIONS } from "../lib/mock";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Профиль ученика — EDU Lingo" },
      { name: "description", content: "Личный кабинет EDU Lingo: уровень, общий XP, текущий стрик и настройки темы и языка." },
      { property: "og:title", content: "Профиль — EDU Lingo" },
      { property: "og:description", content: "Твой уровень, XP, стрик и настройки обучения." },
    ],
  }),
  component: Profile,
});

function Profile() {
  const { t, user, logout, theme, toggleTheme, lang, setLang } = useApp();
  const { level, rest, need } = levelFromXp(user.xp);
  const target = LANG_OPTIONS.find((l) => l.value === (user.target ?? "en"));

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-8 text-center">
        <div className="mx-auto grid h-24 w-24 place-items-center rounded-3xl neo-btn text-4xl font-extrabold">
          {user.name?.[0] ?? "🦉"}
        </div>
        <h1 className="mt-4 text-3xl font-extrabold">{user.name}</h1>
        <p className="text-muted-foreground">
          @{user.username} · {user.city || "Ташкент"} {user.age ? `· ${user.age}` : ""}
        </p>
        <p className="mt-1 text-sm font-semibold text-accent">
          Учит: {target?.flag} {target?.[lang]}
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <Box icon={Trophy} label={t("level")} value={level} tone="text-primary" />
          <Box icon={Zap} label={t("xp")} value={user.xp} tone="text-accent" />
          <Box icon={Flame} label={t("streak")} value={`${user.streak} ${t("days")}`} tone="text-streak" />
        </div>

        <div className="mt-5 text-left">
          <p className="mb-2 text-sm font-semibold text-muted-foreground">{rest} / {need} XP {t("toNextLevel")}</p>
          <div className="h-3 overflow-hidden rounded-full bg-muted">
            <motion.div initial={{ width: 0 }} animate={{ width: `${(rest / need) * 100}%` }} className="h-full rounded-full bg-primary" />
          </div>
        </div>
      </motion.div>

      <div className="glass space-y-3 rounded-3xl p-6">
        <h2 className="text-xl font-extrabold">{t("settings")}</h2>
        <Row icon={BookMarked} label="Выучено слов" value={user.learned ?? 0} />
        <button onClick={toggleTheme} className="flex w-full items-center justify-between rounded-2xl bg-muted px-4 py-3 text-sm font-bold">
          <span className="flex items-center gap-2">{theme === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />} {t("theme")}</span>
          <span className="text-muted-foreground">{theme === "dark" ? "Тёмная" : "Светлая"}</span>
        </button>
        <button onClick={() => setLang(lang === "ru" ? "uz" : "ru")} className="flex w-full items-center justify-between rounded-2xl bg-muted px-4 py-3 text-sm font-bold">
          <span className="flex items-center gap-2"><Languages className="h-4 w-4" /> {t("language")}</span>
          <span className="text-muted-foreground">{lang === "ru" ? "Русский" : "O'zbekcha"}</span>
        </button>
        <button onClick={logout} className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-extrabold text-destructive">
          <LogOut className="h-4 w-4" /> {t("logout")}
        </button>
      </div>
    </div>
  );
}

function Box({ icon: Icon, label, value, tone }) {
  return (
    <div className="rounded-2xl bg-muted p-4">
      <Icon className={`mx-auto h-6 w-6 ${tone}`} />
      <p className="mt-1 text-xs font-semibold uppercase text-muted-foreground">{label}</p>
      <p className="text-xl font-extrabold">{value}</p>
    </div>
  );
}

function Row({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-muted px-4 py-3 text-sm font-bold">
      <span className="flex items-center gap-2"><Icon className="h-4 w-4" /> {label}</span>
      <span className="text-muted-foreground">{value}</span>
    </div>
  );
}
