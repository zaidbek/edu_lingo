import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Brain, Flame, Gamepad2, Users } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "О проекте — EDU Lingo" },
      { name: "description", content: "EDU Lingo — платформа изучения языков без зубрёжки: карточки, стрики, XP и рейтинг для школьников и студентов." },
      { property: "og:title", content: "О проекте EDU Lingo" },
      { property: "og:description", content: "Подход «без зубрёжки»: короткие сессии, геймификация и живое сообщество." },
    ],
  }),
  component: About,
});

const VALUES = [
  { icon: Brain, title: "Интервальные повторения", text: "Карточка возвращается ровно в момент забывания — так слово остаётся надолго." },
  { icon: Gamepad2, title: "Геймификация", text: "XP, уровни и медали превращают учёбу в игру, в которую хочется возвращаться." },
  { icon: Flame, title: "Стрики", text: "Минимальная норма — 5 карточек. Огонёк держит привычку крепче мотивации." },
  { icon: Users, title: "Сообщество", text: "Лента успехов и рейтинг: учиться вместе с друзьями в разы легче." },
];

function About() {
  return (
    <div className="space-y-8">
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-8">
        <h1 className="text-4xl font-extrabold">EDU Lingo</h1>
        <p className="mt-2 text-lg text-muted-foreground">Языки без зубрёжки.</p>
        <p className="mt-4 max-w-3xl leading-relaxed">
          Мы делаем изучение английского, русского, узбекского и корейского интересным для школьников и студентов.
          Вместо толстых учебников — короткие сессии карточек, живой прогресс и соревнование с друзьями.
          Учиться должно быть так же затягивающе, как листать ленту.
        </p>
      </motion.section>

      <div className="grid gap-4 md:grid-cols-2">
        {VALUES.map(({ icon: Icon, title, text }, i) => (
          <motion.div key={title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="glass rounded-3xl p-6">
            <Icon className="h-8 w-8 text-primary" />
            <h2 className="mt-3 text-xl font-extrabold">{title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{text}</p>
          </motion.div>
        ))}
      </div>

      <div className="glass flex flex-wrap items-center justify-between gap-4 rounded-3xl p-8">
        <div>
          <h2 className="text-2xl font-extrabold">10 минут в день — и язык твой</h2>
          <p className="text-muted-foreground">Начни прямо сейчас, первая сессия даёт +50 XP.</p>
        </div>
        <Link to="/trainer" className="rounded-2xl neo-btn px-8 py-3 font-extrabold">Попробовать тренажёр</Link>
      </div>
    </div>
  );
}
