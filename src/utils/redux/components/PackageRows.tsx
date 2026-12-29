import { Plus, Trash2 } from "lucide-react";

const TYPES = ["AC", "Non-AC"];
const box = { width: "100%", height: 40, padding: "0 10px", border: "1px solid #d8dee9", borderRadius: 8, background: "#fff", color: "#1f2937" };
const empty = (type = "") => ({ type, amount: "", kmpl: "" });

export const packageText = (rows: any) =>
    Array.isArray(rows) && rows.length ? rows.map((r) => `${r.type}: ₹${r.amount || "-"}, KMPL ${r.kmpl || "-"}`).join(" | ") : "N/A";

/* Package Amount: pick AC / Non-AC, then enter amount and KMPL (one line per type) */
export default function PackageRows({ value, onChange }: any) {
    const rows = Array.isArray(value) && value.length ? value : [empty()];
    const edit = (i: number, k: string, v: string) =>
        onChange(rows.map((r, n) => (n === i ? { ...r, [k]: k === "type" ? v : v.replace(/[^\d.]/g, "") } : r)));
    const free = TYPES.filter((t) => !rows.some((r) => r.type === t));

    return (
        <div>
            {rows.map((r, i) => (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: 12, marginBottom: 10, alignItems: "center" }}>
                    <select style={box} aria-label="Package type" value={r.type} onChange={(e) => edit(i, "type", e.target.value)}>
                        <option value="">Select AC / Non-AC</option>
                        {TYPES.filter((t) => t === r.type || free.includes(t)).map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <input style={box} inputMode="decimal" aria-label="Package amount" placeholder="Package Amount (₹)" value={r.amount} onChange={(e) => edit(i, "amount", e.target.value)} />
                    <input style={box} inputMode="decimal" aria-label="KMPL" placeholder="KMPL" value={r.kmpl} onChange={(e) => edit(i, "kmpl", e.target.value)} />
                    <button type="button" className="zbtn ghost" disabled={rows.length === 1} onClick={() => onChange(rows.filter((_, n) => n !== i))} aria-label="Remove package"><Trash2 size={14} /></button>
                </div>
            ))}
            {rows.length < TYPES.length && <button type="button" className="zbtn" onClick={() => onChange([...rows, empty(free[0])])}><Plus size={14} /> Add Package</button>}
        </div>
    );
}