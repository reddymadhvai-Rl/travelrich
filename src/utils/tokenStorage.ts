import Cookies from "js-cookie";

const TOKEN_KEY = "travel-admin-token";
const ADMIN_KEY = "travel-admin";
const REFRESH_KEY = "travel-admin-refresh";

/* ---------- token / session helpers (cookies live for 1 day = JWT lifetime) ---------- */
const cookieOpts = {
  expires: 1,
  sameSite: "Strict" as const,
  secure: typeof window !== "undefined" && window.location.protocol === "https:",
};

export const getAdminToken = () => Cookies.get(TOKEN_KEY) || null;

export const getStoredAdmin = () => {
  try {
    return JSON.parse(Cookies.get(ADMIN_KEY));
  } catch {
    return null;
  }
};

export const getRefreshToken = () => Cookies.get(REFRESH_KEY) || null;

/* login response: { accessToken, refreshToken, user } */
export const saveSession = (accessToken, user, refreshToken) => {
  Cookies.set(TOKEN_KEY, accessToken, cookieOpts);
  Cookies.set(ADMIN_KEY, JSON.stringify(user), cookieOpts);
  if (refreshToken) Cookies.set(REFRESH_KEY, refreshToken, { ...cookieOpts, expires: 30 });
};

export const clearSession = () => {
  Cookies.remove(TOKEN_KEY);
  Cookies.remove(ADMIN_KEY);
  Cookies.remove(REFRESH_KEY);
};

const decodeJwt = (token) => {
  try {
    const b64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(decodeURIComponent(escape(atob(b64))));
  } catch {
    return null;
  }
};

/** true only when a token exists and has not expired */
export const isAuthenticated = () => {
  const token = getAdminToken();
  if (!token) return false;
  const payload = decodeJwt(token);
  if (!payload) return false;
  return !payload.exp || payload.exp * 1000 > Date.now();
};

export const getAdminRole = () => decodeJwt(getAdminToken() || "")?.role ?? null;

/* 98******10 – shown on the OTP step */
export const mask = (mobile) => {
  const m = String(mobile || "").replace(/\D/g, "");
  return m.length > 4 ? m.slice(0, 2) + "*".repeat(m.length - 4) + m.slice(-2) : m;
};
