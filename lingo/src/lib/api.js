// Thin client for the Education CRM backend's student-facing API.
// The CRM (separate repo) exposes /api/student-auth/* for EEDU Lingo:
// register, login, me, progress, leaderboard. See backend/routes/studentAuthRoutes.js.

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const TOKEN_KEY = "edulingo_token_v1";

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setToken = (token) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
};

async function request(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }
  if (!res.ok) {
    throw new Error(data?.message || "Server bilan bog'lanishda xatolik");
  }
  return data;
}

export const studentApi = {
  register: (payload) => request("/student-auth/register", { method: "POST", body: payload }),
  login: (username, password) =>
    request("/student-auth/login", { method: "POST", body: { username, password } }),
  me: () => request("/student-auth/me", { auth: true }),
  updateProgress: (xpDelta, learnedDelta = 0) =>
    request("/student-auth/progress", {
      method: "POST",
      auth: true,
      body: { xpDelta, learnedDelta },
    }),
  leaderboard: () => request("/student-auth/leaderboard"),
};
