import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { dict } from "./i18n";
import { SEED_POSTS, MOCK_USERS } from "./mock";
import { studentApi, setToken, getToken } from "./api";

const KEY = "edulingo_state_v1";

const defaultState = {
  lang: "ru",
  theme: "dark",
  user: null,
  users: [],
  remoteLeaderboard: [],
  posts: SEED_POSTS,
  totalLearned: 2510,
};

const AppCtx = createContext(null);

export const xpForLevel = (level) => level * 300;
export const levelFromXp = (xp) => {
  let level = 1;
  let rest = xp;
  while (rest >= xpForLevel(level)) {
    rest -= xpForLevel(level);
    level += 1;
  }
  return { level, rest, need: xpForLevel(level) };
};

const todayKey = () => new Date().toISOString().slice(0, 10);

export function sendToTelegram(payload) {
  // Заглушка интеграции с Telegram-ботом
  console.log("[sendToTelegram]", payload);
  return Promise.resolve({ ok: true });
}

export function AppProvider({ children }) {
  const [state, setState] = useState(defaultState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...defaultState, ...JSON.parse(raw) });
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(KEY, JSON.stringify(state));
    document.documentElement.classList.toggle("dark", state.theme === "dark");
  }, [state, ready]);

  // Pull the CRM's live leaderboard (real students) once ready. Falls back to
  // MOCK_USERS silently if the CRM backend isn't reachable.
  useEffect(() => {
    if (!ready) return;
    studentApi
      .leaderboard()
      .then((remoteLeaderboard) => setState((s) => ({ ...s, remoteLeaderboard })))
      .catch(() => {
        /* CRM backend offline — leaderboard just shows local/mock data */
      });
  }, [ready]);

  // If we already have a CRM token (returning session), refresh the user
  // from the server so xp/streak/level reflect what's stored in the CRM.
  useEffect(() => {
    if (!ready || !getToken() || state.user) return;
    studentApi
      .me()
      .then((data) => setState((s) => ({ ...s, user: { ...data, isAdmin: data.username?.toLowerCase() === "admin" } })))
      .catch(() => setToken(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const t = useCallback((k) => dict[state.lang]?.[k] ?? k, [state.lang]);

  const api = useMemo(
    () => ({
      state,
      ready,
      t,
      lang: state.lang,
      theme: state.theme,
      user: state.user,
      setLang: (lang) => setState((s) => ({ ...s, lang })),
      toggleTheme: () => setState((s) => ({ ...s, theme: s.theme === "dark" ? "light" : "dark" })),

      // Registers the student in the CRM (creates a Student record there) so
      // teachers/admins see the same account. Falls back to a local-only
      // account if the CRM backend can't be reached (e.g. offline demo).
      register: async (data) => {
        try {
          const res = await studentApi.register({
            username: data.username,
            password: data.password,
            name: data.name,
            city: data.city,
            target: data.target,
          });
          setToken(res.token);
          const user = { ...res, isAdmin: res.username?.toLowerCase() === "admin" };
          setState((s) => ({ ...s, user }));
          sendToTelegram({ event: "register", user: data.username, city: data.city });
          return { ok: true };
        } catch (err) {
          const user = {
            ...data,
            xp: 0,
            level: 1,
            streak: 1,
            learned: 0,
            lastActive: todayKey(),
            joined: todayKey(),
            isAdmin: data.username.toLowerCase() === "admin",
            offline: true,
          };
          setState((s) => ({ ...s, user, users: [...s.users.filter((u) => u.username !== user.username), user] }));
          sendToTelegram({ event: "register", user: data.username, city: data.city });
          return { ok: true, offline: true, error: err.message };
        }
      },

      login: async (username, password) => {
        if (username === "Admin" && password === "admin123") {
          const admin = { username: "Admin", name: "Администратор", city: "Ташкент", age: "—", target: "en", xp: 9999, level: 12, streak: 99, learned: 1200, isAdmin: true };
          setState((s) => ({ ...s, user: admin }));
          return { ok: true };
        }
        try {
          const res = await studentApi.login(username, password);
          setToken(res.token);
          const user = { ...res, isAdmin: res.username?.toLowerCase() === "admin" };
          setState((s) => ({ ...s, user }));
          return { ok: true };
        } catch (err) {
          const found = state.users.find((u) => u.username === username && u.password === password);
          if (!found) return { ok: false, error: err.message || "Неверный логин или пароль" };
          setState((s) => ({ ...s, user: found }));
          return { ok: true, offline: true };
        }
      },

      logout: () => {
        setToken(null);
        setState((s) => ({ ...s, user: null }));
      },

      // Optimistic local update + best-effort sync back to the CRM so
      // teachers/admins see up-to-date xp/streak/learned on the student.
      addXp: (amount, learnedCount = 0) => {
        setState((s) => {
          if (!s.user) return s;
          const xp = s.user.xp + amount;
          const streak = s.user.lastActive === todayKey() ? s.user.streak : s.user.streak + 1;
          const user = {
            ...s.user,
            xp,
            level: levelFromXp(xp).level,
            learned: s.user.learned + learnedCount,
            streak,
            lastActive: todayKey(),
          };
          return {
            ...s,
            user,
            users: s.users.map((u) => (u.username === user.username ? user : u)),
            totalLearned: s.totalLearned + learnedCount,
          };
        });
        if (getToken()) {
          studentApi.updateProgress(amount, learnedCount).catch(() => {
            /* sync will just be behind until next successful call */
          });
        }
      },

      addPost: (text) =>
        setState((s) => ({
          ...s,
          posts: [
            { id: Date.now(), author: s.user?.name ?? "Гость", text, likes: 0, date: new Date().toLocaleDateString("ru-RU") },
            ...s.posts,
          ],
        })),
      likePost: (id) =>
        setState((s) => ({ ...s, posts: s.posts.map((p) => (p.id === id ? { ...p, likes: p.likes + 1 } : p)) })),

      allUsers: () => {
        const local = state.users.map((u) => ({ username: u.username, name: u.name, city: u.city, xp: u.xp, streak: u.streak, learned: u.learned }));
        const me = state.user ? [{ username: state.user.username, name: state.user.name, city: state.user.city, xp: state.user.xp, streak: state.user.streak, learned: state.user.learned, me: true }] : [];
        const map = new Map();
        [...MOCK_USERS, ...state.remoteLeaderboard, ...local, ...me].forEach((u) => map.set(u.username, { ...map.get(u.username), ...u }));
        return [...map.values()].sort((a, b) => b.xp - a.xp);
      },
    }),
    [state, ready, t],
  );

  return <AppCtx.Provider value={api}>{children}</AppCtx.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
};
