import header from "../assets/images/quotation-header.jpg";
import footer from "../assets/images/quotation-footer.jpg";

/* Dinesh Travels quotation letterhead (A4), same layout as the printed format */

const GREETING = "Respected Sir/Madam,";
/* phrases that are bold in the format */
const BOLD = /(₹[\d.,]+ per litre|uniforms and ID cards|seat covers, curtains and audio systems|dedicated supervisor|15 days|GST of 18%|5 years|2 years)/;
const boldTerm = (t: string) => t.split(BOLD).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part));
const dmy = (iso: string) => (iso ? iso.split("-").reverse().join("/") : "");

const RATES = ["acAmount", "acExtraKm", "acExtraHr", "acKmpl", "nonAcAmount", "nonAcExtraKm", "nonAcExtraHr", "nonAcKmpl"];
const money = (v: any, key: string) => (v !== "" && key.endsWith("Amount") ? Number(v).toLocaleString("en-IN") : v);

export default function QuotationSheet({ q }: any) {
  return (
    <div className="qs">
      <section className="qs-page qs-first">
        <img className="qs-header" src={header} alt="Dinesh Travels – Your Safety Our Responsibility" />
        <div className="qs-date">Date: {dmy(q.date)}<br />{q.place}</div>

        <div className="qs-pad qs-to">
          To<br />The Manager<br />
          {q.customer},<br />
          {q.address},<br />
          {[q.state, q.pincode, "India"].filter(Boolean).join(", ")}
        </div>
        <p className="qs-pad"><b>{q.salutation || GREETING}</b></p>
        <p className="qs-pad"><b>Sub: {q.subject}</b></p>

        <table className="qs-table">
          <colgroup>{[5.5, 9, 9, 8, 6.5, 9.5, 7.5, 5.5, 5.5, 6, 7.5, 6, 5.5, 6].map((w, i) => <col key={i} style={{ width: `${w}%` }} />)}</colgroup>
          <thead>
            <tr>
              {["S.No", "Vehicle Type", "No. of working days", "Monthly Km", "Shift", "Location"].map((h) => <th key={h} rowSpan={2}>{h}</th>)}
              <th colSpan={4}>AC Operations</th><th colSpan={4}>Non-AC Operations</th>
            </tr>
            <tr>{["Amount", "Extra Km", "Extra Hr", "KMPL", "Amount", "Extra Km", "Extra Hr", "KMPL"].map((h, i) => <th key={i}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {q.rows.map((r: any, i: number) => (
              <tr key={r.id}>
                <td>{i + 1}</td><td>{r.seatingName}</td><td>{r.workingDays}</td><td>{r.monthlyKm}</td><td>{r.shift}</td><td>{r.location}</td>
                {RATES.map((k) => <td key={k}>{money(r[k], k)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>

        <div className="qs-pad">
          <h4>Other Terms &amp; Conditions:</h4>
          <ol>{q.terms.map((t: string, i: number) => <li key={i}>{boldTerm(t)}</li>)}</ol>
        </div>
      </section>

      <section className="qs-page qs-last">
        <div className="qs-pad qs-thanks">Thanking you,<br />Yours faithfully</div>
        <div className="qs-sign">Dinesh Travels<br />Proprietor</div>
        <img className="qs-footer" src={footer} alt="Dinesh Travels contact details and branches" />
      </section>
    </div>
  );
}

export const QUOTATION_CSS = `
  .qs{width:210mm;font-family:Calibri,Carlito,Arial,sans-serif;font-size:11pt;line-height:1.4;color:#000}
  .qs *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .qs-page{position:relative;background:#fff;min-height:296mm}
  .qs-header,.qs-footer{display:block;width:100%}
  .qs-date{position:absolute;top:33mm;left:165mm}
  .qs-pad{padding:0 25mm}
  .qs p{margin:0 0 5mm}
  .qs-to{margin:15mm 0 5mm}
  .qs-table{width:206mm;margin:4mm 2mm 6mm;border-collapse:collapse;table-layout:fixed;font-size:9pt;line-height:1.25}
  .qs-table th,.qs-table td{border:1px solid #000;padding:1mm .5mm;text-align:center;vertical-align:middle;overflow-wrap:anywhere}
  .qs-table th{background:#ffff00;font-weight:700}
  .qs-table td{height:6mm}
  .qs-table tr{break-inside:avoid}
  .qs h4{margin:0 0 4mm;font-size:12pt;text-decoration:underline}
  .qs ol{list-style:decimal;margin:0;padding-left:6mm;font-size:10.5pt}
  .qs li{margin-bottom:.5mm;break-inside:avoid}
  .qs-last{display:flex;flex-direction:column;padding-top:30mm}
  .qs-sign{align-self:flex-end;margin:6mm 30mm 0 0;text-align:center}
  .qs-footer{margin-top:auto}

  .qv-preview{overflow-x:auto}
  .qv-preview .qs-page{margin:0 auto 16px;box-shadow:0 4px 20px rgba(0,0,0,.12)}
  .qv-preview .qs{margin:0 auto}
  .qv-print{display:none}
  @media print{
    @page{size:A4;margin:0}
    html,body{margin:0!important;padding:0!important;background:#fff!important;height:auto!important;min-height:0!important}
    body>*:not(.qv-print){display:none!important}
    .qv-print{display:block}
    .qs-first{min-height:0;-webkit-box-decoration-break:clone;box-decoration-break:clone;padding-bottom:10mm}
    .qs-last{break-before:page;height:296mm;min-height:0;break-inside:avoid}
  }
`;
