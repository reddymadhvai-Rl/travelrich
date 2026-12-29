import { useMemo } from "react";

/* Shared by the Add / Edit, Manage and View payslip pages. */
export const NONE = [];
export const TYPES = [
  { key: "with", label: "DT (Driver with Statutory) Payslip" },
  { key: "without", label: "DT (Driver without Statutory) Payslip" },
  { key: "staff", label: "DT (Staff) Payslip" },
];

/* driver payslips (with / without statutory) carry the extra incentive, trip and challan lines; staff payslips do not */
export const isDriverType = (t) => t === "with" || t === "without";
/* `only` can be one type or a list of types */
export const showsField = (f, type) => !f.only || [].concat(f.only).includes(type);

/* `only` limits a field to one payslip type (or a list of types) */
export const SECTIONS = [
  {
    title: "Employee Details",
    fields: [
      { k: "name", l: "Employee Name" },
      { k: "empId", l: "Employee ID" },
      { k: "pan", l: "PAN Number", only: "with", upper: true },
      { k: "doj", l: "Date of Joining", type: "date" },
      { k: "designation", l: "Designation" },
      { k: "department", l: "Department" },
    ],
  },
  {
    title: { with: "Bank & Statutory Details", without: "Bank Details", staff: "Bank Details" },
    fields: [
      { k: "bankName", l: "Bank Name" },
      { k: "accountNo", l: "Account Number" },
      { k: "ifsc", l: "IFSC Code", upper: true },
      { k: "esiNo", l: "ESI Number", only: "with" },
      { k: "pfNo", l: "PF Number", only: "with" },
      { k: "uan", l: "UAN Number", only: "with" },
      { k: "pan", l: "PAN Number", only: ["without", "staff"], upper: true },
    ],
  },
  {
    title: "Payroll Period",
    fields: [
      { k: "month", l: "Salary Month", type: "month" },
      { k: "payDate", l: "Payment Date", type: "date" },
    ],
  },
  {
    title: "Attendance Summary",
    fields: [
      { k: "totalDays", l: "Total Days", type: "number" },
      { k: "presentDays", l: "Present Days", type: "number" },
      { k: "absentDays", l: "Absent Days", type: "number" },
      { k: "payableDays", l: "Total Payable Days", type: "number", auto: true },
      { k: "trips", l: "Trips / Bookings", type: "number", only: ["with", "without"] },
    ],
  },
  {
    title: "Earnings (₹)",
    fields: [
      { k: "basic", l: "Basic Salary", type: "number" },
      { k: "fuelAllow", l: "Fuel Allowance", type: "number", only: "staff" },
      { k: "attInc", l: "Attendance Incentive", type: "number", only: ["with", "without"] },
      { k: "mileInc", l: "Mileage Incentive", type: "number", only: ["with", "without"] },
      { k: "tripAllow", l: "Trip / Booking Allowance", type: "number", only: ["with", "without"] },
    ],
  },
  {
    title: "Deductions (₹)",
    fields: [
      { k: "pf", l: "Employee PF (if applicable)", type: "number", only: "with" },
      { k: "esi", l: "Employee ESI (if applicable)", type: "number", only: "with" },
      { k: "lop", l: "Loss of Pay (Absent)", type: "number", auto: true },
      { k: "challan", l: "Traffic Challan Recovery", type: "number", only: ["with", "without"] },
      { k: "penalty", l: "Penalties", type: "number" },
      { k: "advance", l: "Advance Salary Recovery", type: "number" },
    ],
  },
];

export const BLANK = {
  name: "", empId: "", pan: "", doj: "", designation: "Driver", department: "",
  bankName: "", accountNo: "", ifsc: "", esiNo: "", pfNo: "", uan: "",
  month: "", payDate: "",
  totalDays: "", presentDays: "", absentDays: "", trips: "",
  basic: "", fuelAllow: "", attInc: "", mileInc: "", tripAllow: "",
  pf: "", esi: "", lop: "", challan: "", penalty: "", advance: "",
};

export const num = (v) => (v === "" || v == null ? 0 : Number(v) || 0);
export const money = (v) => Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const showDate = (s) => (s ? s.slice(0, 10).split("-").reverse().join("/") : "");
export const showMonth = (s) => { const [y, m] = (s || "").split("-"); return y && m ? `${MONTHS[+m - 1]} ${y}` : ""; };

/* amount in words (Indian system) */
export function words(n) {
  n = Math.round(n);
  if (n <= 0) return "Zero";
  const a = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const two = (x) => (x < 20 ? a[x] : b[Math.floor(x / 10)] + (x % 10 ? " " + a[x % 10] : ""));
  const three = (x) => (x >= 100 ? a[Math.floor(x / 100)] + " Hundred" + (x % 100 ? " " + two(x % 100) : "") : two(x));
  const parts = [];
  const cr = Math.floor(n / 1e7), lk = Math.floor((n % 1e7) / 1e5), th = Math.floor((n % 1e5) / 1e3), rest = n % 1e3;
  if (cr) parts.push(two(cr) + " Crore");
  if (lk) parts.push(two(lk) + " Lakh");
  if (th) parts.push(two(th) + " Thousand");
  if (rest) parts.push(three(rest));
  return parts.join(" ");
}

export const NOTES = {
  with: [
    "Salary will be credited between the 10th and 12th of every month.",
    "Traffic challans, penalties and advance salary recoveries, if any, will be deducted from salary.",
    "PF and ESI deductions apply only to eligible employees, as per statutory rules.",
    "This is a computer-generated payslip and does not require a signature.",
  ],
  without: [
    "Salary will be credited between the 10th and 12th of every month.",
    "Traffic challans, penalties and advance salary recoveries, if any, will be deducted from salary.",
    "Loss of Pay (LOP) will be deducted for absence as per attendance records.",
    "This is a computer-generated payslip and does not require a signature.",
  ],
  staff: [
    "Salary will be credited between the 10th and 12th of every month.",
    "Penalties and advance salary recoveries, if any, will be deducted from salary.",
    "This is a computer-generated payslip and does not require a signature.",
  ],
};

function Logo() {
  return (
    <div className="brand">
      <svg width="64" height="56" viewBox="0 0 64 56" aria-hidden="true">
        <path d="M10 6h20c14 0 22 8 22 20s-8 20-22 20H10l6-12h12c6 0 10-3 10-8s-4-8-10-8H16z" fill="#e23b2e" />
        <path d="M4 44c14-4 34-10 52-34" fill="none" stroke="#0a4aa6" strokeWidth="4" strokeLinecap="round" />
        <path d="M44 6h14v14z" fill="#0a4aa6" />
      </svg>
      <div><b>DINESH TRAVELS</b><span>YOUR SAFETY, OUR RESPONSIBILITY</span></div>
    </div>
  );
}

const KV = ({ rows }: any) => (
  <div className="kv">
    {rows.map(([l, v]) => (
      <div key={l}><b>{l}</b><b>:</b><span className="v">{v}</span></div>
    ))}
  </div>
);


/* every figure on a payslip – attendance + deductions that are worked out from other fields (a typed value overrides) */
export function calcPayslip(form, type) {
  const stat = type === "with";
  const staff = type === "staff";
  const payableAuto = form.totalDays === "" ? "" : String(Math.max(0, num(form.totalDays) - num(form.absentDays)));
  const lopAuto = num(form.totalDays) > 0 ? Math.round((num(form.basic) / num(form.totalDays)) * num(form.absentDays)) : 0;
  const payable = form.payableDays !== "" ? form.payableDays : payableAuto;
  const lop = form.lop !== "" ? num(form.lop) : lopAuto;
  const earnings = staff
    ? num(form.basic) + num(form.fuelAllow)
    : num(form.basic) + num(form.attInc) + num(form.mileInc) + num(form.tripAllow);
  const deductions = staff
    ? lop + num(form.penalty) + num(form.advance)
    : (stat ? num(form.pf) + num(form.esi) : 0) + lop + num(form.challan) + num(form.penalty) + num(form.advance);
  return { payableAuto, lopAuto, payable, lop, earnings, deductions, net: earnings - deductions };
}

export const typeLabel = (key) => TYPES.find((t) => t.key === key)?.label || key;

/* the A4 payslip (same markup is printed from every page) */
export function PayslipSheet({ form, type }: any) {
  const stat = type === "with";
  const staff = type === "staff";
  const calc = useMemo(() => calcPayslip(form, type), [form, type]);
  const { payable, lop } = calc;
  return (
    <div className="payslip-page ps-sheet">
    <div className="hd">
      <Logo />
      <div className="addr">
        <b>Dinesh Travels</b>
        Plot No. 92, H No 4-9-922/1,<br />Lecturers Colony,<br />Near HDFC Bank, Hayathnagar,<br />Hyderabad - 501505,<br />Telangana, India.
      </div>
    </div>
    <div className="title">PAY SLIP</div>

    <div className="two">
      <div className="panel">
        <h4>EMPLOYEE DETAILS</h4>
        <KV rows={[
          ["Employee Name", form.name],
          ["Employee ID", form.empId],
          ...(stat ? [["PAN Number", form.pan]] : []),
          ["Date of Joining", showDate(form.doj)],
          ["Designation", form.designation],
          ["Department", form.department],
        ]} />
      </div>
      <div className="panel">
        <h4>{stat ? "BANK & STATUTORY DETAILS" : "BANK DETAILS"}</h4>
        <KV rows={[
          ["Bank Name", form.bankName],
          ["Account Number", form.accountNo],
          ["IFSC Code", form.ifsc],
          ...(stat
            ? [["ESI Number", form.esiNo], ["PF Number", form.pfNo], ["UAN Number", form.uan]]
            : [["PAN Number", form.pan]]),
        ]} />
      </div>
    </div>

    <div className="period">
      <h4>PAYROLL PERIOD</h4>
      <div><b>Salary Month :</b>{showMonth(form.month)}</div>
      <div><b>Payment Date :</b>{showDate(form.payDate)}</div>
    </div>

    <div className="att">
      <h4 className="bar" style={{ margin: 0 }}>ATTENDANCE SUMMARY</h4>
      <table>
        <thead><tr><th>Total Days</th><th>Present Days</th><th>Absent Days</th><th>Total Payable Days</th>{!staff && <th>Trips / Bookings</th>}</tr></thead>
        <tbody><tr><td>{form.totalDays}</td><td>{form.presentDays}</td><td>{form.absentDays}</td><td>{payable}</td>{!staff && <td>{form.trips}</td>}</tr></tbody>
      </table>
    </div>

    <div className="two ed">
      <div className="panel">
        <h4 className="bar">EARNINGS</h4>
        <table>
          <thead><tr><th>Description</th><th>Amount (₹)</th></tr></thead>
          <tbody>
            <tr><td>Basic Salary</td><td>{form.basic !== "" && money(form.basic)}</td></tr>
            {staff ? (
              <>
                <tr><td>Fuel Allowance</td><td>{form.fuelAllow !== "" && money(form.fuelAllow)}</td></tr>
                <tr><td>&nbsp;</td><td /></tr>
              </>
            ) : (
              <>
                <tr><td>Attendance Incentive</td><td>{form.attInc !== "" && money(form.attInc)}</td></tr>
                <tr><td>Mileage Incentive</td><td>{form.mileInc !== "" && money(form.mileInc)}</td></tr>
                <tr><td>Trip / Booking Allowance</td><td>{form.tripAllow !== "" && money(form.tripAllow)}</td></tr>
              </>
            )}
            <tr className="tot"><td>Total Earnings (A)</td><td>₹ {money(calc.earnings)}</td></tr>
          </tbody>
        </table>
      </div>
      <div className="panel">
        <h4 className="bar">DEDUCTIONS</h4>
        <table>
          <thead><tr><th>Description</th><th>Amount (₹)</th></tr></thead>
          <tbody>
            {stat && <tr><td>Employee PF (if applicable)</td><td>{form.pf !== "" && money(form.pf)}</td></tr>}
            {stat && <tr><td>Employee ESI (if applicable)</td><td>{form.esi !== "" && money(form.esi)}</td></tr>}
            <tr><td>Loss of Pay (Absent)</td><td>{lop > 0 && money(lop)}</td></tr>
            {!staff && <tr><td>Traffic Challan Recovery</td><td>{form.challan !== "" && money(form.challan)}</td></tr>}
            <tr><td>Penalties</td><td>{form.penalty !== "" && money(form.penalty)}</td></tr>
            <tr><td>Advance Salary Recovery</td><td>{form.advance !== "" && money(form.advance)}</td></tr>
            <tr className="tot"><td>Total Deductions (B)</td><td>₹ {money(calc.deductions)}</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <div className="net"><h4>NET SALARY PAYABLE (A - B)</h4><div>₹ {money(calc.net)}</div></div>
    <div className="words"><b>Amount in Words :</b>{calc.net > 0 ? `Rupees ${words(calc.net)} Only` : ""}</div>

    <div className="rules">
      <h4>PAYROLL RULES &amp; NOTES</h4>
      <ul>{NOTES[type].map((n) => <li key={n}>{n}</li>)}</ul>
    </div>
  </div>
  );
}