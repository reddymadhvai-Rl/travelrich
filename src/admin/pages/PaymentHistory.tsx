import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, History, IndianRupee, Wallet, ArrowDownToLine, Receipt, X, Download } from "lucide-react";
import { usePagination } from "../../components/Pagination";
import SearchBar from "../../components/SearchBar";
import { applyFilters, countFilters } from "../../components/FilterPanel";
import { addDays, fmtDate, csvName, byId } from "../../utils/helpers";

/* ---- sample data ---- */
const bk = (id, customer, from, to, vehicle, driver, d, travelTime, amount, advance, paid, discount, status, notes) => ({
  id, customer, from, to, route: `${from} → ${to}`, vehicle, driver, date: fmtDate(addDays(d)), travelTime,
  amount, advance, paid, discount, balance: amount - discount - advance - paid, status, notes,
});

const bookings = [
  bk("BK-1021", "Sri Lakshmi Travels", "Hyderabad", "Tirupati", "TS 09 UA 1234", "Ramesh Kumar", 0, "9 hrs", 18500, 5000, 13500, 0, "Ongoing", "2 days, night halt at Tirupati"),
  bk("BK-1022", "Rao Family", "Hyderabad", "Srisailam", "TS 07 UD 9012", "Venkat Rao", 1, "5 hrs", 9800, 2000, 3000, 300, "Confirmed", "Family of 6, early morning pickup"),
  bk("BK-1023", "TechNova Pvt Ltd", "Hyderabad", "Airport (Shamshabad)", "TS 12 UG 6070", "Naresh B", 2, "1 hr", 4200, 0, 0, 0, "Confirmed", "Corporate invoice required"),
  bk("BK-1024", "Green Valley School", "Hyderabad", "Ramoji Film City", "AP 28 TC 7788", "Mahesh Goud", -1, "1 hr 30 min", 32000, 10000, 22000, 0, "Completed", "School picnic, 40 students"),
  bk("BK-1025", "Mr. Prakash", "Hyderabad", "Vijayawada", "AP 09 TF 2210", "Prasad N", 0, "6 hrs", 14500, 3000, 4000, 500, "Ongoing", "One-way drop"),
  bk("BK-1026", "Anitha Weddings", "Hyderabad", "Local Wedding Package", "TS 08 UB 4521", "Suresh Reddy", 0, "10 hrs", 21000, 6000, 15000, 0, "Ongoing", "Decorated vehicle, 10 hours"),
];

const paymentHistory = [
  { id: "RC-9001", date: fmtDate(addDays(-6)), booking: "BK-1021", customer: "Sri Lakshmi Travels", type: "Advance", mode: "UPI", amount: 5000, ref: "UPI-5521908", by: "Admin" },
  { id: "RC-9002", date: fmtDate(addDays(0)), booking: "BK-1021", customer: "Sri Lakshmi Travels", type: "Payment", mode: "UPI", amount: 13500, ref: "UPI-5530011", by: "Madhavi" },
  { id: "RC-9003", date: fmtDate(addDays(-2)), booking: "BK-1022", customer: "Rao Family", type: "Advance", mode: "Cash", amount: 2000, ref: "—", by: "Rajesh" },
  { id: "RC-9004", date: fmtDate(addDays(-1)), booking: "BK-1022", customer: "Rao Family", type: "Payment", mode: "Cash", amount: 3000, ref: "—", by: "Rajesh" },
  { id: "RC-9005", date: fmtDate(addDays(-9)), booking: "BK-1024", customer: "Green Valley School", type: "Advance", mode: "Cheque", amount: 10000, ref: "CHQ-004512", by: "Admin" },
  { id: "RC-9006", date: fmtDate(addDays(-1)), booking: "BK-1024", customer: "Green Valley School", type: "Payment", mode: "Cheque", amount: 22000, ref: "CHQ-004560", by: "Admin" },
  { id: "RC-9007", date: fmtDate(addDays(-3)), booking: "BK-1025", customer: "Mr. Prakash", type: "Advance", mode: "UPI", amount: 3000, ref: "UPI-5499120", by: "Madhavi" },
  { id: "RC-9008", date: fmtDate(addDays(0)), booking: "BK-1025", customer: "Mr. Prakash", type: "Payment", mode: "UPI", amount: 4000, ref: "UPI-5531877", by: "Madhavi" },
  { id: "RC-9009", date: fmtDate(addDays(-5)), booking: "BK-1026", customer: "Anitha Weddings", type: "Advance", mode: "Card", amount: 6000, ref: "CARD-7781", by: "Admin" },
  { id: "RC-9010", date: fmtDate(addDays(-1)), booking: "BK-1026", customer: "Anitha Weddings", type: "Payment", mode: "Card", amount: 15000, ref: "CARD-7802", by: "Admin" },
];



const money = (v) => "₹" + Number(v || 0).toLocaleString("en-IN");
const pad = (n) => String(n).padStart(2, "0");
const toIso = (v) => { const d = new Date(v); return isNaN(d as any) ? "" : `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const MODES = ["UPI", "Cash", "Bank Transfer", "Cheque", "Card"];

export default function PaymentHistory() {
  const nav = useNavigate();
  const [fv, setFv] = useState<any>({});
  const [fMode, setFMode] = useState<any>("all");
  const filterDefs = [
    { key: "iso", label: "Date", kind: "date" },
    { key: "booking", label: "Booking", kind: "select", options: bookings.map((b) => b.id) },
    { key: "mode", label: "Payment Mode", kind: "select", options: MODES },
  ];
  const [q, setQ] = useState<any>("");
  const [showFilters, setShowFilters] = useState<any>(false);

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return applyFilters(paymentHistory.map((r) => ({ ...r, iso: toIso(r.date) })), filterDefs, fv, fMode)
      .filter((r) => !t || JSON.stringify(r).toLowerCase().includes(t))
      .sort((a, b) => a.iso.localeCompare(b.iso) || byId(a, b));
  }, [fv, fMode, q]);

  const { rows: pageRows, pager } = usePagination(rows);
  const activeFilters = countFilters(filterDefs, fv);
  const total = rows.reduce((s, r) => s + r.amount, 0);
  const adv = rows.filter((r) => r.type === "Advance").reduce((s, r) => s + r.amount, 0);
  const cards = [
    { label: "Total Received", value: money(total), icon: IndianRupee, cls: "fin-green" },
    { label: "Advances", value: money(adv), icon: ArrowDownToLine, cls: "fin-blue" },
    { label: "Payments", value: money(total - adv), icon: Wallet, cls: "fin-peach" },
    { label: "Transactions", value: rows.length, icon: Receipt, cls: "fin-lav" },
  ];
  const outstanding = bookings.reduce((s, b) => s + b.balance, 0);

  const exportCsv = () => {
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const head = ["Receipt No", "Date", "Booking", "Customer", "Type", "Mode", "Reference", "Received By", "Amount"];
    const csv = [head.join(","), ...rows.map((r) => [r.id, r.date, r.booking, r.customer, r.type, r.mode, r.ref, r.by, r.amount].map(esc).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = csvName("payment-history"); a.click(); URL.revokeObjectURL(a.href);
  };

  return (
    <div className="zpage">
      <div className="zhead">
        <p>Every advance and payment received against bookings. Outstanding balance across bookings: <b>{money(outstanding)}</b></p>
        <div className="zhead-r">
          <button className="zbtn ghost" onClick={exportCsv}><Download size={15} /> Export CSV</button>
          <button className="zbtn ghost" onClick={() => nav("/payments")}><ArrowLeft size={15} /> Manage Payments</button>
        </div>
      </div>

      <div className="att-cards">
        {cards.map((c) => (
          <div className={`fin-card ${c.cls}`} key={c.label}>
            <span className="fin-lbl">{c.label}</span>
            <div className="fin-row"><b className="fin-num">{c.value}</b><span className="fin-ico"><c.icon size={18} /></span></div>
          </div>
        ))}
      </div>

      <div className="zcard">
        <div className="zbar">
          <div className="zbar-l" />
          <div className="zbar-r">
            <SearchBar value={q} onSearch={setQ} placeholder="Search customer, ref…" defs={filterDefs} fv={fv} onFv={setFv} mode={fMode} onMode={setFMode} />
          </div>
        </div>
        <div className="zscroll">
          <table className="ztable">
            <thead>
              <tr><th className="idcol">SL No</th><th><History size={15} />Receipt No</th><th>Date</th><th>Booking</th><th>Customer</th><th>Type</th><th>Mode</th><th>Reference</th><th>Received By</th><th style={{ textAlign: "right" }}>Amount</th></tr>
            </thead>
            <tbody>
              {pageRows.map((r) => (
                <tr key={r.id}>
                  <td className="idcol">{rows.indexOf(r) + 1}</td>
                  <td><span className="zchip">{r.id}</span></td>
                  <td>{r.date}</td>
                  <td>{r.booking}</td>
                  <td className="prim"><b>{r.customer}</b></td>
                  <td className="zst"><span className={`zpill ${r.type === "Advance" ? "st-blue" : "st-teal"}`}>{r.type}</span></td>
                  <td>{r.mode}</td>
                  <td>{r.ref}</td>
                  <td>{r.by}</td>
                  <td style={{ textAlign: "right", fontWeight: 600 }}>{money(r.amount)}</td>
                </tr>
              ))}
              {!rows.length && <tr><td className="zempty" colSpan={10}>No payments found</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="zfoot">Entries: <b>{rows.length}</b> &nbsp;·&nbsp; Total: <b>{money(total)}</b></div>
        {pager}
      </div>
    </div>
  );
}
