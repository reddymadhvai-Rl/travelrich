import Cookies from "js-cookie";

const TOKEN_KEY = "travel-admin-token";
const ADMIN_KEY = "travel-admin";

/* ---------- token / session helpers (cookies live for 1 day = JWT lifetime) ---------- */
const cookieOpts = {
  expires: 1,
  sameSite: "Strict",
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

export const saveSession = (token, admin) => {
  Cookies.set(TOKEN_KEY, token, cookieOpts);
  Cookies.set(ADMIN_KEY, JSON.stringify(admin), cookieOpts);
};

export const clearSession = () => {
  Cookies.remove(TOKEN_KEY);
  Cookies.remove(ADMIN_KEY);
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

/* a***n@gmail.com – shown on the OTP step */
export const mask = (email) =>
  String(email || "").trim().replace(/^(.)(.*)(.@)/, (_, a, m, z) => a + "*".repeat(Math.max(m.length, 2)) + z);
