import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Crown, Medal, Award, Flame } from "lucide-react";
import { useApp } from "../lib/store";

export const Route = createFileRoute("/leaderboard")({
  head: () => ({
    meta: [
      { title: "Таблица лидеров — EDU Lingo" },
      { name: "description", content: "Рейтинг учеников EDU Lingo по XP: медали за топ-3 и соревнование с друзьями." },
      { property: "og:title", content: "Таблица лидеров — EDU Lingo" },
      { property: "og:description", content: "Кто набрал больше XP на этой неделе?" },
    ],
  }),
  component: Leaderboard,
});

const ICONS = [
  { Icon: Crown, cls: "text-gold" },
  { Icon: Medal, cls: "text-silver" },
  { Icon: Award, cls: "text-bronze" },
];

function Leaderboard() {
  const { t, allUsers, user } = useApp();
  const list = allUsers();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold">{t("leaderboard")} 🏆</h1>
        <p className="text-muted-foreground">Соревнуйся с друзьями — XP начисляется за каждую тренировку.</p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {list.slice(0, 3).map((u, idx) => {
          const { Icon, cls } = ICONS[idx];
          return (
            <motion.div
              key={u.username}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              className={`glass rounded-3xl p-5 text-center ${idx === 0 ? "sm:-translate-y-3" : ""}`}
            >
              <Icon className={`mx-auto h-9 w-9 ${cls}`} />
              <p className="mt-2 text-lg font-extrabold">{u.name}</p>
              <p className="text-sm text-muted-foreground">{u.city}</p>
              <p className="mt-2 text-2xl font-extrabold text-primary">{u.xp} XP</p>
            </motion.div>
          );
        })}
      </div>

      <div className="glass overflow-hidden rounded-3xl">
        {list.map((u, idx) => (
          <div
            key={u.username}
            className={`flex items-center gap-3 border-b border-border px-4 py-3 last:border-0 ${
              u.username === user.username ? "bg-primary/10" : ""
            }`}
          >
            <span className="w-7 text-center font-extrabold text-muted-foreground">{idx + 1}</span>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-muted font-extrabold">
              {u.name?.[0] ?? "?"}
            </span>
            <div className="flex-1">
              <p className="font-bold">{u.name} {u.username === user.username && "(ты)"}</p>
              <p className="text-xs text-muted-foreground">{u.city}</p>
            </div>
            <span className="flex items-center gap-1 text-sm font-bold text-streak">
              <Flame className="h-4 w-4" /> {u.streak}
            </span>
            <span className="w-20 text-right font-extrabold text-primary">{u.xp} XP</span>
          </div>
        ))}
      </div>
    </div>
  );
}
