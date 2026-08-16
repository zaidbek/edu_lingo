import { Link } from "@tanstack/react-router";
import { useApp } from "../lib/store";

export default function Footer() {
  const { t } = useApp();
  const groups = [
    {
      title: "Учёба",
      links: [
        ["/", t("home")],
        ["/trainer", t("trainer")],
        ["/leaderboard", t("leaderboard")],
        ["/profile", t("profile")],
      ],
    },
    {
      title: "Сообщество",
      links: [
        ["/feed", t("feed")],
        ["/blog", t("blog")],
        ["/news", t("news")],
      ],
    },
    {
      title: "EDU Lingo",
      links: [
        ["/about", t("about")],
        ["/cooperation", t("cooperation")],
        ["/contact", t("contact")],
        ["/admin", t("admin")],
      ],
    },
  ];

  return (
    <footer className="mt-16 px-3 pb-6">
      <div className="glass mx-auto max-w-6xl rounded-3xl p-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 text-xl font-extrabold">
              <span className="grid h-10 w-10 place-items-center rounded-xl neo-btn text-lg">🦉</span> EDU Lingo
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{t("slogan")}. Учись по 10 минут в день и не теряй огонёк.</p>
          </div>
          {groups.map((g) => (
            <div key={g.title}>
              <h4 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-muted-foreground">{g.title}</h4>
              <ul className="space-y-2 text-sm">
                {g.links.map(([to, label]) => (
                  <li key={to}>
                    <Link to={to} className="text-muted-foreground transition hover:text-primary">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-8 border-t border-border pt-4 text-xs text-muted-foreground">
          © {new Date().getFullYear()} EDU Lingo. Ташкент, Узбекистан.
        </div>
      </div>
    </footer>
  );
}
