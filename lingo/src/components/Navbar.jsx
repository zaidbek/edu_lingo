import { Link } from "@tanstack/react-router";
import { Flame, Moon, Sun, Zap, User, Menu, X, Languages, LayoutDashboard } from "lucide-react";
import { useState } from "react";
import { useApp } from "../lib/store";

// Education CRM admin panel (frontend-crm) — alohida ilova sifatida ishlaydi.
const CRM_URL = import.meta.env.VITE_CRM_URL || "http://localhost:5173";

export default function Navbar() {
  const { t, user, theme, toggleTheme, lang, setLang } = useApp();
  const [open, setOpen] = useState(false);

  const links = [
    ["/", t("home")],
    ["/trainer", t("trainer")],
    ["/game", t("letterGame")],
    ["/leaderboard", t("leaderboard")],
    ["/feed", t("feed")],
    ["/blog", t("blog")],
    ["/news", t("news")],
  ];

  return (
    <header className="sticky top-0 z-40 px-3 pt-3">
      <nav className="glass mx-auto flex max-w-6xl items-center gap-3 rounded-2xl px-4 py-2.5">
        <Link to="/" className="flex items-center gap-2 font-extrabold">
          <span className="grid h-9 w-9 place-items-center rounded-xl neo-btn text-lg">🦉</span>
          <span className="hidden sm:block">EDU Lingo</span>
        </Link>

        <div className="ml-2 hidden items-center gap-1 lg:flex">
          {links.map(([to, label]) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === "/" }}
              activeProps={{ className: "bg-primary/15 text-primary" }}
              className="rounded-xl px-3 py-1.5 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <span className="flex items-center gap-1 rounded-xl bg-streak/15 px-2.5 py-1.5 text-sm font-bold text-streak">
            <Flame className="h-4 w-4" /> {user?.streak ?? 0}
          </span>
          <span className="flex items-center gap-1 rounded-xl bg-accent/15 px-2.5 py-1.5 text-sm font-bold text-accent">
            <Zap className="h-4 w-4" /> {user?.xp ?? 0}
          </span>
          <button onClick={() => setLang(lang === "ru" ? "uz" : "ru")} className="hidden rounded-xl border border-border p-2 text-xs font-bold sm:flex" title="RU / UZ">
            <Languages className="h-4 w-4" />
          </button>
          <button onClick={toggleTheme} className="rounded-xl border border-border p-2" title={t("theme")}>
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link to="/profile" className="rounded-xl border border-border p-2">
            <User className="h-4 w-4" />
          </Link>
          {user?.isAdmin && (
            <a
              href={CRM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-border p-2"
              title="CRM"
            >
              <LayoutDashboard className="h-4 w-4" />
            </a>
          )}
          <button onClick={() => setOpen((o) => !o)} className="rounded-xl border border-border p-2 lg:hidden">
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="glass mx-auto mt-2 grid max-w-6xl grid-cols-2 gap-2 rounded-2xl p-3 lg:hidden">
          {[...links, ["/about", t("about")], ["/cooperation", t("cooperation")], ["/contact", t("contact")], ["/profile", t("profile")]].map(([to, label]) => (
            <Link key={to} to={to} onClick={() => setOpen(false)} className="rounded-xl bg-muted px-3 py-2 text-sm font-semibold">
              {label}
            </Link>
          ))}
          {user?.isAdmin && (
            <a
              href={CRM_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="rounded-xl bg-muted px-3 py-2 text-sm font-semibold"
            >
              CRM
            </a>
          )}
        </div>
      )}
    </header>
  );
}
