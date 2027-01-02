import { useEffect, useRef, useState } from "react";
import { X, Filter, FilterX, Search, RefreshCw } from "lucide-react";
import DateField from "./DateField";
import { statusText } from "../utils/helpers";
import FilterPanel from "./FilterPanel";
import "../assets/styles/controls.css";

const QUICK = 4; /* filter inputs shown right after the search box; every other filter lives in the filter dropdown */

/* one filter input: select | text | date range  (values: { key } or { key__from, key__to }) */
function FilterInput({ def, fv, set, inline }: any) {
  if (def.kind === "date") {
    return (
      <div className="zfi zfi-date">
        <span className="zfi-lbl">{def.label}</span>
        <div className="zfi-range">
          <DateField value={fv[`${def.key}__from`] || ""} max={fv[`${def.key}__to`] || undefined} placeholder="From" onChange={(v) => set(`${def.key}__from`, v)} />
          <DateField value={fv[`${def.key}__to`] || ""} min={fv[`${def.key}__from`] || undefined} placeholder="To" onChange={(v) => set(`${def.key}__to`, v)} />
        </div>
      </div>
    );
  }
  return (
    <div className={`zfi ${inline ? "inline" : ""}`}>
      {!inline && <span className="zfi-lbl">{def.label}</span>}
      {def.kind === "select" ? (
        <select value={fv[def.key] || ""} onChange={(e) => set(def.key, e.target.value)} aria-label={def.label}>
          <option value="">{inline ? `Select ${def.label}` : `All ${def.label}`}</option>
          {def.options.map((o) => <option key={o} value={String(o)}>{statusText(String(o))}</option>)}
        </select>
      ) : (
        <input value={fv[def.key] || ""} placeholder={inline ? def.label : `Filter by ${def.label.toLowerCase()}`} onChange={(e) => set(def.key, e.target.value)} aria-label={def.label} />
      )}
    </div>
  );
}

/**
 * Search box (auto – results update while typing, plus a Search button / Enter to apply instantly) + quick filter inputs + a filter button.
 * The filter button opens the filter panel (field list, Find / Cancel, Any / All) with the remaining filters (only shown when there are more than 3).
 *
 * defs:  [{ key, label, kind: "select" | "text" | "date", options? }]   fv / onFv: filter values { key, key__from, key__to }
 * quick: optional array of defs keys to show inline (max 3); default = first 3 non-date defs
 */
export default function SearchBar({ value, onSearch, placeholder, defs = [], fv = {}, onFv, mode = "all", onMode, quick, onRefresh, children, searchOnly /* just the search input, no buttons */ }: any) {
  const [t, setT] = useState<any>(value || "");
  const [open, setOpen] = useState<any>(false);
  const quickDefs = (quick ? quick.map((k) => defs.find((d) => d.key === k)).filter(Boolean) : defs.filter((d) => d.kind !== "date")).slice(0, QUICK);
  const moreDefs = defs.filter((d) => !quickDefs.includes(d));
  const pick = (v) => Object.fromEntries(quickDefs.map((d) => [d.key, v[d.key] || ""]));
  const [dq, setDq] = useState<any>(() => pick(fv)); /* values of the inline filters */
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const applied = useRef({ q: (value || "").trim(), dq: pick(fv) }); /* what the page has already been given */
  const fvRef = useRef(fv);
  fvRef.current = fv;

  /* changes made from outside (Reset view, Clear filters, filter panel) are copied into the inputs */
  useEffect(() => { if ((value || "") !== applied.current.q) { applied.current.q = (value || "").trim(); setT(value || ""); } }, [value]);
  useEffect(() => { const p = pick(fv); if (!same(p, applied.current.dq)) { applied.current.dq = p; setDq(p); } }, [fv]); // eslint-disable-line react-hooks/exhaustive-deps

  /* AUTO search: typing / choosing a filter updates the list by itself after a short pause */
  useEffect(() => {
    const h = setTimeout(() => {
      const nq = t.trim();
      if (nq !== applied.current.q) { applied.current.q = nq; onSearch(nq); }
      if (!same(dq, applied.current.dq)) { applied.current.dq = dq; onFv?.({ ...fvRef.current, ...dq }); }
    }, 250);
    return () => clearTimeout(h);
  }, [t, dq]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Search button / Enter: apply right away instead of waiting for the short typing pause */
  const runNow = () => {
    const nq = t.trim();
    applied.current.q = nq; onSearch(nq);
    applied.current.dq = dq; onFv?.({ ...fvRef.current, ...dq });
  };
  /* Refresh button: clear the search box and filters, then reload the data if the page can */
  const refresh = () => {
    setT(""); setDq(pick({}));
    applied.current = { q: "", dq: pick({}) };
    onSearch(""); onFv?.({});
    onRefresh?.();
  };
  const set = (k, v) => setDq((p) => ({ ...p, [k]: v }));
  const on = (d) => (d.kind === "date" ? fv[`${d.key}__from`] || fv[`${d.key}__to`] : fv[d.key]);
  const activeAll = defs.filter(on).length;
  const activeMore = moreDefs.filter(on).length;

  return (
    <div className="zsb">
      <div className="zsearch">
        <input placeholder={placeholder} value={t} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => e.key === "Enter" && runNow()} />
        {t && <button type="button" onClick={() => { setT(""); applied.current.q = ""; onSearch(""); }} aria-label="Clear"><X size={15} /></button>}
      </div>
      {quickDefs.map((d) => <FilterInput key={d.key} def={d} fv={dq} set={set} inline />)}
      {children}
      {moreDefs.length > 0 && (
        <>
          <button type="button" className={`zicon ${open || activeMore ? "on" : ""}`} onClick={() => setOpen((v) => !v)} title="Filter" aria-label="Filter" aria-expanded={open}>
            <Filter size={17} />{activeMore > 0 && <i />}
          </button>
          <FilterPanel open={open} onClose={() => setOpen(false)} defs={moreDefs} values={fv} mode={mode}
            onApply={(v, m) => { onFv?.(v); onMode?.(m); }} />
        </>
      )}
      {activeAll > 0 && <button type="button" className="zicon" onClick={() => onFv?.({})} title="Clear filters" aria-label="Clear filters"><FilterX size={17} /></button>}
      {!searchOnly && (<>
      <button type="button" className="zbtn zsb-go" onClick={runNow} title="Search" aria-label="Search"><Search size={15} /></button>
      <button type="button" className="zbtn zsb-go zsb-refresh" onClick={refresh} title="Refresh" aria-label="Refresh"><RefreshCw size={15} /></button>
      </>)}
    </div>
  );
}
