import { useEffect, useMemo, useState } from "react";
import { Search, ChevronRight, ArrowLeft, Check } from "lucide-react";
import DateField from "./DateField";
import { statusText } from "../utils/helpers";
import "../assets/styles/controls.css";

/**
 * Right-side "Filter" panel (field list -> drill into a field -> Find / Cancel, Any / All of these).
 *
 * defs:   [{ key, label, kind: "select" | "date" | "text", options?: string[] }]
 * values: { [key]: string, [`${key}__from`]: iso, [`${key}__to`]: iso }
 * onApply(values, mode)   mode = "all" | "any"
 */
export default function FilterPanel({ open, onClose, defs, values, mode = "all", onApply }: any) {
  const [draft, setDraft] = useState<any>(values);
  const [m, setM] = useState<any>(mode);
  const [openKey, setOpenKey] = useState<any>(null);
  const [q, setQ] = useState<any>("");

  useEffect(() => { if (open) { setDraft(values); setM(mode); setOpenKey(null); setQ(""); } }, [open]); // eslint-disable-line

  const def = defs.find((d) => d.key === openKey);
  const setV = (k, v) => setDraft((p) => ({ ...p, [k]: v }));

  const summary = (d) => {
    if (d.kind === "date") {
      const a = draft[`${d.key}__from`]; const b = draft[`${d.key}__to`];
      return a || b ? `${a || "…"} → ${b || "…"}` : "";
    }
    return draft[d.key] || "";
  };

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return defs;
    return defs.filter((d) => d.label.toLowerCase().includes(t));
  }, [defs, q]);
  const options = useMemo(() => {
    if (!def || def.kind !== "select") return [];
    const t = q.trim().toLowerCase();
    return t ? def.options.filter((o) => String(o).toLowerCase().includes(t)) : def.options;
  }, [def, q]);

  if (!open) return null;
  const go = (k) => { setOpenKey(k); setQ(""); };
  const back = () => { setOpenKey(null); setQ(""); };

  return (
    <>
      <div className="zscrim" onClick={onClose} />
      <aside className="fp" role="dialog" aria-label="Filter">
        <div className="fp-head">
          {def ? (
            <button type="button" className="fp-back" onClick={back}><ArrowLeft size={17} /> {def.label}</button>
          ) : <b>Filter</b>}
          <button type="button" className="fp-reset" onClick={() => setDraft({})}>Reset</button>
        </div>

        {(!def || def.kind === "select") && (
          <div className="fp-search">
            <Search size={16} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={def ? `Search ${def.label.toLowerCase()}` : "Filter Search"} />
          </div>
        )}

        <div className="fp-body">
          {!def && list.map((d) => (
            <button type="button" className="fp-row" key={d.key} onClick={() => go(d.key)}>
              <span>{d.label}{summary(d) && <em>{summary(d)}</em>}</span>
              <ChevronRight size={17} />
            </button>
          ))}
          {!def && !list.length && <div className="fp-empty">No filters found</div>}

          {def?.kind === "select" && (
            <>
              {options.map((o) => (
                <button type="button" key={o} className={`fp-opt ${draft[def.key] === String(o) ? "on" : ""}`}
                  onClick={() => setV(def.key, draft[def.key] === String(o) ? "" : String(o))}>
                  <span>{statusText(String(o))}</span>{draft[def.key] === String(o) && <Check size={16} />}
                </button>
              ))}
              {!options.length && <div className="fp-empty">No options</div>}
            </>
          )}
          {def?.kind === "date" && (
            <div className="fp-pad">
              <span className="fp-lbl">From</span>
              <DateField value={draft[`${def.key}__from`] || ""} max={draft[`${def.key}__to`] || undefined} placeholder="From" onChange={(v) => setV(`${def.key}__from`, v)} />
              <span className="fp-lbl">To</span>
              <DateField value={draft[`${def.key}__to`] || ""} min={draft[`${def.key}__from`] || undefined} placeholder="To" onChange={(v) => setV(`${def.key}__to`, v)} />
            </div>
          )}
          {def?.kind === "text" && (
            <div className="fp-pad">
              <input className="fp-input" autoFocus value={draft[def.key] || ""} placeholder={`Filter by ${def.label.toLowerCase()}`} onChange={(e) => setV(def.key, e.target.value)} />
            </div>
          )}
        </div>

        <div className="fp-mode">
          <label><input type="radio" name="fp_mode" checked={m === "any"} onChange={() => setM("any")} /> Any of these</label>
          <label><input type="radio" name="fp_mode" checked={m === "all"} onChange={() => setM("all")} /> All of these</label>
        </div>
        <div className="fp-foot">
          <button type="button" className="zbtn" onClick={() => { onApply(draft, m); onClose(); }}>Find</button>
          <button type="button" className="zbtn ghost" onClick={onClose}>Cancel</button>
        </div>
      </aside>
    </>
  );
}

/** Rows that satisfy the applied filter values. `iso(v)` converts a row value to yyyy-mm-dd for date filters. */
export function applyFilters(rows, defs, fv, mode = "all", iso = (v) => v) {
  const active = defs.filter((d) => (d.kind === "date" ? fv[`${d.key}__from`] || fv[`${d.key}__to`] : fv[d.key]));
  if (!active.length) return rows;
  const test = (r, d) => {
    const v = r[d.key];
    if (d.kind === "select") return String(v ?? "") === fv[d.key];
    if (d.kind === "text") return String(v ?? "").toLowerCase().includes(fv[d.key].toLowerCase());
    const x = iso(v), a = fv[`${d.key}__from`], b = fv[`${d.key}__to`];
    return !!x && (!a || x >= a) && (!b || x <= b);
  };
  return rows.filter((r) => (mode === "any" ? active.some((d) => test(r, d)) : active.every((d) => test(r, d))));
}
export const countFilters = (defs, fv) => defs.filter((d) => (d.kind === "date" ? fv[`${d.key}__from`] || fv[`${d.key}__to`] : fv[d.key])).length;
