import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Printer, Phone, Mail, MapPin, Globe } from "lucide-react";
import { useStore } from "../../redux/stores/masterStore";
import { invoiceStore } from "../../redux/stores/salesStore";
import { num } from "../../redux/stores/fleetStore";
import logo from "../../assets/images/travel-rich-logo.png";
import { fmtDate } from "../../utils/helpers";

const money = (v) => "₹" + Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const d = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v || "") ? fmtDate(new Date(`${v}T00:00:00`)) : v || "—");

/* amount in words (Indian numbering) */
const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const two = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? " " + ONES[n % 10] : ""));
const three = (n) => (n >= 100 ? ONES[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " + two(n % 100) : "") : two(n));
function inWords(n) {
  n = Math.round(num(n));
  if (!n) return "Zero Rupees Only";
  const parts: [number, string][] = [[10000000, "Crore"], [100000, "Lakh"], [1000, "Thousand"]];
  let out = "";
  for (const [v, name] of parts) if (n >= v) { out += three(Math.floor(n / v)) + " " + name + " "; n %= v; }
  return (out + (n ? three(n) : "")).trim() + " Rupees Only";
}

const STATUS = { Paid: "#0f9d7a", Overdue: "#d93636", Partial: "#e08a00", Unpaid: "#e08a00", Cancelled: "#6b7686" };

/* Printable invoice – opened from Invoices → View. Use Print / Save PDF (browser print → Save as PDF). */
export default function InvoiceView() {
  const { id } = useParams();
  const nav = useNavigate();
  const rows = useStore(invoiceStore);
  const r = rows.find((x) => String(x.id) === id);
  if (!r) return <div className="zpage"><p>Invoice not found.</p><button className="zbtn" onClick={() => nav("/invoices")}>Back to Invoices</button></div>;

  const base = num(r.amount) - num(r.discount);
  const gst = Math.round((base * num(r.gstPct)) / 100);
  const half = gst / 2;
  const intra = !r.gstin || r.gstin.startsWith("36");
  const color = STATUS[r.status] || "#e08a00";

  return (
    <div className="zpage inv-page">
      <style>{`
        .inv-page{--navy:#12285a;--orange:#f47b20;--ink:#1b2430;--mut:#6b7686;--line:#e6ebf2}
        .inv-bar{display:flex;gap:10px;justify-content:space-between;max-width:860px;margin:0 auto 16px}
        .inv-btn{display:inline-flex;align-items:center;gap:7px;padding:9px 16px;border-radius:9px;border:1px solid var(--line);background:#fff;color:var(--ink);font:600 13.5px inherit;cursor:pointer}
        .inv-btn.primary{background:var(--navy);border-color:var(--navy);color:#fff}
        .inv-btn:hover{filter:brightness(.96)}
        .inv-sheet{background:#fff;color:var(--ink);max-width:860px;margin:0 auto;border-radius:14px;overflow:hidden;box-shadow:0 8px 30px rgba(18,40,90,.12);font-size:14px;line-height:1.5}
        .inv-head{display:flex;justify-content:space-between;align-items:center;gap:20px;padding:28px 40px;background:var(--navy);color:#fff;position:relative}
        .inv-head::after{content:"";position:absolute;left:0;right:0;bottom:0;height:5px;background:var(--orange)}
        .inv-logo{background:#fff;border-radius:10px;padding:8px 14px}.inv-logo img{height:44px;display:block}
        .inv-title{text-align:right}.inv-title h2{margin:0;font-size:34px;letter-spacing:5px;font-weight:800}
        .inv-title span{opacity:.85;font-size:13px}
        .inv-body{padding:30px 40px 34px}
        .inv-info{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:20px;margin-bottom:26px}
        .inv-info h4{margin:0 0 8px;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:var(--orange);font-weight:700}
        .inv-info b{font-size:15px}.inv-info p{margin:2px 0;color:var(--mut)}
        .inv-info .kv{display:flex;justify-content:space-between;gap:10px;padding:3px 0;border-bottom:1px dashed var(--line)}
        .inv-info .kv span{color:var(--mut)}
        .inv-stamp{display:inline-block;padding:2px 12px;border:2px solid;border-radius:6px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;font-size:12px}
        .inv-table{width:100%;border-collapse:collapse}
        .inv-table th{background:#f2f5fb;color:var(--navy);text-align:left;padding:11px 12px;font-size:11.5px;text-transform:uppercase;letter-spacing:.7px;border-top:2px solid var(--navy)}
        .inv-table td{padding:14px 12px;border-bottom:1px solid var(--line);vertical-align:top}
        .inv-table .r{text-align:right;white-space:nowrap}
        .inv-table small{color:var(--mut)}
        .inv-two{display:grid;grid-template-columns:1fr 330px;gap:30px;margin-top:22px;align-items:start}
        .inv-words{background:#f8fafd;border:1px solid var(--line);border-left:4px solid var(--orange);border-radius:8px;padding:12px 14px}
        .inv-words small{display:block;color:var(--mut);text-transform:uppercase;letter-spacing:.8px;font-size:10.5px}
        .inv-words b{color:var(--navy)}
        .inv-note{margin-top:14px;color:var(--mut);font-size:12.5px}.inv-note b{color:var(--ink)}
        .inv-sum div{display:flex;justify-content:space-between;padding:6px 0}
        .inv-sum .t{border-top:1px solid var(--line);margin-top:4px;padding-top:10px;font-weight:700}
        .inv-due{display:flex;justify-content:space-between;align-items:center;margin-top:8px;padding:14px 16px;border-radius:10px;background:var(--navy);color:#fff;font-weight:700;font-size:17px}
        .inv-due.ok{background:#0f9d7a}
        .inv-foot{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin-top:34px;padding-top:18px;border-top:1px solid var(--line);font-size:12px;color:var(--mut)}
        .inv-foot b{color:var(--ink)}
        .inv-sign{text-align:center;color:var(--ink)}.inv-sign i{display:block;width:180px;border-top:1px solid var(--ink);margin-bottom:5px}
        .inv-contact{display:flex;gap:18px;flex-wrap:wrap;justify-content:center;padding:12px 40px;background:#f2f5fb;color:var(--navy);font-size:12px;font-weight:600}
        .inv-contact span{display:inline-flex;align-items:center;gap:6px}
        @media (max-width:720px){.inv-info,.inv-two{grid-template-columns:1fr}.inv-head,.inv-body{padding-left:20px;padding-right:20px}.inv-table{display:block;overflow-x:auto}}
        @media print{
          @page{size:A4;margin:10mm}
          body *{visibility:hidden}
          .inv-sheet,.inv-sheet *{visibility:visible;-webkit-print-color-adjust:exact;print-color-adjust:exact}
          .inv-sheet{position:absolute;left:0;top:0;width:100%;max-width:none;box-shadow:none;border-radius:0}
        }
      `}</style>

      <div className="inv-bar">
        <button className="inv-btn" onClick={() => nav("/invoices")}><ArrowLeft size={15} /> Back to Invoices</button>
        <button className="inv-btn primary" onClick={() => window.print()}><Printer size={15} /> Print / Save PDF</button>
      </div>

      <div className="inv-sheet">
        <div className="inv-head">
          <div className="inv-logo"><img src={logo} alt="Travel Rich" /></div>
          <div className="inv-title"><h2>INVOICE</h2><span>Tax Invoice · Original for Recipient</span></div>
        </div>

        <div className="inv-body">
          <div className="inv-info">
            <div>
              <h4>Billed To</h4>
              <b>{r.customer}</b>
              <p>{r.gstin ? `GSTIN: ${r.gstin}` : "GSTIN: Unregistered"}</p>
              <p>Booking ref: {r.bookingRef || "—"}</p>
            </div>
            <div>
              <h4>Invoice Details</h4>
              <div className="kv"><span>Invoice No</span><b>{r.invoiceNo}</b></div>
              <div className="kv"><span>Date</span><b>{d(r.date)}</b></div>
              <div className="kv"><span>Due Date</span><b>{d(r.dueDate)}</b></div>
            </div>
            <div>
              <h4>Payment</h4>
              <div className="kv"><span>Status</span><span className="inv-stamp" style={{ color, borderColor: color }}>{r.status}</span></div>
              <div className="kv"><span>Mode</span><b>{r.payMode || "—"}</b></div>
              <div className="kv"><span>GST</span><b>{num(r.gstPct)}%</b></div>
            </div>
          </div>

          <table className="inv-table">
            <thead><tr><th>#</th><th>Description</th><th className="r">Qty</th><th className="r">Rate</th><th className="r">Amount</th></tr></thead>
            <tbody>
              <tr>
                <td>1</td>
                <td><b>Transportation services</b>{r.notes ? <><br /><small>{r.notes}</small></> : null}<br /><small>SAC 9964 · Ref {r.bookingRef || "N/A"}</small></td>
                <td className="r">1</td><td className="r">{money(r.amount)}</td><td className="r">{money(r.amount)}</td>
              </tr>
            </tbody>
          </table>

          <div className="inv-two">
            <div>
              <div className="inv-words"><small>Amount in words</small><b>{inWords(r.total)}</b></div>
              <p className="inv-note"><b>Bank details</b><br />HDFC Bank · A/c 5010 0000 1234 · IFSC HDFC0000123 · Madhapur Branch<br />UPI: travelrich@hdfcbank</p>
              {r.taxStatement ? <p className="inv-note"><b>{r.taxStatement}</b></p> : null}
              <p className="inv-note"><b>Terms</b> · Payment is due by {d(r.dueDate)}. Late payments may attract a 2% monthly charge.</p>
            </div>
            <div className="inv-sum">
              <div><span>Subtotal</span><span>{money(r.amount)}</span></div>
              {num(r.discount) > 0 && <div><span>Discount</span><span>− {money(r.discount)}</span></div>}
              {intra ? (<>
                <div><span>CGST ({num(r.gstPct) / 2}%)</span><span>{money(half)}</span></div>
                <div><span>SGST ({num(r.gstPct) / 2}%)</span><span>{money(half)}</span></div>
              </>) : <div><span>IGST ({num(r.gstPct)}%)</span><span>{money(gst)}</span></div>}
              <div className="t"><span>Total</span><span>{money(r.total)}</span></div>
              <div><span>Amount Paid</span><span>{money(r.paid)}</span></div>
              <div className={`inv-due ${num(r.balance) <= 0 ? "ok" : ""}`}><span>{num(r.balance) <= 0 ? "Fully Paid" : "Balance Due"}</span><span>{money(Math.max(0, r.balance))}</span></div>
            </div>
          </div>

          <div className="inv-foot">
            <div><b>Thank you for choosing Travel Rich!</b><br />This is a computer-generated sample invoice.</div>
            <div className="inv-sign"><i />Authorised Signatory</div>
          </div>
        </div>

        <div className="inv-contact">
          <span><MapPin size={13} /> Plot 12, Madhapur, Hyderabad 500081</span>
          <span><Phone size={13} /> +91 98480 00000</span>
          <span><Mail size={13} /> accounts@travelrich.in</span>
          <span><Globe size={13} /> GSTIN 36AAAAT0000A1Z5</span>
        </div>
      </div>
    </div>
  );
}
