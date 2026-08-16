import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { School, GraduationCap, BarChart3, Handshake } from "lucide-react";
import { sendToTelegram } from "../lib/store";

export const Route = createFileRoute("/cooperation")({
  head: () => ({
    meta: [
      { title: "Школам и репетиторам — EDU Lingo" },
      { name: "description", content: "EDU Lingo для школ, курсов и репетиторов: классы учеников, статистика прогресса и готовые колоды слов." },
      { property: "og:title", content: "Сотрудничество — EDU Lingo" },
      { property: "og:description", content: "Подключите класс и следите за прогрессом учеников." },
    ],
  }),
  component: Cooperation,
});

const OFFERS = [
  { icon: School, title: "Школам", text: "Класс до 40 учеников, общий рейтинг и еженедельный отчёт учителю." },
  { icon: GraduationCap, title: "Репетиторам", text: "Свои колоды слов под программу занятий и домашние задания в карточках." },
  { icon: BarChart3, title: "Аналитика", text: "Видно, кто держит стрик, а кто пропал — можно вовремя подтолкнуть." },
  { icon: Handshake, title: "Партнёрам", text: "Совместные челленджи, брендированные колоды и офлайн-мероприятия." },
];

function Cooperation() {
  const [sent, setSent] = useState(false);
  const [org, setOrg] = useState("");
  const [contact, setContact] = useState("");

  const submit = (e) => {
    e.preventDefault();
    sendToTelegram({ event: "cooperation_request", org, contact });
    setSent(true);
  };

  return (
    <div className="space-y-6">
      <header className="glass rounded-3xl p-8">
        <h1 className="text-3xl font-extrabold">Для школ и репетиторов 🤝</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Подключите класс к EDU Lingo: ученики тренируют слова в карточках, а вы видите прогресс каждого.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {OFFERS.map(({ icon: Icon, title, text }, i) => (
          <motion.div key={title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="glass rounded-3xl p-6">
            <Icon className="h-8 w-8 text-accent" />
            <h2 className="mt-3 text-xl font-extrabold">{title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{text}</p>
          </motion.div>
        ))}
      </div>

      <form onSubmit={submit} className="glass grid gap-3 rounded-3xl p-8 md:grid-cols-[1fr_1fr_auto]">
        {sent ? (
          <p className="font-extrabold text-primary md:col-span-3">Заявка принята — свяжемся с вами в ближайшее время!</p>
        ) : (
          <>
            <input value={org} onChange={(e) => setOrg(e.target.value)} placeholder="Школа / центр" className="rounded-xl border border-border bg-background/60 px-4 py-3 text-sm outline-none focus:border-primary" />
            <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Telegram или телефон" className="rounded-xl border border-border bg-background/60 px-4 py-3 text-sm outline-none focus:border-primary" />
            <button className="rounded-2xl neo-btn px-6 py-3 font-extrabold">Оставить заявку</button>
          </>
        )}
      </form>
    </div>
  );
}
