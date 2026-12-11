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
