import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ShieldCheck, Users, BookOpen, Flame, Lock } from "lucide-react";
import { useApp } from "../lib/store";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Панель администратора — EDU Lingo" },
      { name: "description", content: "Служебная панель EDU Lingo: статистика платформы и список пользователей." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Панель администратора — EDU Lingo" },
      { property: "og:description", content: "Служебный раздел платформы." },
    ],
  }),
  component: Admin,
});

function Admin() {
  const { t, user, state, allUsers } = useApp();
  const list = allUsers();

  if (!user?.isAdmin) {
    return (
      <div className="glass mx-auto max-w-md rounded-3xl p-10 text-center">
        <Lock className="mx-auto h-10 w-10 text-destructive" />
        <h1 className="mt-3 text-2xl font-extrabold">{t("accessDenied")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Войди под логином Admin, чтобы открыть панель.</p>
      </div>
    );
  }

  const totalWords = state.totalLearned + list.reduce((acc, u) => acc + (u.learned ?? 0), 0);
  const avgStreak = Math.round(list.reduce((a, u) => a + (u.streak ?? 0), 0) / list.length);

  return (
    <div className="space-y-5">
      <header className="flex items-center gap-3">
        <ShieldCheck className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-extrabold">Админ-панель</h1>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: BookOpen, label: t("totalWords"), value: totalWords, tone: "text-primary" },
          { icon: Users, label: t("users"), value: list.length, tone: "text-accent" },
          { icon: Flame, label: "Средний стрик", value: avgStreak, tone: "text-streak" },
        ].map(({ icon: Icon, label, value, tone }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="glass rounded-3xl p-6">
            <Icon className={`h-7 w-7 ${tone}`} />
            <p className="mt-2 text-xs font-semibold uppercase text-muted-foreground">{label}</p>
            <p className="text-3xl font-extrabold">{value}</p>
          </motion.div>
        ))}
      </div>

      <div className="glass overflow-x-auto rounded-3xl p-2">
        <table className="w-full min-w-[36rem] text-sm">
          <thead>
            <tr className="text-left text-xs uppercase text-muted-foreground">
              <th className="p-3">Логин</th>
              <th className="p-3">Имя</th>
              <th className="p-3">Город</th>
              <th className="p-3">XP</th>
              <th className="p-3">Стрик</th>
              <th className="p-3">Слов</th>
            </tr>
          </thead>
          <tbody>
            {list.map((u) => (
              <tr key={u.username} className="border-t border-border">
                <td className="p-3 font-bold">@{u.username}</td>
                <td className="p-3">{u.name}</td>
                <td className="p-3 text-muted-foreground">{u.city}</td>
                <td className="p-3 font-extrabold text-primary">{u.xp}</td>
                <td className="p-3 text-streak">{u.streak}</td>
                <td className="p-3">{u.learned ?? 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
