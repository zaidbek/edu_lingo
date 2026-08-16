import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ARTICLES } from "../lib/mock";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "Блог о языках — EDU Lingo" },
      { name: "description", content: "Советы по изучению языков: дорамы в оригинале, интервальные повторения, стрики и shadowing." },
      { property: "og:title", content: "Блог о языках — EDU Lingo" },
      { property: "og:description", content: "Практичные приёмы обучения без зубрёжки." },
    ],
  }),
  component: Blog,
});

function Blog() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold">Блог 📚</h1>
        <p className="text-muted-foreground">Короткие статьи о том, как учить язык и не бросить.</p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        {ARTICLES.map((a, i) => (
          <motion.div key={a.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <Link to="/blog/$id" params={{ id: a.id }} className="glass block h-full rounded-3xl p-6 transition hover:-translate-y-1">
              <div className="text-3xl">{a.emoji}</div>
              <h2 className="mt-3 text-xl font-extrabold">{a.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{a.excerpt}</p>
              <span className="mt-4 inline-block text-sm font-bold text-primary">Читать →</span>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
