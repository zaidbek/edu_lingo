import { useState } from "react";
import { motion } from "framer-motion";
import { Flame, Sparkles, Trophy, Languages } from "lucide-react";
import { useApp } from "../lib/store";
import { LANG_OPTIONS } from "../lib/mock";

export default function AuthScreen() {
  const { t, lang, register, login, setLang } = useApp();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", password: "", name: "", city: "", age: "", target: "en" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        const res = await login(form.username, form.password);
        if (!res.ok) setError(res.error);
      } else {
        if (!form.username || !form.password || !form.name) {
          setError("Заполни логин, пароль и имя");
          return;
        }
        await register(form);
      }
    } finally {
      setLoading(false);
    }
  };

  const field = "w-full rounded-xl border border-border bg-background/60 px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30";

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <motion.div
        animate={{ y: [0, -18, 0] }}
        transition={{ duration: 7, repeat: Infinity }}
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-primary/30 blur-3xl"
      />
      <motion.div
        animate={{ y: [0, 22, 0] }}
        transition={{ duration: 9, repeat: Infinity }}
        className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-accent/30 blur-3xl"
      />

      <div className="relative grid w-full max-w-5xl gap-8 md:grid-cols-2">
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col justify-center gap-6">
          <div className="flex items-center gap-3">
            <div className="grid h-14 w-14 place-items-center rounded-2xl neo-btn text-2xl">🦉</div>
            <div>
              <h1 className="text-4xl font-extrabold">EDU Lingo</h1>
              <p className="text-muted-foreground">{t("slogan")}</p>
            </div>
          </div>
          <p className="max-w-md text-lg text-muted-foreground">
            Карточки, стрики и рейтинг вместо скучных учебников. Английский, русский, узбекский и корейский — по 10 минут в день.
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { icon: Flame, label: "Огненные стрики" },
              { icon: Sparkles, label: "XP за карточки" },
              { icon: Trophy, label: "Рейтинг друзей" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="glass flex items-center gap-2 rounded-2xl px-3 py-3 text-sm font-semibold">
                <Icon className="h-5 w-5 text-primary" />
                {label}
              </div>
            ))}
          </div>
          <button onClick={() => setLang(lang === "ru" ? "uz" : "ru")} className="flex w-fit items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-semibold">
            <Languages className="h-4 w-4" /> {lang === "ru" ? "O'zbekcha" : "Русский"}
          </button>
        </motion.div>

        <motion.form
          onSubmit={submit}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass space-y-3 rounded-3xl p-6"
        >
          <div className="mb-2 flex rounded-2xl bg-muted p-1 text-sm font-bold">
            {["login", "register"].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`flex-1 rounded-xl py-2 transition ${mode === m ? "neo-btn" : "text-muted-foreground"}`}
              >
                {t(m)}
              </button>
            ))}
          </div>

          <input className={field} placeholder={t("username")} value={form.username} onChange={set("username")} />
          <input className={field} type="password" placeholder={t("password")} value={form.password} onChange={set("password")} />

          {mode === "register" && (
            <>
              <input className={field} placeholder={t("name")} value={form.name} onChange={set("name")} />
              <div className="grid grid-cols-2 gap-3">
                <input className={field} placeholder="Ташкент" value={form.city} onChange={set("city")} />
                <input className={field} type="number" placeholder={t("age")} value={form.age} onChange={set("age")} />
              </div>
              <label className="block text-xs font-semibold text-muted-foreground">{t("targetLang")}</label>
              <select className={field} value={form.target} onChange={set("target")}>
                {LANG_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.flag} {o[lang]}
                  </option>
                ))}
              </select>
            </>
          )}

          {error && <p className="text-sm font-semibold text-destructive">{error}</p>}

          <button type="submit" disabled={loading} className="w-full rounded-2xl neo-btn py-3 text-base font-extrabold disabled:opacity-60">
            {loading ? "..." : mode === "login" ? t("enter") : t("createAccount")}
          </button>
          <button type="button" onClick={() => setMode(mode === "login" ? "register" : "login")} className="w-full text-sm text-muted-foreground hover:text-foreground">
            {mode === "login" ? t("noAccount") : t("haveAccount")}
          </button>
        </motion.form>
      </div>
    </div>
  );
}
