import { useEffect, useRef, useState } from "react";
import { Loader2, MapPin } from "lucide-react";
import { GOOGLE_MAPS_API_KEY } from "../config/config";
import "../assets/styles/controls.css";

/* Text box with Google place suggestions (Places API (New)).
   Typing shows suggestions; picking one looks up its coordinates and calls onPick({ name, label, lat, lon })
   so the form can fill Latitude / Longitude. `bias` = address of the selected branch – places near it are listed first. */
export type Place = { name: string; label: string; lat: string; lon: string };
type Suggestion = { id: string; name: string; label: string };

const API = "https://places.googleapis.com/v1";
const coord = (v) => String(Number(Number(v).toFixed(7))); // max 7 decimals (same rule as the form validation)

async function google(path: string, fields: string, body?: any, signal?: AbortSignal) {
  const res = await fetch(`${API}/${path}`, {
    method: body ? "POST" : "GET",
    signal,
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": GOOGLE_MAPS_API_KEY, ...(fields ? { "X-Goog-FieldMask": fields } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error?.message || `Google Places error ${res.status}`);
  return j;
}

const centers = new Map<string, any>(); // branch address -> centre point (looked up once)
async function centerOf(address: string, signal: AbortSignal) {
  if (!address) return null;
  if (!centers.has(address)) {
    try {
      const j = await google("places:searchText", "places.location", { textQuery: address, regionCode: "IN", pageSize: 1 }, signal);
      centers.set(address, j.places?.[0]?.location || null);
    } catch (e: any) {
      if (e?.name === "AbortError") throw e;
      return null; // suggestions still work without the bias
    }
  }
  return centers.get(address);
}

async function suggest(input: string, bias: string, sessionToken: string, signal: AbortSignal): Promise<Suggestion[]> {
  const center = await centerOf(bias, signal);
  const j = await google("places:autocomplete", "", {
    input, sessionToken, includedRegionCodes: ["in"], languageCode: "en",
    ...(center ? { locationBias: { circle: { center, radius: 50000 } } } : {}),
  }, signal);
  return (j.suggestions || []).map((x) => x.placePrediction).filter(Boolean)
    .map((p) => ({ id: p.placeId, name: p.structuredFormat?.mainText?.text || p.text.text, label: p.text.text }));
}

/* keep only the characters the Site Location Name rule accepts */
const cleanName = (v: string) => v.replace(/[^A-Za-z0-9 &/().,-]+/g, " ").replace(/\s+/g, " ").replace(/^[^A-Za-z0-9]+/, "").trim();
const newSession = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

export default function PlaceSearch({ id, value, onChange, onPick, bias = "", placeholder, maxLength, invalid }: any) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Suggestion[]>([]);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const [hi, setHi] = useState(0);
  const ref = useRef<any>(null);
  const timer = useRef<any>(null);
  const abort = useRef<AbortController | null>(null);
  const session = useRef(newSession()); // one Google billing session: typing + the final pick
  const seq = useRef(0); // ignores a coordinate lookup that finishes after the user typed again

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => { document.removeEventListener("mousedown", h); clearTimeout(timer.current); abort.current?.abort(); };
  }, []);

  const lookup = (text: string) => {
    clearTimeout(timer.current);
    abort.current?.abort();
    seq.current++;
    const t = text.trim();
    if (t.length < 2) { setItems([]); setBusy(false); setFailed(""); return; }
    setBusy(true); setFailed("");
    timer.current = setTimeout(async () => {
      const ctl = new AbortController();
      abort.current = ctl;
      try {
        setItems(await suggest(t, bias, session.current, ctl.signal)); setHi(0);
      } catch (e: any) {
        if (e?.name !== "AbortError") { console.warn("Place search failed", e); setItems([]); setFailed(e?.message || "Could not search places"); }
        else return;
      }
      setBusy(false);
    }, 450); // wait until the user stops typing
  };

  const pick = async (s: Suggestion) => {
    const mine = ++seq.current;
    const name = (cleanName(s.name) || cleanName(s.label)).slice(0, maxLength || 100);
    clearTimeout(timer.current); abort.current?.abort();
    setOpen(false); setItems([]); setBusy(false); setFailed("");
    onChange(name || s.name);
    try {
      const token = session.current;
      session.current = newSession();
      const j = await google(`places/${encodeURIComponent(s.id)}?sessionToken=${token}`, "location");
      if (mine !== seq.current) return;
      onPick?.({ name: name || s.name, label: s.label, lat: coord(j.location.latitude), lon: coord(j.location.longitude) });
    } catch (e: any) {
      console.warn("Place lookup failed", e);
      if (mine === seq.current) { setFailed(e?.message || "Could not get the location"); setOpen(true); }
    }
  };
  const key = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setHi((h) => Math.min(h + 1, items.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
    else if (e.key === "Enter" && open && items[hi]) { e.preventDefault(); pick(items[hi]); }
    else if (e.key === "Escape" || e.key === "Tab") setOpen(false);
  };
  const typed = String(value || "").trim().length >= 2;

  return (
    <div className="ss" ref={ref}>
      <input
        id={id} type="text" autoComplete="off" maxLength={maxLength} aria-invalid={invalid} role="combobox" aria-expanded={open}
        value={value || ""} placeholder={placeholder} onKeyDown={key}
        onChange={(e) => { onChange(e.target.value); setOpen(true); lookup(e.target.value); }}
      />
      {open && typed && (
        <ul className="ss-list" role="listbox">
          {busy ? <li className="empty"><Loader2 size={13} className="spin" /> Searching places…</li>
            : failed ? <li className="empty">{failed} – enter latitude / longitude manually</li>
              : items.length ? items.map((p, i) => (
                <li key={p.id} role="option" aria-selected={i === hi} className={i === hi ? "hi" : ""}
                  onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setHi(i)} onClick={() => pick(p)}>
                  <MapPin size={13} /> <span>{p.label}</span>
                </li>
              )) : <li className="empty">No places found – enter latitude / longitude manually</li>}
          <li className="empty ss-credit">Powered by Google</li>
        </ul>
      )}
    </div>
  );
}
