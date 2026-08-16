import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, MapPin, Phone, Send, CheckCircle2 } from "lucide-react";
import { sendToTelegram } from "../lib/store";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Связь с поддержкой — EDU Lingo" },
      { name: "description", content: "Напишите команде EDU Lingo: поддержка учеников, вопросы по платформе и предложения." },
      { property: "og:title", content: "Контакты EDU Lingo" },
      { property: "og:description", content: "Поддержка отвечает в течение одного дня." },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", contact: "", message: "" });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const field = "w-full rounded-xl border border-border bg-background/60 px-4 py-3 text-sm outline-none focus:border-primary";

  const submit = (e) => {
    e.preventDefault();
    sendToTelegram({ event: "support_request", ...form });
    setSent(true);
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass rounded-3xl p-8">
        <h1 className="text-3xl font-extrabold">Связаться с нами 📮</h1>
        <p className="mt-2 text-muted-foreground">Отвечаем в течение одного дня — по будням быстрее.</p>
        <ul className="mt-6 space-y-4 text-sm">
          <li className="flex items-center gap-3"><Mail className="h-5 w-5 text-primary" /> support@edulingo.uz</li>
          <li className="flex items-center gap-3"><Phone className="h-5 w-5 text-primary" /> +998 (71) 200-10-10</li>
          <li className="flex items-center gap-3"><MapPin className="h-5 w-5 text-primary" /> Ташкент, Узбекистан</li>
        </ul>
      </motion.div>

      <motion.form onSubmit={submit} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass space-y-3 rounded-3xl p-8">
        {sent ? (
          <div className="grid h-full place-items-center text-center">
            <div>
              <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
              <p className="mt-3 text-xl font-extrabold">Сообщение отправлено!</p>
              <p className="text-sm text-muted-foreground">Скоро свяжемся с тобой.</p>
            </div>
          </div>
        ) : (
          <>
            <input className={field} placeholder="Имя" value={form.name} onChange={set("name")} />
            <input className={field} placeholder="Telegram или e-mail" value={form.contact} onChange={set("contact")} />
            <textarea className={`${field} resize-none`} rows={5} placeholder="Твой вопрос" value={form.message} onChange={set("message")} />
            <button className="flex items-center gap-2 rounded-2xl neo-btn px-6 py-3 font-extrabold">
              <Send className="h-4 w-4" /> Отправить
            </button>
          </>
        )}
      </motion.form>
    </div>
  );
}
