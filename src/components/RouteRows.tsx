import { useEffect, useRef, useState } from "react";
import { Plus, Trash2, ChevronDown, Check } from "lucide-react";
import { useMasterRows, useSeatingOptions } from "../redux/stores/masterHooks";

const COLS = [
    ["routeName", "Route Name"], ["seating", "Seating Capacity"], ["shift", "Shifts"],
    ["shiftTiming", "Shift Timings"], ["monthlyKm", "Monthly Km"], ["mode", "Mode of Operation"],
];
const TYPES = ["AC", "Non-AC"];
const NUMERIC = ["seating", "monthlyKm"];
const emptyRow = (): any => Object.fromEntries(COLS.map(([k]) => [k, ""]));
const emptyPackage = (type: string) => ({ type, amount: "", kmpl: "" });
const decimal = (v: string) => v.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1");

const box = { width: "100%", height: 40, padding: "0 10px", border: "1px solid #d8dee9", borderRadius: 8, background: "#fff", color: "#1f2937" };
const field = { display: "grid", gap: 4, fontSize: 13, alignContent: "start" };
const grid = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 };

/* also reads routes saved with the earlier single AC / Non-AC dropdown */
const getPackages = (r: any): any[] =>
    r.packages || (r.acType ? [{ type: r.acType, amount: r.packageAmount || "", kmpl: r.kmpl || "" }] : []);

const modeText = (r: any) => getPackages(r).map((p) => p.type).join(", ");

export const routeText = (rows: any) =>
    Array.isArray(rows) && rows.length
        ? rows.map((r, i) => `${i + 1}. ${[
            ...COLS.map(([k, l]) => {
                const v = k === "mode" ? modeText(r) : r[k];
                return v ? `${l}: ${v}` : "";
            }),
            ...getPackages(r).map((p) => `${p.type} (Amount: ₹${p.amount || "-"}, KMPL: ${p.kmpl || "-"})`),
        ].filter(Boolean).join(", ")}`).join(" | ")
        : "N/A";

/* Mode of Operation dropdown: closes on select, outside click or Esc */
function AcDropdown({ selected, onSelect, invalid }: { selected: string[]; onSelect: (types: string[]) => void; invalid?: boolean }) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const outside = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
        const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
        document.addEventListener("mousedown", outside);
        document.addEventListener("keydown", esc);
        return () => {
            document.removeEventListener("mousedown", outside);
            document.removeEventListener("keydown", esc);
        };
    }, [open]);

    const both = TYPES.every((t) => selected.includes(t));
    const options = [
        ...TYPES.map((t) => ({
            label: t,
            checked: selected.includes(t),
            next: selected.includes(t) ? selected.filter((s) => s !== t) : [...selected, t],
        })),
        { label: "Both (AC + Non-AC)", checked: both, next: both ? [] : TYPES },
    ];

    return (
        <div ref={ref} style={{ position: "relative" }}>
            <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
                style={{ ...box, display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", borderColor: invalid ? "#e0314b" : open ? "#0a3d8f" : "#d8dee9" }}>
                <span style={{ color: selected.length ? "#1f2937" : "#6b7280" }}>{selected.join(", ") || "Select mode of operation"}</span>
                <ChevronDown size={16} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .15s" }} />
            </button>

            {open && (
                <div style={{ position: "absolute", top: 46, left: 0, right: 0, zIndex: 30, background: "#fff", border: "1px solid #d8dee9", borderRadius: 10, boxShadow: "0 10px 24px rgba(15,23,42,0.14)", padding: 6, display: "grid", gap: 2 }}>
                    {options.map((o) => (
                        <button key={o.label} type="button" role="checkbox" aria-checked={o.checked}
                            onClick={() => { onSelect(o.next); setOpen(false); }}
                            style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 10px", border: 0, borderRadius: 6, background: o.checked ? "#eef3fc" : "transparent", color: "#1f2937", cursor: "pointer", textAlign: "left" }}>
                            <span style={{ width: 16, height: 16, flexShrink: 0, borderRadius: 4, border: `1px solid ${o.checked ? "#0a3d8f" : "#c3cbd9"}`, background: o.checked ? "#0a3d8f" : "#fff", display: "grid", placeItems: "center" }}>
                                {o.checked && <Check size={12} color="#fff" strokeWidth={3} />}
                            </span>
                            {o.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

/* "Assign Routes +" : one block per route, including its packages */
export default function RouteRows({ value, onChange, invalid }: any) {
    /* Route Name comes from Master Data -> Routes */
    const names: string[] = [...new Set(useMasterRows("routeLocation").filter((r: any) => r.status !== "Inactive").map((r: any) => r.routeLocationName))] as string[];
    const rows = Array.isArray(value) && value.length ? value : [emptyRow()];
    const seatOptions = useSeatingOptions(true);
    const empty = (v: any) => !!invalid && !String(v ?? "").trim();
    const bad = (v: any) => (empty(v) ? { ...box, borderColor: "#e0314b" } : box);
    const msg = (v: any, label: string) => empty(v) && <small className="cell-err">{label} is required</small>;

    const edit = (i: number, k: string, v: string) =>
        onChange(rows.map((r, n) => (n === i ? { ...r, [k]: NUMERIC.includes(k) ? v.replace(/\D/g, "") : v } : r)));

    /* mode is saved from the selected packages */
    const savePackages = (i: number, list: any[]) =>
        onChange(rows.map((r, n) => {
            if (n !== i) return r;
            const { acType, packageAmount, kmpl, ...rest } = r;
            return { ...rest, mode: list.map((p) => p.type).join(", "), packages: list.length ? list : undefined };
        }));

    /* keeps AC first and keeps values already typed */
    const select = (i: number, types: string[]) => {
        const list = getPackages(rows[i]);
        savePackages(i, TYPES.filter((t) => types.includes(t)).map((t) => list.find((p) => p.type === t) || emptyPackage(t)));
    };

    const editPackage = (i: number, type: string, k: string, v: string) =>
        savePackages(i, getPackages(rows[i]).map((p) => (p.type === type ? { ...p, [k]: decimal(v) } : p)));

    return (
        <div>
            {rows.map((r, i) => {
                const packages = getPackages(r);

                return (
                    <div key={i} style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: 14, marginBottom: 12, background: "#f9fafc" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                            <b style={{ color: "#0a3d8f" }}>Route {i + 1}</b>
                            <button type="button" className="zbtn ghost" disabled={rows.length === 1} onClick={() => onChange(rows.filter((_, n) => n !== i))} aria-label={`Remove route ${i + 1}`}>
                                <Trash2 size={14} />
                            </button>
                        </div>

                        <div style={grid}>
                            {COLS.map(([k, label]) => (
                                k === "mode" ? (
                                    <div key={k} style={field}>
                                        <span>{label} <span className="zreq">*</span></span>
                                        <AcDropdown invalid={!!invalid && !packages.length} selected={packages.map((p) => p.type)} onSelect={(types) => select(i, types)} />
                                        {!!invalid && !packages.length && <small className="cell-err">{label} is required</small>}
                                    </div>
                                ) : (
                                    <label key={k} style={field}>
                                        <span>{label} <span className="zreq">*</span></span>
                                        {k === "routeName" ? (
                                            <select style={bad(r[k])} value={r[k] || ""} onChange={(e) => edit(i, k, e.target.value)}>
                                                <option value="">Select route</option>
                                                {[...new Set([...names, r[k]].filter(Boolean))].map((n) => <option key={n} value={n}>{n}</option>)}
                                            </select>
                                        ) : k === "seating" ? (
                                            <select style={bad(r[k])} value={r[k] || ""} onChange={(e) => edit(i, k, e.target.value)}>
                                                <option value="">Select seating capacity</option>
                                                {seatOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                                                {r[k] && !seatOptions.some((o) => o.value === String(r[k])) && <option value={r[k]}>{r[k]}</option>}
                                            </select>
                                        ) : (
                                            <input style={bad(r[k])} value={r[k] || ""} placeholder={`Enter ${label.toLowerCase()}`} onChange={(e) => edit(i, k, e.target.value)} />
                                        )}
                                        {msg(r[k], label)}
                                    </label>
                                )
                            ))}

                            {i === rows.length - 1 && (
                                <button type="button" className="zbtn" style={{ alignSelf: "end", justifySelf: "start", height: 40 }} onClick={() => onChange([...rows, emptyRow()])}>
                                    <Plus size={14} /> Add Route
                                </button>
                            )}
                        </div>

                        {packages.map((p) => (
                            <div key={p.type} style={{ ...grid, marginTop: 12 }}>
                                <label style={field}>
                                    <span>{p.type} Package Amount (₹) <span className="zreq">*</span></span>
                                    <input style={bad(p.amount)} inputMode="decimal" value={p.amount} placeholder={`Enter ${p.type} package amount`} onChange={(e) => editPackage(i, p.type, "amount", e.target.value)} />
                                    {msg(p.amount, "Amount")}
                                </label>
                                <label style={field}>
                                    <span>{p.type} KMPL <span className="zreq">*</span></span>
                                    <input style={bad(p.kmpl)} inputMode="decimal" value={p.kmpl} placeholder={`Enter ${p.type} KMPL`} onChange={(e) => editPackage(i, p.type, "kmpl", e.target.value)} />
                                    {msg(p.kmpl, "KMPL")}
                                </label>
                            </div>
                        ))}
                    </div>
                );
            })}
        </div>
    );
}