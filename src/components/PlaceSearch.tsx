import { useEffect, useRef, useState } from "react";
import { Loader2, MapPin } from "lucide-react";
import "../assets/styles/controls.css";

/* Text box with place suggestions – search-as-you-type, no API key.
   Photon (OpenStreetMap, made for autocomplete, finds metro stations / colonies / landmarks) and Nominatim are
   searched together and the results are merged. Picking one calls onPick({ name, label, lat, lon }) so the form can
   fill Latitude / Longitude. `bias` = city of the selected branch – its places are listed first. */
export type Place = { name: string; label: string; lat: string; lon: string; approx?: boolean };

const PHOTON = "https://photon.komoot.io/api/";
const NOMINATIM = "https://nominatim.openstreetmap.org/search";
const coord = (v) => String(Number(Number(v).toFixed(7))); // max 7 decimals (same rule as the form validation)
const uniq = (a: string[]) => a.filter((x, i) => x && a.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i);

const centers = new Map<string, Promise<{ lat: number; lon: number } | null>>(); // city -> centre point (looked up once)
async function cityCenter(city: string, signal: AbortSignal) {
  if (!city) return null;
  if (!centers.has(city)) {
    centers.set(city, fetch(`${PHOTON}?q=${encodeURIComponent(city)}&limit=1&lang=en`, { signal })
      .then((r) => r.json())
      .then((j) => { const c = j.features?.[0]?.geometry?.coordinates; return c ? { lat: c[1], lon: c[0] } : null; })
      .catch(() => { centers.delete(city); return null; }));
  }
  return centers.get(city)!;
}

async function photon(q: string, city: string, signal: AbortSignal): Promise<Place[]> {
  const c = await cityCenter(city, signal);
  const bias = c ? `&lat=${c.lat}&lon=${c.lon}` : "";
  const res = await fetch(`${PHOTON}?q=${encodeURIComponent(q)}&limit=10&lang=en${bias}`, { signal });
  if (!res.ok) throw new Error("Photon failed");
  const j = await res.json();
  return (j.features || [])
    .filter((f) => !f.properties?.countrycode || f.properties.countrycode === "IN")
    .map((f) => {
      const p = f.properties || {};
      const name = p.name || p.street || q;
      return { name, label: uniq([name, p.street, p.district, p.city, p.state]).join(", "), lat: coord(f.geometry.coordinates[1]), lon: coord(f.geometry.coordinates[0]) };
    });
}

async function nominatim(q: string, signal: AbortSignal): Promise<Place[]> {
  const res = await fetch(`${NOMINATIM}?format=jsonv2&limit=8&countrycodes=in&accept-language=en&q=${encodeURIComponent(q)}`, { signal });
  if (!res.ok) throw new Error("Nominatim failed");
  const rows = await res.json();
  return rows.map((r) => {
    const parts = String(r.display_name || "").split(", ");
    return { name: r.name || parts[0] || q, label: parts.slice(0, 4).join(", "), lat: coord(r.lat), lon: coord(r.lon) };
  });
}

/* all sources at once, merged, same place only once */
async function search(q: string, city: string, signal: AbortSignal): Promise<Place[]> {
  const jobs = [photon(q, city, signal), nominatim(city ? `${q}, ${city}` : q, signal), ...(city ? [nominatim(q, signal)] : [])];
  const done = await Promise.allSettled(jobs);
  if (done.every((d) => d.status === "rejected")) throw (done[0] as PromiseRejectedResult).reason;
  const out: Place[] = [];
  done.forEach((d) => {
    if (d.status !== "fulfilled") return;
    d.value.forEach((p) => {
      const dup = out.some((o) => o.label.toLowerCase() === p.label.toLowerCase() || (Math.abs(+o.lat - +p.lat) < 0.0005 && Math.abs(+o.lon - +p.lon) < 0.0005));
      if (!dup) out.push(p);
    });
  });
  return out.slice(0, 10);
}

/* Nothing (or little) found for the full text, e.g. "madhapur ayyapa s" -> OpenStreetMap does not know that exact name.
   Retry with fewer words ("madhapur ayyapa", "madhapur") and offer those areas; picking one keeps the name the user typed
   and fills the coordinates of the nearest known place (the user can fine-tune them). */
async function smartSearch(text: string, city: string, signal: AbortSignal): Promise<Place[]> {
  const out = await search(text, city, signal);
  const words = text.trim().split(/\s+/).filter(Boolean);
  for (let n = words.length - 1; n >= 1 && out.length < 6; n--) {
    const q = words.slice(0, n).join(" ");
    if (q.length < 3) break;
    const more = await search(q, city, signal);
    more.forEach((p) => {
      const dup = out.some((o) => o.label.toLowerCase() === p.label.toLowerCase() || (Math.abs(+o.lat - +p.lat) < 0.0005 && Math.abs(+o.lon - +p.lon) < 0.0005));
      if (!dup) out.push({ ...p, name: text.trim(), label: `${p.label} (nearby – adjust the numbers if needed)`, approx: true });
    });
  }
  return out.slice(0, 10);
}

export default function PlaceSearch({ id, value, onChange, onPick, bias = "", placeholder, maxLength, invalid }: any) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Place[]>([]);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [hi, setHi] = useState(0);
  const ref = useRef<any>(null);
  const timer = useRef<any>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => { document.removeEventListener("mousedown", h); clearTimeout(timer.current); abort.current?.abort(); };
  }, []);

  const lookup = (text: string) => {
    clearTimeout(timer.current);
    abort.current?.abort();
    const t = text.trim();
    if (t.length < 2) { setItems([]); setBusy(false); setFailed(false); return; }
    setBusy(true); setFailed(false);
    timer.current = setTimeout(async () => {
      const ctl = new AbortController();
      abort.current = ctl;
      try {
        setItems(await smartSearch(t, bias, ctl.signal)); setHi(0);
      } catch (e: any) {
        if (e?.name !== "AbortError") { console.warn("Place search failed", e); setItems([]); setFailed(true); }
        else return;
      }
      setBusy(false);
    }, 450); // wait until the user stops typing
  };

  const pick = (p: Place) => { onPick?.(p); setOpen(false); setItems([]); };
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
            : items.length ? items.map((p, i) => (
              <li key={`${p.lat},${p.lon},${i}`} role="option" aria-selected={i === hi} className={i === hi ? "hi" : ""}
                onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setHi(i)} onClick={() => pick(p)}>
                <MapPin size={13} /> <span>{p.label}</span>
              </li>
            )) : <li className="empty">{failed ? "Could not search places – enter latitude / longitude manually" : "No places found – enter latitude / longitude manually"}</li>}
          <li className="empty ss-credit">Map data © OpenStreetMap contributors · Photon</li>
        </ul>
      )}
    </div>
  );
}
