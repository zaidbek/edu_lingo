import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Send, X } from "lucide-react";
import { useApp } from "../lib/store";

const HISTORY_KEY = "edulingo_bot_history";

const DICTIONARY = {
  привет: "hello / 안녕하세요 / salom",
  книга: "book / 책 / kitob",
  друг: "friend / 친구 / do'st",
  школа: "school / 학교 / maktab",
  любовь: "love / 사랑 / sevgi",
  вода: "water / 물 / suv",
  учиться: "to study / 공부하다 / o'qimoq",
  спасибо: "thank you / 감사합니다 / rahmat",
};

// export async function fetchRealAIResponse(message) {
//   const res = await fetch("/api/public/ai-tutor", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ message }),
//   });
//   const data = await res.json();
//   return data.reply;
// }

function getReply(text) {
  const msg = text.toLowerCase().trim();
  if (msg.startsWith("переведи")) {
    const word = msg.replace("переведи", "").trim().replace(/[.!?]/g, "");
    if (!word) return "Напиши так: «переведи книга» — и я дам перевод на три языка.";
    return DICTIONARY[word]
      ? `«${word}» → ${DICTIONARY[word]}`
      : `Слова «${word}» пока нет в моём словаре, но добавь его в карточки — и оно останется в памяти навсегда.`;
  }
  if (msg.includes("ошибк") || msg.includes("граммат")) {
    return "Смотри проще: в английском время — это просто ответ на вопрос «когда?». Present Simple — вообще всегда (I study every day), Past Simple — было и закончилось (I studied yesterday). Ошибка — не провал, а бесплатный урок.";
  }
  if (msg.includes("привет") || msg.includes("salom")) {
    return "Привет! Я Lingo Bot 🦉 Могу перевести слово («переведи друг») или разобрать твою ошибку («ошибка»).";
  }
  if (msg.includes("стрик") || msg.includes("streak")) {
    return "Стрик держится на минимальной норме: 5 карточек в день. Даже в самый занятой день это 60 секунд.";
  }
  return "Не совсем понял, но знаю точно: 10 минут карточек сегодня сильнее, чем 2 часа зубрёжки в воскресенье. Открой тренажёр — и я запишу тебе +50 XP 🔥";
}

export default function LingoBot() {
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { role: "bot", text: "Привет! Я Lingo Bot. Напиши «переведи книга» или «ошибка» — помогу без занудства." },
  ]);
  const boxRef = useRef(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) setMessages(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(messages));
    boxRef.current?.scrollTo({ top: boxRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  const send = (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    setMessages((m) => [...m, { role: "me", text }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setMessages((m) => [...m, { role: "bot", text: getReply(text) }]);
      setTyping(false);
    }, 900);
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-2xl neo-btn-accent"
        aria-label="Lingo Bot"
      >
        {open ? <X className="h-6 w-6" /> : <Bot className="h-6 w-6" />}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            className="glass fixed bottom-24 right-5 z-50 flex h-[26rem] w-[min(22rem,calc(100vw-2.5rem))] flex-col rounded-3xl p-3"
          >
            <div className="flex items-center gap-2 px-1 pb-2">
              <span className="grid h-8 w-8 place-items-center rounded-xl neo-btn-accent">🦉</span>
              <div>
                <p className="text-sm font-extrabold">{t("botTitle")}</p>
                <p className="text-[11px] text-muted-foreground">{t("botHint")}</p>
              </div>
            </div>

            <div ref={boxRef} className="flex-1 space-y-2 overflow-y-auto pr-1">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                    m.role === "me" ? "ml-auto bg-primary/20 font-semibold" : "bg-muted"
                  }`}
                >
                  {m.text}
                </div>
              ))}
              {typing && <div className="w-fit rounded-2xl bg-muted px-3 py-2 text-sm italic text-muted-foreground">{t("typing")}</div>}
            </div>

            <form onSubmit={send} className="mt-2 flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="переведи друг"
                className="flex-1 rounded-xl border border-border bg-background/60 px-3 py-2 text-sm outline-none focus:border-primary"
              />
              <button className="grid h-10 w-10 place-items-center rounded-xl neo-btn">
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
