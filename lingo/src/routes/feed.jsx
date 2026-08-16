import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Send } from "lucide-react";
import { useApp } from "../lib/store";

export const Route = createFileRoute("/feed")({
  head: () => ({
    meta: [
      { title: "Лента успехов — EDU Lingo" },
      { name: "description", content: "Студенты делятся прогрессом: выученные слова, стрики и лайфхаки обучения." },
      { property: "og:title", content: "Лента успехов — EDU Lingo" },
      { property: "og:description", content: "Делись прогрессом и вдохновляй других учеников." },
    ],
  }),
  component: Feed,
});

function Feed() {
  const { t, state, addPost, likePost, user } = useApp();
  const [text, setText] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    addPost(text.trim());
    setText("");
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <header>
        <h1 className="text-3xl font-extrabold">Лента 💬</h1>
        <p className="text-muted-foreground">Хвастайся успехами — это тоже часть обучения.</p>
      </header>

      <form onSubmit={submit} className="glass space-y-3 rounded-3xl p-5">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl neo-btn font-extrabold">{user.name?.[0]}</span>
          <span className="font-bold">{user.name}</span>
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          placeholder={t("postPlaceholder")}
          className="w-full resize-none rounded-2xl border border-border bg-background/60 p-3 text-sm outline-none focus:border-primary"
        />
        <button className="flex items-center gap-2 rounded-2xl neo-btn px-5 py-2.5 font-extrabold">
          <Send className="h-4 w-4" /> {t("publish")}
        </button>
      </form>

      <AnimatePresence initial={false}>
        {state.posts.map((p) => (
          <motion.div
            key={p.id}
            layout
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-3xl p-5"
          >
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-muted font-extrabold">{p.author?.[0]}</span>
              <div>
                <p className="font-bold">{p.author}</p>
                <p className="text-xs text-muted-foreground">{p.date}</p>
              </div>
            </div>
            <p className="mt-3 leading-relaxed">{p.text}</p>
            <button onClick={() => likePost(p.id)} className="mt-3 flex items-center gap-1.5 text-sm font-bold text-streak">
              <Heart className="h-4 w-4" /> {p.likes}
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
