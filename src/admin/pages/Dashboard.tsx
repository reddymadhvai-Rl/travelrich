import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import {
  Car, UserRound, Wifi, WifiOff, CalendarCheck, Navigation,
  Route, Wrench, TriangleAlert, UserX, UserCheck, Wallet, Clock,
  BellRing, ChartPie, ClipboardCheck, CalendarClock, Ban,
  ShieldCheck, BadgeCheck, Wind, FileText, Landmark, MapPin,
  User, CheckCircle2, Hourglass, ArrowUpRight, ArrowRight, TrendingUp, Plus, Sun, ArrowUp, ArrowDown, Receipt, BarChart3,
} from "lucide-react";
import { useVehicles } from "../../redux/stores/vehicleStore";
import { addDays, fmtDate } from "../../utils/helpers";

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

const payments = [
  { id: "PAY-501", booking: "BK-1021", customer: "Sri Lakshmi Travels", amount: 18500, mode: "UPI", status: "Paid" },
  { id: "PAY-502", booking: "BK-1022", customer: "Rao Family", amount: 5000, mode: "Cash", status: "Partial" },
  { id: "PAY-503", booking: "BK-1023", customer: "TechNova Pvt Ltd", amount: 4200, mode: "Bank Transfer", status: "Pending" },
  { id: "PAY-504", booking: "BK-1024", customer: "Green Valley School", amount: 32000, mode: "Cheque", status: "Paid" },
  { id: "PAY-505", booking: "BK-1025", customer: "Mr. Prakash", amount: 7000, mode: "UPI", status: "Partial" },
  { id: "PAY-506", booking: "BK-1026", customer: "Anitha Weddings", amount: 21000, mode: "Card", status: "Paid" },
];

const importantAlerts = [
  { id: 1, vehicle: "TS 10 UC 3344", type: "Insurance", daysLeft: -3 },
  { id: 2, vehicle: "TS 08 UB 4521", type: "Fitness Certificate", daysLeft: 4 },
  { id: 3, vehicle: "AP 28 TC 7788", type: "Pollution (PUC)", daysLeft: 9 },
  { id: 4, vehicle: "TS 09 UE 5566", type: "Permit", daysLeft: 15 },
  { id: 5, vehicle: "TS 07 UD 9012", type: "Road Tax", daysLeft: 22 },
  { id: 6, vehicle: "TS 09 UA 1234", type: "Service Due", daysLeft: 6 },
].map((a) => ({ ...a, expiry: fmtDate(addDays(a.daysLeft)) }));

const onLeaveToday = [
  { id: 1, name: "Anil Yadav", role: "Driver", phone: "98660 44556" },
  { id: 2, name: "Kiran Kumar", role: "Driver", phone: "96030 66778" },
  { id: 3, name: "Lavanya P", role: "Booking Executive", phone: "90300 11890" },
];

const attendanceToday = {
  present: [
    { id: 1, name: "Ramesh Kumar", role: "Driver", phone: "98480 11122", time: "06:02 AM" },
    { id: 2, name: "Suresh Reddy", role: "Driver", phone: "99890 22334", time: "06:15 AM" },
    { id: 3, name: "Mahesh Goud", role: "Driver", phone: "90000 33445", time: "06:30 AM" },
    { id: 4, name: "Venkat Rao", role: "Driver", phone: "97010 55667", time: "07:05 AM" },
    { id: 5, name: "Rajesh", role: "Dispatcher", phone: "99120 77001", time: "09:00 AM" },
  ],
  leave: onLeaveToday,
};

const breakdownsToday = [
  { id: 1, vehicle: "TS 06 UH 1100", driver: "Naresh B", location: "Shamshabad ORR", issue: "Engine overheating", time: "10:40 AM", status: "Mechanic Sent" },
  { id: 2, vehicle: "AP 09 TF 2210", driver: "Prasad N", location: "Suryapet Highway", issue: "Tyre puncture", time: "01:15 PM", status: "Resolved" },
];



export const initials = (n) => String(n).split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();

/* one blue colour for the Sales & Expenses bar graph */
const BAR_COLOR = "#0a3d8f";

/* ---- small reusable pieces ---- */
export function Stat({ icon: Icon, tone, value, label, sub }: any) {
  return (
    <div className={`stat tone-${tone}`}>
      <svg className="stat-wave" viewBox="0 0 120 50" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 50 C25 46 35 14 70 18 C95 21 108 8 120 0 L120 50 Z" fill="currentColor" />
      </svg>
      <div className="stat-body">
        <div className="stat-ico"><Icon size={20} strokeWidth={1.9} /></div>
        <div className="stat-txt">
          <span className="lbl">{label}</span>
          <div className="num">{value}</div>
        </div>
      </div>
      <span className="sub">{sub}</span>
    </div>
  );
}

// demo figures: January – December (₹ lakhs per month). Replace with API data.
const monthly = [
  { m: "Jan", sales: 88, expenses: 27 },
  { m: "Feb", sales: 92, expenses: 28 },
  { m: "Mar", sales: 101, expenses: 31 },
  { m: "Apr", sales: 108, expenses: 33 },
  { m: "May", sales: 112, expenses: 34 },
  { m: "Jun", sales: 118, expenses: 36 },
  { m: "Jul", sales: 131, expenses: 40 },
  { m: "Aug", sales: 142, expenses: 43 },
  { m: "Sep", sales: 150, expenses: 45 },
  { m: "Oct", sales: 158, expenses: 47 },
  { m: "Nov", sales: 126, expenses: 38.25 },
  { m: "Dec", sales: 0, expenses: 0 },
];

export function PanelHead({ icon: Icon, tone, title, subtitle, count }: any) {
  return (
    <div className="panel-head">
      <div className={`ph-ico tone-${tone}`}><Icon size={18} /></div>
      <div className="ph-text">
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {count !== undefined && <span className="count">{count}</span>}
    </div>
  );
}

const alertIcons = {
  "Insurance": ShieldCheck,
  "Fitness Certificate": BadgeCheck,
  "Pollution (PUC)": Wind,
  "Permit": FileText,
  "Road Tax": Landmark,
  "Service Due": Wrench,
};

export function severity(days) {
  if (days < 0) return { tone: "red", text: `Expired ${Math.abs(days)}d ago` };
  if (days <= 7) return { tone: "red", text: `${days} days left` };
  if (days <= 15) return { tone: "amber", text: `${days} days left` };
  return { tone: "blue", text: `${days} days left` };
}

/* badge colour for a booking status */
export const bookingBadge = (s) =>
  ({ Ongoing: "b-green", Confirmed: "b-blue", Pending: "b-amber", Completed: "b-green", Cancelled: "b-red", "Driver Not Came": "b-red" }[s] || "b-blue");

/* current state of a vehicle for the Bookings & Vehicles panel */
const vehicleState = (v) =>
  v.trip === "On Trip" ? { text: "On Trip", cls: "b-green" }
  : v.status === "Booked" ? { text: "Booked", cls: "b-amber" }
  : { text: "Available", cls: "b-blue" };

export default function Dashboard() {
  const vehicles = useVehicles();
  const [tab, setTab] = useState<any>("present");
  const [bvTab, setBvTab] = useState<any>("bookings"); // Bookings & Vehicles panel tab
  const [bkTab, setBkTab] = useState<any>("sales"); // Sales / Expenses panel tab
  const nav = useNavigate();

  const totalVehicles = vehicles.length;
  const online = vehicles.filter((v) => v.gpsStatus === "Active").length;
  const onTrip = vehicles.filter((v) => v.trip === "On Trip").length;
  const booked = vehicles.filter((v) => v.status === "Booked" && v.trip !== "On Trip").length;
  const noBooking = totalVehicles - onTrip - booked;
  const todayTrips = bookings.filter((b) => b.status === "Ongoing").length;
  const pending = payments.filter((p) => p.status !== "Paid").reduce((s, p) => s + p.amount, 0);

  // Bookings & Vehicles panel data
  const activeBookings = bookings
    .filter((b) => b.status !== "Completed" && b.status !== "Cancelled" && b.status !== "Driver Not Came")
    .slice(0, 5);
  const vehicleRows = vehicles.slice(0, 5);

  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const row1 = [
    { icon: Car, tone: "blue", value: totalVehicles, label: "Total Vehicles", sub: "Fleet size" },
    { icon: UserRound, tone: "violet", value: drivers.length, label: "Total Drivers", sub: "Registered" },
    { icon: Wifi, tone: "green", value: online, label: "Online Vehicles", sub: "Live tracking" },
    { icon: WifiOff, tone: "slate", value: totalVehicles - online, label: "Offline Vehicles", sub: "Not reporting" },
    { icon: CalendarCheck, tone: "teal", value: bookings.length, label: "Total Bookings", sub: "All time" },
      { icon: Route, tone: "cyan", value: onTrip, label: "Vehicles On Trip", sub: "Running now" },
    { icon: Navigation, tone: "amber", value: todayTrips, label: "Today's Trips", sub: "In progress" },
    { icon: TriangleAlert, tone: "red", value: breakdownsToday.length, label: "Today's Breakdowns", sub: "Reported today" },
    { icon: UserX, tone: "pink", value: onLeaveToday.length, label: "Employees On Leave", sub: "Today" },
    { icon: Wallet, tone: "emerald", value: "₹" + pending.toLocaleString("en-IN"), label: "Pending Payments", sub: "To collect" },
  ];
  // const row2 = [
  
  // ];

  const pie = [
    { name: "On Trip", value: onTrip, color: "#0a3d8f", icon: Route },
    { name: "Booked", value: booked, color: "#f26b00", icon: CalendarClock },
    { name: "No Booking", value: noBooking, color: "#94a3b8", icon: Ban },
  ];

  const list = tab === "present" ? attendanceToday.present : attendanceToday.leave;

  return (
    <>
      {/* Welcome banner */}
      <section className="banner">
        <div className="banner-text">
          <span className="banner-chip"><Sun size={20} /> {greet}, Admin</span>
          <div className="banner-info">
            <h2>Your fleet at a Glance</h2>
            <p>
              {online} of {totalVehicles} vehicles online · {onTrip} on trip ·{" "}
              {importantAlerts.filter((a) => a.daysLeft <= 7).length} urgent alerts need attention.
            </p>
          </div>
          <div className="banner-actions">
            <button className="btn light" onClick={() => nav("/bookings", { state: { openNew: true } })}><Plus size={15} /> New Booking</button>
            <button className="btn outline" onClick={() => nav("/tracking")}><MapPin size={15} /> Live Tracking</button>
          </div>
        </div>
      </section>

      <div className="stat-grid">{row1.map((s) => <Stat key={s.label} {...s} />)}</div>
      {/* <div className="stat-grid">{row2.map((s) => <Stat key={s.label} {...s} />)}</div> */}

      <div className="grid-2">
        {/* Important vehicle alerts */}
        <div className="panel">
          <PanelHead icon={BellRing} tone="red" title="Important Vehicle Alerts"
            subtitle="Documents & services due soon" count={importantAlerts.length} />
          <div className="table-wrap">
            <table>
              <thead><tr><th>Vehicle</th><th>Alert</th><th>Due date</th><th>Status</th></tr></thead>
              <tbody>
                {importantAlerts.map((a) => {
                  const sev = severity(a.daysLeft);
                  return (
                    <tr key={a.id}>
                      <td>{a.vehicle}</td>
                      <td>{a.type}</td>
                      <td>{a.expiry}</td>
                      <td><span className={`badge dot b-${sev.tone}`}>{sev.text}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Vehicle trips pie chart */}
        <div className="panel">
          <PanelHead icon={ChartPie} tone="teal" title="Vehicle Trips" subtitle="Total vehicles vs bookings" />
          <div className="donut">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={pie} dataKey="value" nameKey="name" innerRadius={68} outerRadius={96} paddingAngle={0} stroke="none">
                  {pie.map((p) => <Cell key={p.name} fill={p.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center">
              <Car size={20} />
              <b>{totalVehicles}</b>
              <span>Vehicles</span>
            </div>
          </div>
          <div className="legend-list">
            {pie.map((p) => (
              <div className="legend-row" key={p.name}>
                <i className="l-dot" style={{ background: p.color }} />
                <span className="l-name">{p.name}</span>
                <b>{p.value}</b>
                <span className="l-pct">{totalVehicles ? Math.round((p.value / totalVehicles) * 100) : 0}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid-3">
        {/* Bookings & vehicles (replaces Today On Leave) */}
        <div className="panel">
          <PanelHead icon={CalendarCheck} tone="teal" title="Bookings & Vehicles"
            subtitle="Active bookings and fleet status"
            count={bvTab === "bookings" ? activeBookings.length : vehicles.length} />
          <div className="tabs">
            <button className={bvTab === "bookings" ? "on" : ""} onClick={() => setBvTab("bookings")}>
              <CalendarCheck size={15} /> Bookings ({activeBookings.length})
            </button>
            <button className={bvTab === "vehicles" ? "on" : ""} onClick={() => setBvTab("vehicles")}>
              <Car size={15} /> Vehicles ({vehicles.length})
            </button>
          </div>

          {bvTab === "bookings" ? (
            activeBookings.length === 0 ? <div className="empty">No active bookings</div> :
              activeBookings.map((b: any, i) => {
                const customer = b.customer ?? b.customerName ?? b.name ?? "Customer";
                const from = b.from ?? b.pickup ?? "—";
                const to = b.to ?? b.drop ?? "—";
                return (
                  <div className="person" key={b.id ?? i}>
                    <div className="pic tone-teal">{initials(customer)}</div>
                    <div className="meta">
                      <b>{customer}</b>
                      <span><MapPin size={11} /> {from} → {to}</span>
                      <span><Car size={11} /> {b.vehicle ?? b.vehicleNo ?? "Not assigned"}{b.date ? ` · ${b.date}` : ""}</span>
                    </div>
                    <span className={`badge ${bookingBadge(b.status)}`}>{b.status}</span>
                  </div>
                );
              })
          ) : (
            vehicleRows.map((v, i) => {
              const st = vehicleState(v);
              return (
                <div className="person" key={v.id ?? i}>
                  <div className="pic tone-blue"><Car size={16} /></div>
                  <div className="meta">
                    <b>{v.number ?? v.regNo ?? v.vehicleNo ?? v.name}</b>
                    <span>{v.model ?? v.type ?? "Vehicle"}{v.driver ? ` · ${v.driver}` : ""}</span>
                    <span>
                      {v.gpsStatus === "Active" ? <Wifi size={11} /> : <WifiOff size={11} />}{" "}
                      {v.gpsStatus === "Active" ? "Online" : "Offline"}
                    </span>
                  </div>
                  <span className={`badge ${st.cls}`}>{st.text}</span>
                </div>
              );
            })
          )}

          <button className="view-all" onClick={() => nav(bvTab === "bookings" ? "/bookings" : "/vehicles")}>
            View all <ArrowRight size={17} />
          </button>
        </div>

        {/* Today attendance */}
        <div className="panel">
          <PanelHead icon={ClipboardCheck} tone="green" title="Today Attendance" subtitle="Present & on leave" />
          <div className="tabs">
            <button className={tab === "present" ? "on" : ""} onClick={() => setTab("present")}>
              <UserCheck size={15} /> Present ({attendanceToday.present.length})
            </button>
            <button className={tab === "leave" ? "on" : ""} onClick={() => setTab("leave")}>
              <UserX size={15} /> On Leave ({attendanceToday.leave.length})
            </button>
          </div>
          {list.map((p: any) => (
            <div className="person" key={p.id}>
              <div className={`pic tone-${tab === "leave" ? "pink" : "green"}`}>{initials(p.name)}</div>
              <div className="meta"><b>{p.name}</b><span>{p.role} · {p.phone}</span></div>
              {tab === "present"
                ? <span className="badge b-green"><Clock size={11} /> {p.time}</span>
                : <span className="badge b-red">Leave</span>}
            </div>
          ))}
          <button className="view-all" onClick={() => nav("/attendance/today")}>
            View all <ArrowRight size={17} />
          </button>
        </div>

        {/* Sales + Expenses */}
        <div className="panel">
          <PanelHead icon={BarChart3} tone="green" title="Sales & Expenses" subtitle="January – December (₹ lakhs)" />
          <div className="tabs">
            <button className={bkTab === "sales" ? "on" : ""} onClick={() => setBkTab("sales")}><TrendingUp size={15} /> Sales</button>
            <button className={bkTab === "expenses" ? "on" : ""} onClick={() => setBkTab("expenses")}><Receipt size={15} /> Expenses</button>
          </div>

          <div className="mini-chart">
            <ResponsiveContainer>
              <BarChart data={monthly} margin={{ top: 10, right: 8, left: -18, bottom: 0 }} barCategoryGap="14%">
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0a7de0" />
                    <stop offset="100%" stopColor="#0657b5" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#d7dee9" />
                <XAxis dataKey="m" tickLine={false} axisLine={false} fontSize={10} interval={0} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} {...(bkTab === "sales" ? { domain: [0, 180], ticks: [0, 40, 80, 120, 160, 180] } : {})} />
                <Tooltip cursor={{ fill: "rgba(0,29,81,.06)" }} formatter={(v) => [`₹ ${v} L`, bkTab === "sales" ? "Sales" : "Expenses"]} />
                <Bar dataKey={bkTab} fill="url(#barGrad)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <button className="view-all" onClick={() => nav(bkTab === "sales" ? "/payments" : "/expenses")}>
            View all <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </>
  );
}