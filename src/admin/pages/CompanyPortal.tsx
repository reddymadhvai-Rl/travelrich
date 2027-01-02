import { Suspense, useEffect, useMemo, useState } from "react";
import { Navigate, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  LayoutDashboard, Car, MapPin, LogOut, Menu, Building2, UserRound, Gauge, Clock, Activity, Hash, Settings2,
  RefreshCw, Navigation, ExternalLink, CirclePause, Route, Users, CalendarDays,
  CalendarCheck, TriangleAlert, Wallet, BellRing, ChartPie, Sun, ArrowRight,
} from "lucide-react";
import PageLoader from "../../components/Loader";
import SearchBar from "../../components/SearchBar";
import { usePagination } from "../../components/Pagination";
import { assignStore, getCompanySession, companyLogout } from "../../redux/stores/companyPortal";
import { useStore } from "../../redux/stores/masterStore";
import { useVehicles, showDate, daysLeft, DOC_FIELDS } from "../../redux/stores/vehicleStore";
import { Stat, PanelHead, severity, bookingBadge, initials } from "./Dashboard";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import logo from "../../assets/images/travel-rich-logo.png";
import "../../assets/styles/company.css";
import { addDays, fmtDate } from "../../utils/helpers";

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

const seed = tracking;


/* ---------- guard + layout ---------- */
export function CompanyProtected({ children }: any) {
  return getCompanySession() ? children : <Navigate to="/company-login" replace />;
}

const menu = [
  { to: "/company", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/company/vehicles", label: "My Vehicles", icon: Car },
  { to: "/company/tracking", label: "Tracking", icon: MapPin },
];

export function CompanyLayout() {
  const [open, setOpen] = useState<any>(false);
  const nav = useNavigate();
  const { pathname } = useLocation();
  const me = getCompanySession();
  const title = (menu.find((m) => m.to === pathname) || menu[0]).label;
  const logout = () => { companyLogout(); nav("/company-login", { replace: true }); };
  return (
    <div className="app">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand-logo"><img src={logo} alt="Travel Rich" /></div>
        <nav className="menu">
          {menu.map((m) => (
            <NavLink key={m.to} to={m.to} end={m.end} onClick={() => setOpen(false)} className={({ isActive }) => `menu-item ${isActive ? "active" : ""}`}>
              <m.icon size={17} strokeWidth={1.8} /> <span>{m.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="menu-foot"><button onClick={logout}><LogOut size={17} strokeWidth={1.8} /> Logout</button></div>
      </aside>
      <div className="main">
        <header className="topbar">
          <div className="top-left"><button className="burger" onClick={() => setOpen(!open)}><Menu /></button><h1>{title}</h1></div>
          <div className="right">
            <span className="date-chip"><Building2 size={16} /> {me?.company}</span>
            <span className="top-divider" />
            <div className="user-btn" style={{ cursor: "default" }}>
              <div className="avatar">{me?.company?.charAt(0)}</div>
              <div className="who"><b>{me?.contact}</b><span>Company</span></div>
            </div>
          </div>
        </header>
        <main className="content"><Suspense fallback={<PageLoader />}><Outlet /></Suspense></main>
      </div>
    </div>
  );
}

/* ---------- data: this company's vehicles (assignment + vehicle master + live position) ---------- */
const isMoving = (r) => parseInt(r.speed, 10) > 0;
function useMyVehicles() {
  const me = getCompanySession();
  const assigns = useStore(assignStore);
  const vehicles = useVehicles();
  return useMemo(() => assigns
    .filter((a) => a.company === me?.company && a.status !== "Inactive")
    .map((a) => {
      const v = vehicles.find((x) => x.regNo === a.vehicleNo) || {};
      const t = seed.find((x) => x.vehicle === a.vehicleNo) || {};
      return { ...v, regNo: a.vehicleNo, assignedOn: a.assignedOn, track: t, key: a.id };
    }), [assigns, vehicles, me?.company]);
}

/* ---------- dashboard (same design as the admin dashboard) ---------- */
export function CompanyDashboard() {
  const me = getCompanySession();
  const rows = useMyVehicles();
  const nav = useNavigate();
  const [bvTab, setBvTab] = useState<any>("vehicles");

  const moving = rows.filter((r) => r.track.speed && isMoving(r.track)).length;
  const stopped = rows.length - moving;
  const driverNames = [...new Set(rows.map((r) => r.driver).filter(Boolean))];
  const myBookings = bookings.filter((b) => b.customer === me?.company);
  const ongoing = myBookings.filter((b) => b.status === "Ongoing").length;
  const myPay = payments.filter((p) => p.customer === me?.company);
  const pending = myPay.filter((p) => p.status !== "Paid").reduce((t, p) => t + p.amount, 0);

  /* document alerts for this company's vehicles (next 60 days) */
  const alerts = rows.flatMap((v) => DOC_FIELDS.map(([k, label]) => ({ id: `${v.regNo}-${k}`, vehicle: v.regNo, type: label, expiry: showDate(v[k]), daysLeft: daysLeft(v[k]) })))
    .filter((a) => a.daysLeft !== null && a.daysLeft <= 60).sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 6);

  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const stats = [
    { icon: Car, tone: "blue", value: rows.length, label: "Assigned Vehicles", sub: "Your fleet" },
    { icon: Route, tone: "green", value: moving, label: "Moving Now", sub: "On the road" },
    { icon: CirclePause, tone: "slate", value: stopped, label: "Stopped", sub: "Parked / idle" },
    { icon: UserRound, tone: "violet", value: driverNames.length, label: "Drivers", sub: "Assigned" },
    { icon: CalendarCheck, tone: "teal", value: myBookings.length, label: "Total Bookings", sub: "All time" },
    { icon: Navigation, tone: "amber", value: ongoing, label: "Ongoing Trips", sub: "In progress" },
    { icon: TriangleAlert, tone: "red", value: alerts.filter((a) => a.daysLeft <= 30).length, label: "Document Alerts", sub: "Due in 30 days" },
    { icon: Wallet, tone: "emerald", value: "₹" + pending.toLocaleString("en-IN"), label: "Pending Payments", sub: "To pay" },
  ];
  const pie = [{ name: "Moving", value: moving, color: "#0a3d8f" }, { name: "Stopped", value: stopped, color: "#94a3b8" }];

  return (
    <>
      <section className="banner">
        <div className="banner-text">
          <span className="banner-chip"><Sun size={20} /> {greet}, {me?.contact}</span>
          <div className="banner-info">
            <h2>Your fleet at a Glance</h2>
            <p>{me?.company} · {rows.length} vehicles assigned · {moving} moving · {alerts.filter((a) => a.daysLeft <= 7).length} urgent alerts need attention.</p>
          </div>
          <div className="banner-actions">
            <button className="btn light" onClick={() => nav("/company/tracking")}><MapPin size={15} /> Track All Vehicles</button>
            <button className="btn outline" onClick={() => nav("/company/vehicles")}><Car size={15} /> My Vehicles</button>
          </div>
        </div>
      </section>

      <div className="stat-grid">{stats.map((s) => <Stat key={s.label} {...s} />)}</div>

      <div className="grid-2">
        <div className="panel">
          <PanelHead icon={BellRing} tone="red" title="Vehicle Alerts" subtitle="Documents due soon for your vehicles" count={alerts.length} />
          <div className="table-wrap">
            <table>
              <thead><tr><th>Vehicle</th><th>Alert</th><th>Due date</th><th>Status</th></tr></thead>
              <tbody>
                {alerts.map((a) => { const sev = severity(a.daysLeft); return (
                  <tr key={a.id}><td>{a.vehicle}</td><td>{a.type}</td><td>{a.expiry}</td><td><span className={`badge dot b-${sev.tone}`}>{sev.text}</span></td></tr>
                ); })}
                {!alerts.length && <tr><td colSpan={4} style={{ textAlign: "center", color: "#6b7595" }}>No documents due in the next 60 days</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <PanelHead icon={ChartPie} tone="teal" title="Vehicle Status" subtitle="Moving vs stopped right now" />
          <div className="donut">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={pie} dataKey="value" nameKey="name" innerRadius={68} outerRadius={96} paddingAngle={0} stroke="none">{pie.map((p) => <Cell key={p.name} fill={p.color} />)}</Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center"><Car size={20} /><b>{rows.length}</b><span>Vehicles</span></div>
          </div>
          <div className="legend-list">
            {pie.map((p) => (
              <div className="legend-row" key={p.name}><i className="l-dot" style={{ background: p.color }} /><span className="l-name">{p.name}</span><b>{p.value}</b>
                <span className="l-pct">{rows.length ? Math.round((p.value / rows.length) * 100) : 0}%</span></div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid-3">
        <div className="panel">
          <PanelHead icon={Car} tone="blue" title="My Vehicles" subtitle="Assigned to your company" count={rows.length} />
          {rows.slice(0, 5).map((r) => (
            <div className="person" key={r.key}>
              <div className="pic tone-blue"><Car size={16} /></div>
              <div className="meta"><b>{r.regNo}</b><span>{r.make} {r.model}{r.driver ? ` · ${r.driver}` : ""}</span><span><MapPin size={11} /> {r.track.location || "—"}</span></div>
              <span className={`badge ${isMoving(r.track) ? "b-green" : "b-blue"}`}>{isMoving(r.track) ? "Moving" : "Stopped"}</span>
            </div>
          ))}
          {!rows.length && <div className="empty">No vehicles assigned</div>}
          <button className="view-all" onClick={() => nav("/company/vehicles")}>View all <ArrowRight size={17} /></button>
        </div>

        <div className="panel">
          <PanelHead icon={CalendarCheck} tone="teal" title="Bookings" subtitle="Your recent bookings" count={myBookings.length} />
          {myBookings.slice(0, 5).map((b) => (
            <div className="person" key={b.id}>
              <div className="pic tone-teal">{initials(b.id.replace("BK-", "B"))}</div>
              <div className="meta"><b>{b.id} · {b.date}</b><span><MapPin size={11} /> {b.from} → {b.to}</span><span><Car size={11} /> {b.vehicle}</span></div>
              <span className={`badge ${bookingBadge(b.status)}`}>{b.status}</span>
            </div>
          ))}
          {!myBookings.length && <div className="empty">No bookings yet</div>}
          <button className="view-all" onClick={() => nav("/company/tracking")}>Track vehicles <ArrowRight size={17} /></button>
        </div>

        <div className="panel">
          <PanelHead icon={Wallet} tone="green" title="Payments" subtitle="Amounts paid and pending" count={myPay.length} />
          {myPay.slice(0, 5).map((p) => (
            <div className="person" key={p.id}>
              <div className="pic tone-green"><Wallet size={16} /></div>
              <div className="meta"><b>₹{p.amount.toLocaleString("en-IN")}</b><span>{p.id} · {p.booking}</span><span>{p.mode}</span></div>
              <span className={`badge ${p.status === "Paid" ? "b-green" : "b-amber"}`}>{p.status}</span>
            </div>
          ))}
          {!myPay.length && <div className="empty">No payments yet</div>}
        </div>
      </div>
    </>
  );
}

/* ---------- vehicles table (Search + Tracking action) ---------- */
function VehicleTable({ rows, compact }: any) {
  const nav = useNavigate();
  const [q, setQ] = useState<any>("");
  const list = rows.filter((r) => [r.regNo, r.type, r.make, r.model, r.driver].join(" ").toLowerCase().includes(q.toLowerCase()));
  const { rows: pageRows, pager } = usePagination(list);
  return (
    <div className="zcard">
      <div className="zbar"><div className="zbar-l"><b style={{ padding: "0 4px" }}>{compact ? "My Vehicles" : "Assigned Vehicles"}</b></div>
        <div className="zbar-r"><SearchBar value={q} onSearch={setQ} placeholder="Search vehicles" />
          {!compact && <button className="zbtn" onClick={() => nav("/company/tracking")}><MapPin size={15} /> Track All</button>}</div></div>
      <div className="zscroll">
        <table className="ztable">
          <thead><tr>
            <th className="idcol"><Hash size={15} />SL No</th><th><Car size={15} />Vehicle No</th><th>Vehicle</th>
            <th><UserRound size={15} />Driver</th><th><MapPin size={15} />Current Location</th><th><Activity size={15} />Status</th>
            <th><CalendarDays size={15} />Assigned On</th><th className="actcol"><Settings2 size={15} />Actions</th>
          </tr></thead>
          <tbody>
            {pageRows.map((r, i) => (
              <tr key={r.key}>
                <td className="idcol"><span className="zchip">{list.indexOf(r) + 1}</span></td>
                <td className="prim"><b>{r.regNo}</b></td>
                <td>{[r.make, r.model].filter(Boolean).join(" ") || r.type || "—"}<small style={{ display: "block", color: "#6b7595" }}>{r.type}{r.seats ? ` · ${r.seats}` : ""}</small></td>
                <td>{r.driver || "—"}</td>
                <td>{r.track.location || "—"}</td>
                <td className="zst"><span className={`zpill ${isMoving(r.track) ? "st-teal" : "st-gray"}`}>{isMoving(r.track) ? "Moving" : "Stopped"}</span></td>
                <td>{showDate(r.assignedOn)}</td>
                <td className="actcol"><button className="cp-trk-btn" onClick={() => nav(`/company/tracking?vehicle=${encodeURIComponent(r.regNo)}`)}><MapPin size={14} /> Tracking</button></td>
              </tr>
            ))}
            {!list.length && <tr><td className="zempty" colSpan={8}>No vehicles assigned yet</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="zfoot">Total Vehicles: <b>{list.length}</b></div>
      {pager}
    </div>
  );
}
export function CompanyVehiclesPage() {
  const rows = useMyVehicles();
  return <div className="zpage"><div className="zhead"><p>Vehicles assigned to your company. Click <b>Tracking</b> to see them live on the map.</p></div><VehicleTable rows={rows} /></div>;
}

/* ---------- tracking: ALL company vehicles on one map ---------- */
const carSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8"/><path d="M7 14h.01"/><path d="M17 14h.01"/><rect width="18" height="8" x="3" y="10" rx="2"/><path d="M5 18v2"/><path d="M19 18v2"/></svg>`;
const icon = (color, label, big) => L.divIcon({
  className: "",
  html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translateY(-4px)">
    <div style="background:${color};width:${big ? 46 : 38}px;height:${big ? 46 : 38}px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.45)">${carSvg}</div>
    <span style="margin-top:3px;background:#12285a;color:#fff;font:600 10.5px system-ui;padding:2px 6px;border-radius:5px;white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,.35)">${label}</span></div>`,
  iconSize: [90, 70], iconAnchor: [45, 24], popupAnchor: [0, -28],
});

function FitAll({ points, focus }: any) {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => {
      map.invalidateSize();
      if (focus) map.setView(focus, 14);
      else if (points.length > 1) map.fitBounds(L.latLngBounds(points), { padding: [60, 60], maxZoom: 13 });
      else if (points.length === 1) map.setView(points[0], 13);
    }, 150);
    return () => clearTimeout(t);
  }, [map, points.length, focus?.[0], focus?.[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export function CompanyTracking() {
  const me = getCompanySession();
  const mine = useMyVehicles();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [sel, setSel] = useState<any>(params.get("vehicle") || "");
  const [auto, setAuto] = useState<any>(true);
  const [pos, setPos] = useState<any>({}); // regNo -> live position (demo jitter)

  const rows = mine.map((v) => ({ ...v.track, ...pos[v.regNo], vehicle: v.regNo, driver: v.track.driver || v.driver, type: v.type })).filter((r) => r.lat);
  const points = rows.map((r) => [r.lat, r.lng]);
  const focus = sel ? rows.find((r) => r.vehicle === sel) : null;

  /* demo: nudges positions. Replace with a real GPS API call. */
  const refresh = () => setPos((p) => Object.fromEntries(rows.map((r) => [r.vehicle, {
    lat: +(r.lat + (Math.random() - 0.5) * 0.004).toFixed(5), lng: +(r.lng + (Math.random() - 0.5) * 0.004).toFixed(5),
    speed: isMoving(r) ? `${Math.round(10 + Math.random() * 60)} km/h` : r.speed, updated: "just now",
  }])));
  useEffect(() => { if (!auto) return; const t = setInterval(refresh, 10000); return () => clearInterval(t); }); // eslint-disable-line react-hooks/exhaustive-deps

  const moving = rows.filter(isMoving).length;
  return (
    <div className="zpage">
      <div className="zhead" style={{ flexWrap: "wrap", gap: 10 }}>
        <p><b>{me?.company}</b> – {rows.length} vehicles on the map · <span style={{ color: "#0f9d8a" }}>{moving} moving</span> · {rows.length - moving} stopped</p>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <label className="track-auto"><input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} /> Auto refresh (10s)</label>
          <button className="zbtn ghost" onClick={refresh} title="Refresh" aria-label="Refresh"><RefreshCw size={14} /></button>
          <button className="zbtn ghost" onClick={() => { setSel(""); }}>Show all</button>
          <button className="zbtn ghost" onClick={() => nav("/company/vehicles")}>My Vehicles</button>
        </div>
      </div>
      <div className="cp-map">
        <div className="cp-list">
          <h4>Vehicles ({rows.length})</h4>
          {rows.map((r) => (
            <button key={r.vehicle} className={`cp-item ${sel === r.vehicle ? "on" : ""}`} onClick={() => setSel(r.vehicle)}>
              <b><span><i className="cp-dot" style={{ background: isMoving(r) ? "#0f9d8a" : "#6b7280" }} />{r.vehicle}</span><span style={{ fontWeight: 500, fontSize: 12 }}>{r.speed}</span></b>
              <small>{r.driver} · {r.type}</small><small><MapPin size={11} style={{ verticalAlign: -1 }} /> {r.location}</small>
            </button>
          ))}
          {!rows.length && <p style={{ padding: 14, color: "#6b7595" }}>No vehicles assigned.</p>}
        </div>
        <div className="cp-mapbox">
          <div style={{ height: "calc(100vh - 290px)", minHeight: 440 }}>
            <MapContainer center={points[0] || [17.44, 78.35]} zoom={9} scrollWheelZoom style={{ height: "100%", width: "100%", borderRadius: 10 }}>
              <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <FitAll points={points} focus={focus ? [focus.lat, focus.lng] : null} />
              {rows.map((r) => (
                <Marker key={r.vehicle} position={[r.lat, r.lng]} icon={icon(isMoving(r) ? "#0f9d8a" : "#6b7280", r.vehicle, sel === r.vehicle)} eventHandlers={{ click: () => setSel(r.vehicle) }}>
                  <Popup>
                    <b>{r.vehicle}</b><br />{r.driver}<br />{r.location}<br />Speed: {r.speed}<br />Updated: {r.updated}<br />
                    <a href={`https://www.google.com/maps?q=${r.lat},${r.lng}`} target="_blank" rel="noreferrer">Open in Google Maps</a>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
