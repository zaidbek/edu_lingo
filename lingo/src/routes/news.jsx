import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { NEWS } from "../lib/mock";

export const Route = createFileRoute("/news")({
  head: () => ({
    meta: [
      { title: "Обновления платформы — EDU Lingo" },
      { name: "description", content: "Что нового в EDU Lingo: новые колоды слов, улучшения рейтинга и умный Lingo Bot." },
      { property: "og:title", content: "Обновления EDU Lingo" },
      { property: "og:description", content: "Новые колоды, медали в рейтинге и тёмная тема." },
    ],
  }),
  component: News,
});

function News() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <h1 className="text-3xl font-extrabold">Обновления ✨</h1>
        <p className="text-muted-foreground">Платформа растёт каждую неделю.</p>
      </header>
      {NEWS.map((n, i) => (
        <motion.div key={n.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="glass rounded-3xl p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground">
            <Sparkles className="h-4 w-4 text-accent" /> {n.date}
          </div>
          <h2 className="mt-2 text-xl font-extrabold">{n.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{n.text}</p>
        </motion.div>
      ))}
    </div>
  );
}
