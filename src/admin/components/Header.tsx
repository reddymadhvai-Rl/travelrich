import { useMemo, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Car, UserRound, CalendarCheck, KeyRound, LogOut, Menu, Search, Bell, CalendarDays, X,
  ChevronDown, User, Settings, Globe, Clock, CheckCheck,
} from "lucide-react";
import { useAppSelector } from "../../redux/hooks";
import { useVehicles } from "../../redux/stores/vehicleStore";
import { useStore } from "../../redux/stores/masterStore";
import { notifStore, markRead, markAllRead, clearNotifs } from "../../redux/stores/notificationStore";
import "../../assets/styles/notify.css";
import { addDays, fmtDate } from "../../utils/helpers";
import { items } from "./Sidebar";
import useOutside from "../../customHooks/useOutside";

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




/* ---------- Google-style search bar ---------- */
function GoogleSearch() {
  const vehicles = useVehicles();
  const nav = useNavigate();
  const ref = useRef<any>(null);
  const [q, setQ] = useState<any>("");
  const [focus, setFocus] = useState<any>(false);
  const [idx, setIdx] = useState<any>(-1);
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

  const rows: any[] = q.trim() ? [...results, { web: true }] : [];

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
  const ref = useRef<any>(null);
  const [open, setOpen] = useState<any>(false);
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
function ProfileMenu({ onLogout }: any) {
  const admin = useAppSelector((s) => s.admin.admin);
  const name = admin?.name || "Admin";
  const ref = useRef<any>(null);
  const nav = useNavigate();
  const [open, setOpen] = useState<any>(false);
  useOutside(ref, () => setOpen(false));
  const go = (to) => { setOpen(false); nav(to); };

  return (
    <div className="dd" ref={ref}>
      <button className="user-btn" onClick={() => setOpen(!open)}>
        <div className="avatar"><User size={20} strokeWidth={2} /></div>
        <div className="who"><b>{name}</b><span>{admin?.role?.roleName || admin?.designation?.name || "Admin"}</span></div>
        <ChevronDown size={16} style={{ transform: open ? "rotate(180deg)" : "none", transition: ".15s" }} />
      </button>
      {open && (
        <div className="dd-panel profile-panel">
          <div className="profile-top">
            <div className="avatar">{name.charAt(0).toUpperCase()}</div>
            <div><b>{name}</b><span>{admin?.email || admin?.mobile}</span></div>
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


/* ---------- Cancel (close page) + 3 dots menu shown on every page ---------- */
function PageActions() {
  const ref = useRef<any>(null);
  const nav = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState<any>(false);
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


export default function Header({ title, onMenuClick, onLogout }: any) {
  const today = (() => {
    const d = new Date();
    const f = (o) => d.toLocaleDateString("en-GB", o);
    return `${f({ weekday: "short" })}, ${d.getDate()} ${f({ month: "short" })}, ${d.getFullYear()}`;
  })();

  return (
    <header className="topbar">
      <div className="top-left">
        <button className="burger" onClick={onMenuClick}><Menu /></button>
        <h1>{title}</h1>
        <PageActions />
      </div>
      <div className="right">
        <GoogleSearch />
        <span className="date-chip"><CalendarDays size={16} /> {today}</span>
        <Notifications />
        <span className="top-divider" />
        <ProfileMenu onLogout={onLogout} />
      </div>
    </header>
  );
}
