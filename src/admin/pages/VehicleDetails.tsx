import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, Pencil, Car, Handshake, Cog, FileCheck2, UserRound, CarFront, Wallet, ClipboardList,
  LayoutList, CalendarCheck, Receipt, CreditCard, TriangleAlert,
} from "lucide-react";
import { useVehicles, docState, maintenanceState, showDate, daysLeft } from "../../redux/stores/vehicleStore";
import VehicleMap from "../../components/VehicleMap";
import { addDays, isoDay, fmtDate, statusText } from "../../utils/helpers";
import rcptFuel6 from "../../assets/images/receipts/fuel-6.png";
import rcptToll7 from "../../assets/images/receipts/toll-7.pdf";
import rcptPark8 from "../../assets/images/receipts/parking-8.png";
import rcptMaint9 from "../../assets/images/receipts/maintenance-9.pdf";
import rcptFuel10 from "../../assets/images/receipts/fuel-10.png";
import rcptFuel1 from "../../assets/images/receipts/fuel-1.png";
import rcptToll2 from "../../assets/images/receipts/toll-2.pdf";
import rcptMaint3 from "../../assets/images/receipts/maintenance-3.png";
import rcptFuel4 from "../../assets/images/receipts/fuel-4.pdf";
import rcptAllow5 from "../../assets/images/receipts/allowance-5.png";

/* ---- sample data ---- */
const drivers = [
  { id: 1, aadhaar: "4821 7305 1196", name: "Ramesh Kumar", phone: "98480 11122", license: "TS0920190012345", expiry: fmtDate(addDays(210)), status: "On Duty", notes: "8 years experience, outstation trips" },
  { id: 2, aadhaar: "5932 1048 7731", name: "Suresh Reddy", phone: "99890 22334", license: "TS0820180054321", expiry: fmtDate(addDays(45)), status: "On Duty", notes: "Licence renewal due soon" },
  { id: 3, aadhaar: "3076 8812 4459", name: "Mahesh Goud", phone: "90000 33445", license: "AP2820170098765", expiry: fmtDate(addDays(400)), status: "On Duty", notes: "Heavy vehicle (bus) licence" },
  { id: 4, aadhaar: "6410 2297 8803", name: "Anil Yadav", phone: "98660 44556", license: "TS1020200011223", expiry: fmtDate(addDays(12)), status: "Off Duty", notes: "Licence expires in 12 days" },
  { id: 5, aadhaar: "7154 9031 2264", name: "Venkat Rao", phone: "97010 55667", license: "TS0720160077889", expiry: fmtDate(addDays(300)), status: "On Duty", notes: "Family & tourist trips" },
  { id: 6, aadhaar: "2289 5546 1073", name: "Kiran Kumar", phone: "96030 66778", license: "TS0920210033445", expiry: fmtDate(addDays(520)), status: "Off Duty", notes: "Mini bus specialist" },
  { id: 7, aadhaar: "8803 1472 6615", name: "Prasad N", phone: "94400 77889", license: "AP0920190066778", expiry: fmtDate(addDays(260)), status: "On Duty", notes: "Highway driver" },
  { id: 8, aadhaar: "9167 3350 4928", name: "Naresh B", phone: "93900 88990", license: "TS1220180044556", expiry: fmtDate(addDays(330)), status: "On Duty", notes: "Corporate & airport pickups" },
];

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

const expenses = [
  { id: 1, date: fmtDate(addDays(-0)), vehicle: "TS 09 UA 1234", expenseCategory: "Vehicle expenses", expenseSubCategory: "Fuel", category: "Fuel", amount: 4200, note: "Diesel – 45 L", remarks: "", paidBy: isoDay(-1), spentBy: isoDay(-0), receipt: [{ name: "fuel-1.png", url: rcptFuel1 }] },
  { id: 2, date: fmtDate(addDays(-1)), vehicle: "AP 28 TC 7788", expenseCategory: "Vehicle expenses", expenseSubCategory: "Toll", category: "Toll", amount: 1350, note: "Hyd–Vijayawada", remarks: "", paidBy: isoDay(-2), spentBy: isoDay(-1), receipt: [{ name: "toll-2.pdf", url: rcptToll2 }] },
  { id: 3, date: fmtDate(addDays(-2)), vehicle: "TS 08 UB 4521", expenseCategory: "Vehicle expenses", expenseSubCategory: "Maintenance", category: "Maintenance", amount: 6800, note: "Brake pads", remarks: "", paidBy: isoDay(-3), spentBy: isoDay(-2), receipt: [{ name: "maintenance-3.png", url: rcptMaint3 }] },
  { id: 4, date: fmtDate(addDays(-3)), vehicle: "TS 10 UC 3344", expenseCategory: "Vehicle expenses", expenseSubCategory: "Fuel", category: "Fuel", amount: 2900, note: "Petrol – 28 L", remarks: "", paidBy: isoDay(-4), spentBy: isoDay(-3), receipt: [{ name: "fuel-4.pdf", url: rcptFuel4 }] },
  { id: 5, date: fmtDate(addDays(-4)), vehicle: "TS 06 UH 1100", expenseCategory: "Staff expenses", expenseSubCategory: "Allowance", category: "Driver Allowance", amount: 1500, note: "Night halt", remarks: "", paidBy: isoDay(-5), spentBy: isoDay(-4), receipt: [{ name: "allowance-5.png", url: rcptAllow5 }] },
  { id: 6, date: fmtDate(addDays(-5)), vehicle: "AP 09 TF 2210", expenseCategory: "Vehicle expenses", expenseSubCategory: "Fuel", category: "Fuel", amount: 5600, note: "Diesel – 60 L", remarks: "", paidBy: isoDay(-6), spentBy: isoDay(-5), receipt: [{ name: "fuel-6.png", url: rcptFuel6 }] },
  { id: 7, date: fmtDate(addDays(-6)), vehicle: "TS 09 UA 1234", expenseCategory: "Vehicle expenses", expenseSubCategory: "Toll", category: "Toll", amount: 450, note: "ORR toll", remarks: "", paidBy: isoDay(-7), spentBy: isoDay(-6), receipt: [{ name: "toll-7.pdf", url: rcptToll7 }] },
  { id: 8, date: fmtDate(addDays(-7)), vehicle: "AP 28 TC 7788", expenseCategory: "Vehicle expenses", expenseSubCategory: "Parking", category: "Parking", amount: 600, note: "Airport parking", remarks: "", paidBy: isoDay(-8), spentBy: isoDay(-7), receipt: [{ name: "parking-8.png", url: rcptPark8 }] },
  { id: 9, date: fmtDate(addDays(-8)), vehicle: "TS 10 UC 3344", expenseCategory: "Vehicle expenses", expenseSubCategory: "Maintenance", category: "Maintenance", amount: 3200, note: "Oil change", remarks: "", paidBy: isoDay(-9), spentBy: isoDay(-8), receipt: [{ name: "maintenance-9.pdf", url: rcptMaint9 }] },
  { id: 10, date: fmtDate(addDays(-9)), vehicle: "TS 08 UB 4521", expenseCategory: "Vehicle expenses", expenseSubCategory: "Fuel", category: "Fuel", amount: 3550, note: "Diesel – 38 L", remarks: "", paidBy: isoDay(-10), spentBy: isoDay(-9), receipt: [{ name: "fuel-10.png", url: rcptFuel10 }] },
];

const payments = [
  { id: "PAY-501", booking: "BK-1021", customer: "Sri Lakshmi Travels", amount: 18500, mode: "UPI", status: "Paid" },
  { id: "PAY-502", booking: "BK-1022", customer: "Rao Family", amount: 5000, mode: "Cash", status: "Partial" },
  { id: "PAY-503", booking: "BK-1023", customer: "TechNova Pvt Ltd", amount: 4200, mode: "Bank Transfer", status: "Pending" },
  { id: "PAY-504", booking: "BK-1024", customer: "Green Valley School", amount: 32000, mode: "Cheque", status: "Paid" },
  { id: "PAY-505", booking: "BK-1025", customer: "Mr. Prakash", amount: 7000, mode: "UPI", status: "Partial" },
  { id: "PAY-506", booking: "BK-1026", customer: "Anitha Weddings", amount: 21000, mode: "Card", status: "Paid" },
];

const tracking = [
  { id: 1, vehicle: "TS 09 UA 1234", driver: "Ramesh Kumar", lat: 15.8281, lng: 78.0373, location: "Kurnool Bypass", speed: "62 km/h", updated: "2 min ago" },
  { id: 2, vehicle: "TS 08 UB 4521", driver: "Suresh Reddy", lat: 17.4401, lng: 78.3489, location: "Gachibowli, Hyderabad", speed: "28 km/h", updated: "1 min ago" },
  { id: 3, vehicle: "AP 09 TF 2210", driver: "Prasad N", lat: 17.1405, lng: 79.6236, location: "Suryapet Toll Plaza", speed: "0 km/h", updated: "4 min ago" },
  { id: 4, vehicle: "AP 28 TC 7788", driver: "Mahesh Goud", lat: 16.5062, lng: 80.648, location: "Vijayawada", speed: "45 km/h", updated: "3 min ago" },
  { id: 5, vehicle: "TS 10 UC 3344", driver: "Anil Yadav", lat: 17.4399, lng: 78.4983, location: "Secunderabad", speed: "0 km/h", updated: "25 min ago" },
  { id: 6, vehicle: "TS 07 UD 9012", driver: "Venkat Rao", lat: 17.3283, lng: 78.605, location: "Hayathnagar, Hyderabad", speed: "18 km/h", updated: "2 min ago" },
  { id: 7, vehicle: "TS 09 UE 5566", driver: "Kiran Kumar", lat: 17.4058, lng: 78.5591, location: "Uppal, Hyderabad", speed: "0 km/h", updated: "40 min ago" },
  { id: 8, vehicle: "TS 12 UG 6070", driver: "Naresh B", lat: 17.2403, lng: 78.4294, location: "Rajiv Gandhi Airport, Shamshabad", speed: "22 km/h", updated: "1 min ago" },
  { id: 9, vehicle: "TS 06 UH 1100", driver: "Naresh B", lat: 17.2733, lng: 78.4017, location: "Shamshabad ORR", speed: "0 km/h", updated: "12 min ago" },
];



const COST_FIELDS = ["serviceCost", "maintenanceCost", "fuelExpense", "tollExpense", "driverAllowance", "otherExpenses"];
const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

const vehicleTone = (s) =>
  ({ Available: "st-teal", Booked: "st-orange", "Under Maintenance": "st-blue", Inactive: "st-gray", Blocked: "st-red", Retired: "st-gray" }[s] || "st-blue");
const bookingTone = (s) => ({ Ongoing: "st-orange", Confirmed: "st-blue", Completed: "st-teal", Cancelled: "st-red", "Driver Not Came": "st-red" }[s] || "st-gray");
const payTone = (s) => ({ Paid: "st-teal", Partial: "st-orange", Pending: "st-red" }[s] || "st-gray");
const dutyTone = (s) => ({ "On Duty": "st-teal", "Off Duty": "st-gray" }[s] || "st-gray");

/* value renderers for the overview grid */
const fmt = {
  date: (v) => showDate(v),
  money: (v) => (v === "" || v === undefined || v === null || Number(v) === 0 ? "" : inr(v)),
  num: (v) => (v === "" || v === undefined || v === null || Number(v) === 0 ? "" : Number(v).toLocaleString("en-IN")),
  file: (v) => v || "",
};

function Info({ label, value, kind, wide, hint }: any) {
  const shown = kind && fmt[kind] ? fmt[kind](value) : value;
  const empty = shown === "" || shown === undefined || shown === null;
  return (
    <div className="vd-item" style={wide ? { gridColumn: "1 / -1" } : undefined}>
      <span className="vd-label">{label}</span>
      <span className={`vd-value ${empty ? "vd-empty" : ""}`}>{empty ? "—" : shown}</span>
      {hint && <span className="vd-hint">{hint}</span>}
    </div>
  );
}

function Block({ icon: Icon, title, children }: any) {
  return (
    <section className="vf-sec">
      <h3><Icon size={17} /> {title}</h3>
      <div className="vf-grid">{children}</div>
    </section>
  );
}

function Table({ cols, rows, empty, foot }: any) {
  return (
    <>
      <div className="zscroll">
        <table className="ztable">
          <thead>
            <tr>{cols.map((c) => <th key={c.label} style={c.right ? { textAlign: "right" } : undefined}>{c.label}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.key ?? i}>
                {cols.map((c) => {
                  const val = c.render ? c.render(r) : r[c.key];
                  return (
                    <td key={c.label} className={c.badge ? "zst" : c.primary ? "prim" : undefined}
                      style={c.right ? { textAlign: "right" } : undefined}>
                      {val === "" || val === undefined || val === null ? <span className="zmuted">N/A</span> : c.badge ? <span className={`zpill ${c.badge(r)}`}>{statusText(val)}</span> : val}
                    </td>
                  );
                })}
              </tr>
            ))}
            {!rows.length && <tr><td className="zempty" colSpan={cols.length}>{empty}</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="zfoot">{foot}</div>
    </>
  );
}

export default function VehicleDetails() {
  const { id } = useParams();
  const nav = useNavigate();
  const vehicles = useVehicles();
  const v = vehicles.find((x) => x.id === id);
  const [tab, setTab] = useState<any>(0);

  /* everything related to this vehicle, matched on registration number */
  const rel = useMemo(() => {
    if (!v) return null;
    const norm = (s) => String(s || "").replace(/\s/g, "").toLowerCase();
    const reg = norm(v.regNo);
    const vBookings = bookings.filter((b) => norm(b.vehicle) === reg);
    const ids = new Set(vBookings.map((b) => b.id));
    const vPayments = payments.filter((p) => ids.has(p.booking));
    const vExpenses = expenses.filter((e) => norm(e.vehicle) === reg);
    const vTracking = tracking.filter((t) => norm(t.vehicle) === reg);

    const byName = (n) => drivers.find((d) => d.name === n);
    const vDrivers = [];
    if (v.driver) {
      const d = byName(v.driver);
      vDrivers.push({
        key: "assigned", role: "Assigned", name: v.driver,
        phone: d?.phone || v.driverContact, license: d?.license || v.licenseNo,
        expiry: d?.expiry || (v.licenseExpiry ? showDate(v.licenseExpiry) : ""),
        status: d?.status || v.driverStatus, assigned: v.driverAssignedDate ? showDate(v.driverAssignedDate) : "",
      });
    }
    if (v.backupDriver && v.backupDriver !== v.driver) {
      const d = byName(v.backupDriver);
      vDrivers.push({
        key: "backup", role: "Backup", name: v.backupDriver,
        phone: d?.phone, license: d?.license, expiry: d?.expiry, status: d?.status, assigned: "",
      });
    }
    return { vBookings, vPayments, vExpenses, vTracking, vDrivers };
  }, [v]);

  if (!v) {
    return (
      <div className="zpage">
        <div className="zcard vf-empty">Vehicle not found. <button className="zbtn" onClick={() => nav("/vehicles")}>Back to Vehicles</button></div>
      </div>
    );
  }

  const d = docState({ ...v });
  const expired = d.expired;
  const soon = d.soon;
  const m = maintenanceState(v);
  const totalOp = v.totalOperatingCost ?? COST_FIELDS.reduce((s, k) => s + (Number(v[k]) || 0), 0);
  const expenseTotal = rel.vExpenses.reduce((s, e) => s + e.amount, 0);
  const bookingTotal = rel.vBookings.reduce((s, b) => s + b.amount, 0);
  const paidTotal = rel.vPayments.reduce((s, p) => s + p.amount, 0);
  const exp = (dt) => {
    const n = daysLeft(dt);
    return n === null ? undefined : n < 0 ? `Expired ${-n} day(s) ago` : n <= 30 ? `Expires in ${n} day(s)` : undefined;
  };

  /* map position: tracking row lat/lng → vehicle lat/lng → default */
  const live = rel.vTracking[0];
  const mapLat = Number(live?.lat ?? v.lat) || undefined;
  const mapLng = Number(live?.lng ?? v.lng) || undefined;

  const tabs = [
    { label: "Overview", icon: LayoutList },
    { label: "Drivers", icon: UserRound, n: rel.vDrivers.length },
    { label: "Bookings", icon: CalendarCheck, n: rel.vBookings.length },
    { label: "Expenses", icon: Receipt, n: rel.vExpenses.length },
    { label: "Payments", icon: CreditCard, n: rel.vPayments.length },
    { label: "Tracking", icon: CarFront, n: rel.vTracking.length },
  ];

  return (
    <div className="zpage vf">
      <div className="vf-top">
        <button type="button" className="zbtn ghost" onClick={() => nav("/vehicles")}><ArrowLeft size={15} /> Back</button>
        <div style={{ flex: 1 }}>
          <h2>{v.regNo} <span className={`zst ${vehicleTone(v.status)} vd-pill`}>{statusText(v.status)}</span></h2>
          <p>{v.id} · {v.make} {v.model}{v.year ? ` (${v.year})` : ""} · {v.type}</p>
        </div>
        <button type="button" className="zbtn" onClick={() => nav(`/vehicles/${v.id}/edit`)}><Pencil size={15} /> Edit Vehicle</button>
      </div>

      {(expired.length > 0 || soon.length > 0) && (
        <div className="vf-alert" style={{ marginBottom: 10 }}>
          <TriangleAlert size={16} />
          <span>
            {expired.length > 0 && <>Expired: <b>{expired.join(", ")}</b>. </>}
            {soon.length > 0 && <>Expiring within 30 days: <b>{soon.join(", ")}</b>.</>}
          </span>
        </div>
      )}

      <div className="zcard" style={{ marginBottom: 8 }}>
        <div className="ztabs">
          {tabs.map((t, i) => (
            <button key={t.label} className={tab === i ? "on" : ""} onClick={() => setTab(i)}>
              <t.icon size={16} />{t.label}
              {t.n !== undefined && <span style={{ marginLeft: 6, opacity: 0.7 }}>({t.n})</span>}
            </button>
          ))}
        </div>
      </div>

      {/* ───────── Overview ───────── */}
      {tab === 0 && (
        <>
          <Block icon={Car} title="Basic Vehicle Information">
            <Info label="Vehicle ID" value={v.id} />
            <Info label="Registration Number" value={v.regNo} />
            <Info label="Vehicle Name" value={v.vehicleName} />
            <Info label="Vehicle Category" value={v.type} />
            <Info label="Brand / Manufacturer" value={v.make} />
            <Info label="Model" value={v.model} />
            <Info label="Manufacturing Year" value={v.year} />
            <Info label="Color" value={v.color} />
            <Info label="Chassis Number" value={v.chassisNo} />
            <Info label="Engine Number" value={v.engineNo} />
            <Info label="Seating Capacity" value={v.seats} />
            <Info label="Category" value={v.category} />
            <Info label="Date of Registration" value={v.regDate} kind="date" />
            <div className="vd-item">
              <span className="vd-label">Vehicle Image</span>
              {v.image && String(v.image).startsWith("data:")
                ? <img className="vd-img" src={v.image} alt={`${v.regNo}`} />
                : <span className="vd-value vd-empty">—</span>}
            </div>
          </Block>

          <Block icon={Handshake} title="Ownership & Vendor Details">
            <Info label="Ownership" value={v.ownership} />
            <Info label="Owner Name" value={v.ownerName} />
            <Info label="Owner Contact" value={v.ownerContact} />
            <Info label="Owner Address" value={v.ownerAddress} wide />
            {v.ownership !== "Owned" && <>
              <Info label="Vendor Name" value={v.vendorName} />
              <Info label="Vendor ID" value={v.vendorId} />
              <Info label="Vendor Contact" value={v.vendorContact} />
            </>}
            {v.ownership === "Leased" && <>
              <Info label="Lease Agreement No" value={v.leaseNo} />
              <Info label="Lease Start" value={v.leaseStart} kind="date" />
              <Info label="Lease End" value={v.leaseEnd} kind="date" />
              <Info label="Agreement Document" value={v.agreementDoc} kind="file" />
            </>}
          </Block>

          <Block icon={Cog} title="Vehicle Technical Details">
            <Info label="Fuel Type" value={v.fuel} />
            <Info label="Transmission" value={v.transmission} />
            <Info label="Engine Capacity (CC)" value={v.engineCc} kind="num" />
            <Info label="Mileage (KM/L)" value={v.mileage} kind="num" />
            <Info label="Fuel Tank Capacity (L)" value={v.tankCapacity} kind="num" />
            <Info label="GPS Tracking ID" value={v.gpsId} />
            <Info label="GPS Device Number" value={v.gpsDeviceNo} />
            <Info label="GPS Status" value={v.gpsStatus} />
            <Info label="Odometer (KM)" value={v.km} kind="num" />
            <Info label="Vehicle Type (AC / Non-AC)" value={v.ac} />
            <Info label="Luggage Capacity" value={v.luggage} />
            <Info label="Permit Type" value={v.permitType} />
          </Block>

          <Block icon={FileCheck2} title="Document & Compliance Details">
            <Info label="RC Number" value={v.rcNo} />
            <Info label="RC Issue Date" value={v.rcIssueDate} kind="date" />
            <Info label="RC Expiry" value={v.rcExpiry} kind="date" hint={exp(v.rcExpiry)} />
            <Info label="Insurer" value={v.insuranceCompany} />
            <Info label="Insurance Policy No" value={v.insuranceNo} />
            <Info label="Insurance Start" value={v.insuranceStart} kind="date" />
            <Info label="Insurance Expiry" value={v.insuranceExpiry} kind="date" hint={exp(v.insuranceExpiry)} />
            <Info label="Fitness Certificate No" value={v.fitnessNo} />
            <Info label="Fitness Expiry" value={v.fitnessExpiry} kind="date" hint={exp(v.fitnessExpiry)} />
            <Info label="Permit Number" value={v.permitNo} />
            <Info label="Permit Expiry" value={v.permitExpiry} kind="date" hint={exp(v.permitExpiry)} />
            <Info label="Pollution Certificate No" value={v.pucNo} />
            <Info label="Pollution Expiry" value={v.pucExpiry} kind="date" hint={exp(v.pucExpiry)} />
            <Info label="Road Tax Paid Date" value={v.roadTaxPaidDate} kind="date" />
            <Info label="Road Tax Validity" value={v.roadTaxExpiry} kind="date" hint={exp(v.roadTaxExpiry)} />
            <Info label="National Permit No" value={v.nationalPermitNo} />
            <Info label="National Permit Validity" value={v.nationalPermitExpiry} kind="date" hint={exp(v.nationalPermitExpiry)} />
            <Info label="State Permit – State" value={v.statePermitName} />
            <Info label="State Permit No" value={v.statePermitNo} />
            <Info label="State Permit Validity" value={v.statePermitExpiry} kind="date" hint={exp(v.statePermitExpiry)} />
            <Info label="Document Verification" value={v.docVerified} />
            <Info label="RC Document" value={v.rcDoc} kind="file" />
            <Info label="Insurance Document" value={v.insuranceDoc} kind="file" />
            <Info label="Fitness Document" value={v.fitnessDoc} kind="file" />
            <Info label="Permit Document" value={v.permitDoc} kind="file" />
            <Info label="Pollution Document" value={v.pucDoc} kind="file" />
            <Info label="Other Documents" value={v.otherDocs} kind="file" wide />
          </Block>

          <Block icon={Car} title="Vehicle Photographs">
            {[["photoFront", "Front"], ["photoRear", "Rear"], ["photoLeft", "Left"], ["photoRight", "Right"]].map(([k, l]) => (
              <div className="vd-item" key={k}>
                <span className="vd-label">{l}</span>
                {v[k] && String(v[k]).startsWith("data:")
                  ? <img className="vd-img" src={v[k]} alt={`${v.regNo} ${l}`} />
                  : <span className="vd-value vd-empty">—</span>}
              </div>
            ))}
          </Block>

          <Block icon={UserRound} title="Driver Assignment Details">
            <Info label="Assigned Driver" value={v.driver} />
            <Info label="Driver ID" value={v.driverId} />
            <Info label="Mobile Number" value={v.driverContact} />
            <Info label="Alternate Number" value={v.alternateNumber} />
            <Info label="Driving Licence No" value={v.licenseNo} />
            <Info label="Licence Type" value={v.licenceType} />
            <Info label="Aadhaar / ID Proof" value={v.idProof} />
            <Info label="Residential Address" value={v.driverAddress} wide />
            <Info label="Experience (Years)" value={v.driverExperience} kind="num" />
            <Info label="Salary Type" value={v.salaryType} />
            <Info label="License Expiry" value={v.licenseExpiry} kind="date" />
            <Info label="Assignment Date" value={v.driverAssignedDate} kind="date" />
            <Info label="Backup Driver" value={v.backupDriver} />
            <Info label="Driver Status" value={v.driverStatus} />
          </Block>

          <Block icon={CarFront} title="Vehicle Operational Details">
            <Info label="Vehicle Status" value={statusText(v.status)} />
            <Info label="Current Location" value={v.currentLocation} />
            <Info label="Assigned Branch" value={v.branch} />
            <Info label="Last Service" value={v.lastService} kind="date" />
            <Info label="Next Service Due" value={v.nextServiceDue} kind="date" hint={m !== "Normal" ? m : undefined} />
            <Info label="Average Daily Running (KM)" value={v.avgDailyKm} kind="num" />
            <Info label="Total Distance (KM)" value={v.totalKm} kind="num" />
            <Info label="Last Trip Date" value={v.lastTripDate} kind="date" />
            <Info label="Next Available Date" value={v.nextAvailableDate} kind="date" />
            <Info label="Maintenance Status" value={v.maintenanceStatus} />
          </Block>

          <Block icon={Wallet} title="Financial & Maintenance Details">
            <Info label="Purchase Date" value={v.purchaseDate} kind="date" />
            <Info label="Purchase Cost" value={v.purchaseCost} kind="money" />
            <Info label="Current Value" value={v.currentValue} kind="money" />
            {v.ownership === "Leased" && <Info label="Monthly Lease Amount" value={v.monthlyLease} kind="money" />}
            <Info label="Service Cost" value={v.serviceCost} kind="money" />
            <Info label="Maintenance Cost" value={v.maintenanceCost} kind="money" />
            <Info label="Fuel Expense" value={v.fuelExpense} kind="money" />
            <Info label="Toll Expense" value={v.tollExpense} kind="money" />
            <Info label="Driver Allowance" value={v.driverAllowance} kind="money" />
            <Info label="Other Expenses" value={v.otherExpenses} kind="money" />
            <Info label="Total Operating Cost" value={totalOp} kind="money" />
          </Block>

          <Block icon={ClipboardList} title="System & Administrative Details">
            <Info label="Added Date" value={v.addedDate} kind="date" />
            <Info label="Added By" value={v.addedBy} />
            <Info label="Last Updated" value={v.updatedDate} kind="date" />
            <Info label="Updated By" value={v.updatedBy} />
            <Info label="Active / In-active" value={v.active} />
            <Info label="Internal Remarks" value={v.remarks} wide />
          </Block>
        </>
      )}

      {/* ───────── Drivers ───────── */}
      {tab === 1 && (
        <div className="zcard">
          <Table
            rows={rel.vDrivers}
            empty="No driver assigned to this vehicle"
            foot={<>Drivers: <b>{rel.vDrivers.length}</b></>}
            cols={[
              { label: "Role", key: "role" },
              { label: "Driver", key: "name", primary: true },
              { label: "Phone", key: "phone" },
              { label: "License No", key: "license" },
              { label: "License Expiry", key: "expiry" },
              { label: "Assigned On", key: "assigned" },
              { label: "Status", key: "status", badge: (r) => dutyTone(r.status) },
            ]}
          />
        </div>
      )}

      {/* ───────── Bookings ───────── */}
      {tab === 2 && (
        <div className="zcard">
          <Table
            rows={rel.vBookings}
            empty="No bookings for this vehicle"
            foot={<>Bookings: <b>{rel.vBookings.length}</b> &nbsp;·&nbsp; Total value: <b>{inr(bookingTotal)}</b></>}
            cols={[
              { label: "Booking ID", key: "id", primary: true },
              { label: "Customer", key: "customer" },
              { label: "Route", key: "route" },
              { label: "Date", key: "date" },
              { label: "Amount", render: (r) => inr(r.amount), right: true },
              { label: "Status", key: "status", badge: (r) => bookingTone(r.status) },
              { label: "Notes", key: "notes" },
            ]}
          />
        </div>
      )}

      {/* ───────── Expenses ───────── */}
      {tab === 3 && (
        <div className="zcard">
          <Table
            rows={rel.vExpenses}
            empty="No expenses recorded for this vehicle"
            foot={<>Entries: <b>{rel.vExpenses.length}</b> &nbsp;·&nbsp; Total: <b>{inr(expenseTotal)}</b></>}
            cols={[
              { label: "Date", key: "date", primary: true },
              { label: "Expense Category", key: "expenseCategory" },
              { label: "Expense Sub Category", key: "expenseSubCategory" },
              { label: "Expense Head", key: "category" },
              { label: "Amount", render: (r) => inr(r.amount), right: true },
              { label: "Narration", key: "note" },
              { label: "Remarks", key: "remarks" },
            ]}
          />
        </div>
      )}

      {/* ───────── Payments ───────── */}
      {tab === 4 && (
        <div className="zcard">
          <Table
            rows={rel.vPayments}
            empty="No payments linked to this vehicle's bookings"
            foot={<>Payments: <b>{rel.vPayments.length}</b> &nbsp;·&nbsp; Total received: <b>{inr(paidTotal)}</b></>}
            cols={[
              { label: "Payment ID", key: "id", primary: true },
              { label: "Booking", key: "booking" },
              { label: "Customer", key: "customer" },
              { label: "Amount", render: (r) => inr(r.amount), right: true },
              { label: "Mode", key: "mode" },
              { label: "Status", key: "status", badge: (r) => payTone(r.status) },
            ]}
          />
        </div>
      )}

      {/* ───────── Tracking (car marker map) ───────── */}
      {tab === 5 && (
        <div className="zcard">
          <div className="vd-gps">
            <span><b>GPS ID:</b> {v.gpsId || "—"}</span>
            <span><b>Device No:</b> {v.gpsDeviceNo || "—"}</span>
            <span><b>GPS Status:</b> {v.gpsStatus || "—"}</span>
          </div>

          <div style={{ padding: "0 14px 14px" }}>
            <VehicleMap
              lat={mapLat}
              lng={mapLng}
              regNo={v.regNo}
              location={live?.location || v.currentLocation}
            />
          </div>

          <Table
            rows={rel.vTracking}
            empty="No live tracking data for this vehicle"
            foot={<>Live entries: <b>{rel.vTracking.length}</b></>}
            cols={[
              { label: "Driver", key: "driver", primary: true },
              { label: "Location", key: "location" },
              { label: "Speed", key: "speed" },
              { label: "Last Updated", key: "updated" },
            ]}
          />
        </div>
      )}
    </div>
  );
}