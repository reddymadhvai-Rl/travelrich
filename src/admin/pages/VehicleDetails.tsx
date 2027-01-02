import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, Pencil, Car, UserRound, CarFront,
  LayoutList, CalendarCheck, Receipt, CreditCard, TriangleAlert,
} from "lucide-react";
import { useVehicles, useVehiclesLoaded, docState, showDate } from "../../redux/stores/vehicleStore";
import VehicleSections, { useVehicleSections } from "../../components/VehicleSections";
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
import PageLoader from "../../components/Loader";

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



const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

const vehicleTone = (s) =>
  ({ Available: "st-teal", Booked: "st-orange", "Under Maintenance": "st-blue", Inactive: "st-gray", Blocked: "st-red", Retired: "st-gray" }[s] || "st-blue");
const bookingTone = (s) => ({ Ongoing: "st-orange", Confirmed: "st-blue", Completed: "st-teal", Cancelled: "st-red", "Driver Not Came": "st-red" }[s] || "st-gray");
const payTone = (s) => ({ Paid: "st-teal", Partial: "st-orange", Pending: "st-red" }[s] || "st-gray");
const dutyTone = (s) => ({ "On Duty": "st-teal", "Off Duty": "st-gray" }[s] || "st-gray");

function Info({ label, value, kind }: any) {
  const shown = kind === "date" ? showDate(value) : value;
  const empty = shown === "" || shown === undefined || shown === null;
  return (
    <div className="vd-item">
      <span className="vd-label">{label}</span>
      <span className={`vd-value ${empty ? "vd-empty" : ""}`}>{empty ? "—" : shown}</span>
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
  const loaded = useVehiclesLoaded();
  const v = vehicles.find((x) => x.id === id);
  const [tab, setTab] = useState<any>(0);
  const sections = useVehicleSections(v ? id : undefined);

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

  if (!v && !loaded) return <PageLoader label="Loading vehicle…" />;
  if (!v) {
    return (
      <div className="zpage">
        <div className="zcard vf-empty">Vehicle not found. <button className="zbtn" onClick={() => nav("/vehicles")}>Back to Vehicles</button></div>
      </div>
    );
  }

  const d = docState({ ...v, ...sections.docs?.values });
  const expired = d.expired;
  const soon = d.soon;
  const expenseTotal = rel.vExpenses.reduce((s, e) => s + e.amount, 0);
  const bookingTotal = rel.vBookings.reduce((s, b) => s + b.amount, 0);
  const paidTotal = rel.vPayments.reduce((s, p) => s + p.amount, 0);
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
          <h2>{v.regNo} <span className={`zst ${vehicleTone(v.status)} vd-pill`}>{v.status === "Inactive" ? "In-active" : "Active"}</span></h2>
          <p>{v.make} {v.model} · {v.type}</p>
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
          <Info label="Vehicle Number" value={v.regNo} />
          <Info label="Vehicle Make / Maker's Name" value={v.make} />
          <Info label="Vehicle Model / Maker's Classification" value={v.model} />
          <Info label="Vehicle Type" value={v.type} />
          <Info label="Seating Capacity (P+D)" value={v.seats} />
          <Info label="Month & Year of Manufacture" value={v.mfgMonth ? String(v.mfgMonth).split("-").reverse().join("/") : ""} />
          <Info label="Date of Registration" value={v.regDate} kind="date" />
          <Info label="Chassis Number" value={v.chassisNo} />
          <Info label="Engine Number" value={v.engineNo} />
          <Info label="Vehicle Status" value={v.status === "Inactive" ? "In-active" : "Active"} />
        </Block>
        <VehicleSections vehicleId={id!} sections={sections} />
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