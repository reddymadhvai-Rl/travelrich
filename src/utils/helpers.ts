/* Status text shown on screen: the stored / API value stays "Inactive", the display is "In-active" */
export const statusText = (v) => (v === "Inactive" ? "In-active" : v);

/* ---- date helpers ---- */
/* small date helpers used by the sample data in the pages */
const DAY = 86400000;
export const addDays = (n) => new Date(Date.now() + n * DAY);
/* CSV download name with today's date: csvName("Trips") -> "trips-2026-12-18.csv" */
export const csvName = (name) => `${String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${new Date().toLocaleDateString("en-CA")}.csv`;
export const isoDay = (n) => addDays(n).toLocaleDateString("en-CA");
export const fmtDate = (d) =>
  d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

/* "09:30" / "21:05" -> "09:30 AM" / "09:05 PM" */
export const fmtTime = (t) => {
  if (!/^\d{1,2}:\d{2}$/.test(t || "")) return t || "";
  const [h, m] = t.split(":").map(Number);
  return `${String(h % 12 || 12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

/* ---- clip helpers ---- */
/* App-wide rule: long free-text table columns (address, description, narration, notes, remarks)
   show at most 50 characters. The full text stays available as a hover tooltip. */
export const CLIP_LEN = 50;
const LONG_TEXT = /address|description|narration|notes?\b|remarks/i;

/* how many characters a column may show (0 = no limit). Column can override with `clip: n` (or clip: 0 to opt out). */
export const clipLimit = (col) => (col.clip !== undefined ? col.clip : LONG_TEXT.test(`${col.key || ""} ${col.label || ""}`) ? CLIP_LEN : 0);

export const stripTags = (h) => String(h || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

/* plain-text view of a value, cut to `max` characters with an ellipsis */
export const clipText = (v, max = CLIP_LEN) => {
  const t = stripTags(v);
  return t.length > max ? t.slice(0, max).trimEnd() + "…" : t;
};

/* today as yyyy-mm-dd in the local time zone (toISOString() gives the UTC day, which is "yesterday" early morning in India) */
export const localToday = () => new Date().toLocaleDateString("en-CA");

/* oldest record first (1, 2, 3 …), for ids like 7 or "DA-12" */
export const byId = (a: any, b: any) => String(a.id).localeCompare(String(b.id), undefined, { numeric: true });
