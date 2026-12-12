import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { logoutAdmin } from "../redux/adminSlice.js";
import { fetchBranches } from "../redux/branchesSlice.js";
import { loadMasters } from "../masterApi.js";
import PageLoader from "./PageLoader.jsx";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Car, UserRound, CalendarCheck, Receipt, CreditCard, MapPin,
  Users, KeyRound, LogOut, Menu, Plane, Search, Bell, CalendarDays, Mic, X,
  ChevronDown, User, Settings, ShieldCheck, TriangleAlert, UserX, Wallet,
  Globe, Clock, CheckCheck, Wrench, List, Plus, Tag, ClipboardCheck, UserCheck, MoreVertical, Printer, RefreshCw, Home,
  Building2, Banknote, History, BellRing, CalendarRange, CalendarPlus, ArrowDownToLine, UsersRound,
  IdCard, ReceiptText, Link2, ShoppingCart, FileWarning, FileText, FileSpreadsheet, MailWarning, Mail as MailIco, ClipboardList, Database, Fuel, Layers, Snowflake,
} from "lucide-react";
import { drivers, bookings } from "../data.js";
import { useVehicles } from "../vehicleStore.js";
import { useStore } from "../masterStore.js";
import { buildVehicleAlerts } from "../vehicleAlerts.js";
import { notifStore, markRead, markAllRead, clearNotifs } from "../notificationStore.js";
import "../notify.css";
import logo from "../assets/travel-rich-logo.png";

// const items = [
//   { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
//   { to: "/vehicles", label: "Vehicles", icon: Car },
//   { to: "/drivers", label: "Drivers", icon: UserRound },
//   { to: "/bookings", label: "Bookings", icon: CalendarCheck },
//   { to: "/expenses", label: "Expenses", icon: Receipt },
//   { to: "/payments", label: "Payments", icon: CreditCard },
//   { to: "/tracking", label: "Tracking", icon: MapPin },
//   { to: "/users", label: "Users", icon: Users },
//   { to: "/change-password", label: "Change Password", icon: KeyRound },
// ];
const manageAdd = (base, singular, addTo) => [
  { label: `Add ${singular}`, to: addTo || base.to, icon: Plus, add: !addTo },
  { label: `Manage ${base.label}`, to: base.to, icon: List },
];

// sidebar structure: groups get a dropdown (Manage / Add); Users & others stay single links
const menu = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  {
    label: "Master Data", icon: Database, children: [
      { label: "States", to: "/master/states", icon: MapPin },
      { label: "Branches", to: "/master/branches", icon: Building2 },
      // { label: "Fuel Types", to: "/master/fuel-types", icon: Fuel },
      { label: "Vehicle Category", to: "/master/vehicle-categories", icon: Layers },
      { label: "Response Types", to: "/master/response-types", icon: ClipboardCheck },
    ],
  },
{ label: "Vehicles", icon: Car, children: [...manageAdd({ label: "Vehicles", to: "/vehicles" }, "Vehicle", "/vehicles/new")] },  { label: "Employees", icon: IdCard, children: [...manageAdd({ label: "Profiles", to: "/profiles" }, "Profile", "/profiles/new"), { label: "Vehicle Checklist", to: "/drivers/checklist", icon: ClipboardCheck }] },
  { label: "Bookings", icon: CalendarCheck, children: manageAdd({ label: "Bookings", to: "/bookings" }, "Booking") },
  {
    label: "Expenses", icon: Receipt, children: [
            { label: "Expense Heads", to: "/expense-heads", icon: Tag },

      { label: "Add Expense", to: "/expenses", icon: Plus, add: true },
      { label: "Manage Expenses", to: "/expenses", icon: List },
    ],
  },
  { label: "Companies", icon: Building2, children: [...manageAdd({ label: "Companies", to: "/companies" }, "Company")] },
  { label: "Purchases", icon: ShoppingCart, children: manageAdd({ label: "Purchases", to: "/purchases" }, "Purchase") },
  { label: "Challans", icon: FileWarning, children: manageAdd({ label: "Challans", to: "/challans" }, "Challan") },
  {
    label: "Payments", icon: CreditCard, children: [
      ...manageAdd({ label: "Payments", to: "/payments" }, "Payment"),
      { label: "Advance Payments", to: "/payments/advance", icon: ArrowDownToLine },
      { label: "Payment History", to: "/payments/history", icon: History },
    ],
  },
  { label: "Quotations", icon: FileText, children: manageAdd({ label: "Quotations", to: "/quotations" }, "Quotation", "/quotations/add") },
  { label: "Invoices", icon: FileSpreadsheet, children: manageAdd({ label: "Invoices", to: "/invoices" }, "Invoice", "/invoices/add") },
  {
    label: "Email Alerts", icon: MailWarning, children: [
      { label: "Add Alert", to: "/email-alerts", icon: Plus, add: true },
      { label: "Manage Alerts", to: "/email-alerts", icon: List },
      { label: "Alert History", to: "/email-alerts/history", icon: History },
    ],
  },
  { to: "/tracking", label: "Tracking", icon: MapPin },
  {
    label: "Attendance", icon: ClipboardCheck, children: [
      { label: "Add Attendance", to: "/attendance/add", icon: CalendarPlus },
      { label: "Today Attendance", to: "/attendance/today", icon: UserCheck },
      { label: "Month Attendance", to: "/attendance/month", icon: CalendarDays },
    ],
  },
  // { to: "/payroll", label: "Payroll", icon: Banknote },
  { label: "Payslips", icon: ReceiptText, children: manageAdd({ label: "Payslips", to: "/payslips" }, "Payslip", "/payslips/add") },
  {
    label: "Team", icon: UsersRound, children: [
      { label: "Roles", to: "/team/roles", icon: ShieldCheck },
      { label: "Users", to: "/team/users", icon: Users },
      { label: "Page Access", to: "/team/page-access", icon: KeyRound },
    ],
  },
  { to: "/change-password", label: "Change Password", icon: KeyRound },
  { to: "/notifications", label: "Notifications", icon: Bell, end: true },
  { to: "/vehicle-alerts", label: "Important Vehicle Alerts", icon: BellRing, badgeKey: "alerts" },
];
// flat list of real pages (for search + page title)
const items = menu.flatMap((m) => (m.children ? m.children.filter((c) => !c.add) : [m]));

function useOutside(ref, onOutside) {
  useEffect(() => {
    const h = (e) => ref.current && !ref.current.contains(e.target) && onOutside();
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [ref, onOutside]);
}

/* ---------- Google-style search bar ---------- */
function GoogleSearch() {
  const vehicles = useVehicles();
  const nav = useNavigate();
  const ref = useRef(null);
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState(false);
  const [idx, setIdx] = useState(-1);
  useOutside(ref, () => setFocus(false));

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    const pool = [
      ...items.map((i) => ({ label: i.label, kind: "Page", to: i.to, icon: i.icon })),
      ...vehicles.map((v) => ({ label: `${v.regNo} – ${v.type}`, kind: "Vehicle", to: "/vehicles", icon: Car })),
      ...drivers.map((d) => ({ label: d.name, kind: "Driver", to: "/profiles", icon: UserRound })),
      ...bookings.map((b) => ({ label: `${b.id} – ${b.customer}`, kind: "Booking", to: "/bookings", icon: CalendarCheck })),
    ];
    return pool.filter((r) => r.label.toLowerCase().includes(t)).slice(0, 6);
  }, [q, vehicles]);

  const go = (r) => {
    nav(r.to);
    setQ("");
    setFocus(false);
  };
  const google = () => {
    window.open(`https://www.google.com/search?q=${encodeURIComponent(q)}`, "_blank", "noopener");
    setFocus(false);
  };

  const rows = q.trim() ? [...results, { web: true }] : [];

  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, rows.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter" && rows.length) {
      const r = rows[idx >= 0 ? idx : 0];
      r.web ? google() : go(r);
    } else if (e.key === "Escape") setFocus(false);
  };

  return (
    <div ref={ref} className={`gsearch ${focus ? "focus" : ""} ${focus && rows.length ? "has-results" : ""}`}>
      <div className="gsearch-box">
        <input
          value={q}
          placeholder="Search vehicles, drivers, bookings..."
          onFocus={() => setFocus(true)}
          onChange={(e) => { setQ(e.target.value); setIdx(-1); }}
          onKeyDown={onKey}
        />
        {q && <button className="clear" onClick={() => setQ("")}><X size={16} /></button>}
        <Search size={17} className="mic" />
      </div>
      {focus && rows.length > 0 && (
        <div className="gsearch-list">
          {rows.map((r, i) =>
            r.web ? (
              <button key="web" className={`gsearch-item web ${idx === i ? "on" : ""}`} onClick={google}>
                <Globe size={17} className="g-ico" /> Search Google for “{q}”
              </button>
            ) : (
              <button key={r.kind + r.label} className={`gsearch-item ${idx === i ? "on" : ""}`} onClick={() => go(r)}>
                <r.icon size={17} className="g-ico" /> {r.label} <small>{r.kind}</small>
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- Notifications dropdown (click an item or "View all" → full Notifications page) ---------- */
function Notifications() {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const list = useStore(notifStore);
  const nav = useNavigate();
  useOutside(ref, () => setOpen(false));
  const unread = list.filter((n) => n.unread).length;
  const show = (n) => { markRead(n.id); setOpen(false); nav("/notifications/all"); };

  return (
    <div className="dd" ref={ref}>
      <button className="icon-round" title="Notifications" onClick={() => setOpen(!open)}>
        <Bell size={18} />
        {unread > 0 && (
          <span className="notif-badge" aria-label={`${unread} unread notifications`}>
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="dd-panel notif-panel">
          <div className="dd-head">
            <h4>Notifications {unread > 0 && <span className="count">{unread} new</span>}</h4>
            <button className="link-btn" onClick={markAllRead}>
              <CheckCheck size={14} style={{ verticalAlign: -3 }} /> Mark all read
            </button>
          </div>
          <div className="notif-list">
            {list.length === 0 && <div className="notif"><div className="n-body"><p>No notifications</p></div></div>}
            {list.map((n) => (
              <div key={n.id} className={`notif ${n.unread ? "unread" : ""}`} onClick={() => show(n)}>
                <span className={`mini-ico tone-${n.tone}`}><n.icon size={16} /></span>
                <div className="n-body">
                  <b>{n.title}</b>
                  <p>{n.text}</p>
                  <span><Clock size={11} /> {n.time}</span>
                </div>
                {n.unread && <i className="n-dot" />}
              </div>
            ))}
          </div>
          <div className="dd-foot">
            <button className="link-btn" onClick={clearNotifs}>Clear all</button>
            <button className="link-btn" onClick={() => { setOpen(false); nav("/notifications/all"); }}>View all notifications</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Profile dropdown ---------- */
function ProfileMenu({ onLogout }) {
  const admin = useSelector((s) => s.admin.admin);
  const name = admin?.name || "Admin";
  const ref = useRef(null);
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  useOutside(ref, () => setOpen(false));
  const go = (to) => { setOpen(false); nav(to); };

  return (
    <div className="dd" ref={ref}>
      <button className="user-btn" onClick={() => setOpen(!open)}>
        <div className="avatar"><User size={20} strokeWidth={2} /></div>
        <div className="who"><b>{name}</b><span>{admin?.role || "Admin"}</span></div>
        <ChevronDown size={16} style={{ transform: open ? "rotate(180deg)" : "none", transition: ".15s" }} />
      </button>
      {open && (
        <div className="dd-panel profile-panel">
          <div className="profile-top">
            <div className="avatar">{name.charAt(0).toUpperCase()}</div>
            <div><b>{name}</b><span>{admin?.email}</span></div>
          </div>
          <button className="dd-item" onClick={() => go("/team/users")}><User size={17} /> My Profile</button>
          <button className="dd-item" onClick={() => go("/change-password")}><KeyRound size={17} /> Change Password</button>
          <button className="dd-item" onClick={() => go("/team/users")}><Settings size={17} /> Account Settings</button>
          <div className="dd-sep" />
          <button className="dd-item danger" onClick={onLogout}><LogOut size={17} /> Logout</button>
        </div>
      )}
    </div>
  );
}

/* ---------- Sidebar dropdown group ---------- */
const groupHas = (item, pathname) => item.children.some((c) => pathname === c.to || pathname.startsWith(c.to + "/"));

function SidebarGroup({ item, close, open, onToggle }) {
  const { pathname } = useLocation();
  const nav = useNavigate();
  const inside = groupHas(item, pathname);
  const Icon = item.icon;
  return (
    <div className={`menu-group ${open ? "open" : ""}`}>
      <button className={`menu-item group-btn ${inside ? "active" : ""}`} onClick={onToggle} aria-expanded={open}>
        <Icon size={17} strokeWidth={1.8} /> <span>{item.label}</span>
        <ChevronDown size={15} className="chev" />
      </button>
      {open && (
        <div className="submenu">
          {item.children.map((c) => c.add ? (
            <button key={c.label} className="menu-item sub" onClick={() => { close(); nav(c.to, { state: c.state || { openNew: true } }); }}>
              <c.icon size={15} /> {c.label}
            </button>
          ) : (
            <NavLink key={c.label} to={c.to} end onClick={close} className={({ isActive }) => `menu-item sub ${isActive ? "active" : ""}`}>
              <c.icon size={15} /> {c.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Cancel (close page) + 3 dots menu shown on every page ---------- */
function PageActions() {
  const ref = useRef(null);
  const nav = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useOutside(ref, () => setOpen(false));
  if (!pathname.startsWith("/tracking")) return null;
  return (
    <div className="page-actions">
      <button className="icon-round" title="Cancel / close page" aria-label="Cancel"         onClick={() => (window.history.length > 1 ? nav(-1) : nav("/"))}>
        <X size={18} />
      </button>
    </div>
  );
}

export default function Layout() {
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const { pathname } = useLocation();
  // accordion: only one sidebar dropdown open at a time
  const [openGroup, setOpenGroup] = useState(() => menu.find((m) => m.children && groupHas(m, pathname))?.label ?? null);
  useEffect(() => {
    const g = menu.find((m) => m.children && groupHas(m, pathname));
    if (g) setOpenGroup(g.label);
  }, [pathname]);
  const title = pathname === "/notifications/all" ? "All Notifications" : (items.find((i) => pathname === i.to) || items.find((i) => i.to !== "/" && pathname.startsWith(i.to)))?.label || "Dashboard";

  const allVehicles = useVehicles();
  const counts = { alerts: buildVehicleAlerts(allVehicles).length };
  const dispatch = useDispatch();
  useEffect(() => { dispatch(fetchBranches()); loadMasters(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const logout = () => {
    dispatch(logoutAdmin());
    nav("/login", { replace: true });
  };

  const today = (() => {
    const d = new Date();
    const f = (o) => d.toLocaleDateString("en-GB", o);
    return `${f({ weekday: "short" })}, ${d.getDate()} ${f({ month: "short" })}, ${d.getFullYear()}`;
  })();

  return (
    <div className="app">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand-logo">
          <img src={logo} alt="Travel Rich" />
        </div>
        <nav className="menu">
          {menu.map((m) => m.children ? (
            <SidebarGroup key={m.label} item={m} close={() => setOpen(false)} open={openGroup === m.label}
              onToggle={() => setOpenGroup(openGroup === m.label ? null : m.label)} />
          ) : (
            <NavLink key={m.to} to={m.to} end={m.end} onClick={() => setOpen(false)}
              className={({ isActive }) => `menu-item ${isActive ? "active" : ""}`}>
              <m.icon size={17} strokeWidth={1.8} /> <span>{m.label}</span>
              {m.badgeKey && counts[m.badgeKey] > 0 && <b className="menu-badge">{counts[m.badgeKey] > 99 ? "99+" : counts[m.badgeKey]}</b>}
            </NavLink>
          ))}
        </nav>
        <div className="menu-foot">
          <button onClick={logout}><LogOut size={17} strokeWidth={1.8} /> Logout</button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="top-left">
            <button className="burger" onClick={() => setOpen(!open)}><Menu /></button>
            <h1>{title}</h1>
            <PageActions />
          </div>
          <div className="right">
            <GoogleSearch />
            <span className="date-chip"><CalendarDays size={16} /> {today}</span>
            <Notifications />
            <span className="top-divider" />
            <ProfileMenu onLogout={logout} />
          </div>
        </header>
        <main className="content"><Suspense fallback={<PageLoader />}><Outlet /></Suspense></main>
      </div>
    </div>
  );
}