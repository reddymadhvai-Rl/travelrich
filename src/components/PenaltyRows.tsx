import { Plus, Trash2 } from "lucide-react";

const box = { width: "100%", height: 40, padding: "0 10px", border: "1px solid #d8dee9", borderRadius: 8, background: "#fff", color: "#1f2937" };
const field = { display: "grid", gap: 4, fontSize: 13, alignContent: "start" };

const emptyRow = () => ({ clause: "", amount: "" });
const decimal = (v: string) => v.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1");

/* also reads the earlier single text value */
const toRows = (value: any): any[] => {
    if (Array.isArray(value)) return value;
    return typeof value === "string" && value.trim() ? [{ clause: value, amount: "" }] : [];
};

export const cleanPenalties = (value: any) =>
    toRows(value)
        .filter((r) => r.clause?.trim() || r.amount)
        .map((r) => ({ ...(r.id ? { id: r.id } : {}), clause: String(r.clause || "").trim(), amount: r.amount || "" }));

export const penaltyText = (value: any) =>
    toRows(value).map((r, i) => `${i + 1}. ${r.clause}${r.amount ? ` (₹${r.amount})` : ""}`).join(" | ") || "N/A";

export const validatePenalties = (value: any) => {
    const rows = toRows(value);
    if (!rows.length) return "Add at least one penalty clause";
    const i = rows.findIndex((r) => !r.clause?.trim() || !/^\d+(\.\d{1,2})?$/.test(r.amount));
    return i === -1 ? "" : `Enter clause and a valid amount in Penalty ${i + 1}`;
};

/* one line per penalty: clause + amount */
export default function PenaltyRows({ value, onChange, invalid }: any) {
    const saved = toRows(value);
    const rows = saved.length ? saved : [emptyRow()];

    const amountOk = (v: any) => /^\d+(\.\d{1,2})?$/.test(String(v ?? ""));
    const bad = (wrong: boolean) => (invalid && wrong ? { ...box, borderColor: "#e0314b" } : box);

    const edit = (i: number, k: string, v: string) =>
        onChange(rows.map((r, n) => (n === i ? { ...r, [k]: k === "amount" ? decimal(v) : v } : r)));

    return (
        <div style={{ display: "grid", gap: 10 }}>
            {rows.map((r, i) => (
                <div key={i} style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
                    <label style={{ ...field, flex: "2 1 240px" }}>
                        <span>Penalty Clause {i + 1} <span className="zreq">*</span></span>
                        <input style={bad(!r.clause?.trim())} value={r.clause || ""} placeholder="Enter penalty clause" onChange={(e) => edit(i, "clause", e.target.value)} />
                        {invalid && !r.clause?.trim() && <small className="cell-err">Penalty clause is required</small>}
                    </label>
                    <label style={{ ...field, flex: "1 1 160px" }}>
                        <span>Amount (₹) <span className="zreq">*</span></span>
                        <input style={bad(!amountOk(r.amount))} inputMode="decimal" value={r.amount || ""} placeholder="Enter amount" onChange={(e) => edit(i, "amount", e.target.value)} />
                        {invalid && !amountOk(r.amount) && <small className="cell-err">Enter a valid amount</small>}
                    </label>
                    <button type="button" className="zbtn ghost" style={{ height: 40 }} disabled={rows.length === 1}
                        onClick={() => onChange(rows.filter((_, n) => n !== i))} aria-label={`Remove penalty ${i + 1}`}>
                        <Trash2 size={14} />
                    </button>
                </div>
            ))}

            <button type="button" className="zbtn" style={{ justifySelf: "start", height: 40 }} onClick={() => onChange([...rows, emptyRow()])}>
                <Plus size={14} /> Add Penalty
            </button>
        </div>
    );
}