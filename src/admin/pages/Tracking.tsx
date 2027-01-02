import SearchBar from "../../components/SearchBar";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "leaflet/dist/leaflet.css";
import { MapPin, Navigation, Gauge, Clock, UserRound, Car, RefreshCw, ExternalLink, Hash, Activity, Settings2, X, Route, CirclePause, ArrowLeft, Search, CalendarDays, History as HistoryIcon } from "lucide-react";
import { usePagination } from "../../components/Pagination";

/* ---- sample data ---- */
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

// demo: give each row a date (replace with the real date from your API)
const isoDay = (offset: number) => new Date(Date.now() - offset * 86400000).toISOString().slice(0, 10);
const seed = tracking.map((r) => ({ ...r, date: isoDay(r.id % 2 === 0 ? 1 : 0) }));


const isMoving = (r) => parseInt(r.speed, 10) > 0;

/* ───── car marker icon (replaces the green pin) ───── */
const carSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24"
  fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8"/>
  <path d="M7 14h.01"/><path d="M17 14h.01"/>
  <rect width="18" height="8" x="3" y="10" rx="2"/>
  <path d="M5 18v2"/><path d="M19 18v2"/>
</svg>`;

const makeCarIcon = (color) =>
  L.divIcon({
    className: "",
    html: `<div style="background:${color};width:42px;height:42px;border-radius:50%;
      display:flex;align-items:center;justify-content:center;
      border:3px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.45);">${carSvg}</div>`,
    iconSize: [42, 42],
    iconAnchor: [21, 21],
    popupAnchor: [0, -22],
  });

const movingIcon = makeCarIcon("#0f9d8a"); // teal  = moving
const stoppedIcon = makeCarIcon("#6b7280"); // gray = stopped

/* keeps the map centred on the car when its position changes */
function Recenter({ lat, lng }: any) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom());
  }, [lat, lng, map]);
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 150);
    return () => clearTimeout(t);
  }, [map]);
  return null;
}

export default function TrackingPage() {
  const [rows, setRows] = useState<any>(seed.map((r) => ({ ...r })));
  const [tab, setTab] = useState<any>(0);
  const [q, setQ] = useState<any>("");
  const [auto, setAuto] = useState<any>(true);
  const nav = useNavigate();
  const [params] = useSearchParams();

  // /tracking?vehicle=TS 09 UA 1234 -> open that vehicle's map page
  useEffect(() => {
    const m = seed.find((r) => r.vehicle === params.get("vehicle"));
    if (m) nav(`/tracking/${m.id}`, { replace: true });
  }, [params]); // eslint-disable-line

  // demo: nudges positions slightly. Replace with a real GPS API call.
  const refresh = () =>
    setRows((p) => p.map((r) => ({
      ...r,
      lat: +(r.lat + (Math.random() - 0.5) * 0.004).toFixed(5),
      lng: +(r.lng + (Math.random() - 0.5) * 0.004).toFixed(5),
      speed: `${Math.round(Math.random() * 70)} km/h`,
      updated: "just now",
    })));

  useEffect(() => {
    if (!auto) return;
    const t = setInterval(refresh, 10000);
    return () => clearInterval(t);
  }, [auto]);

  const tabs = [
    { label: "Live Vehicles", icon: Navigation, test: () => true },
    { label: "Moving", icon: Route, test: isMoving },
    { label: "Stopped", icon: CirclePause, test: (r) => !isMoving(r) },
  ];
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows.filter(tabs[tab].test).filter((r) => !t || JSON.stringify(r).toLowerCase().includes(t));
  }, [rows, tab, q]); // eslint-disable-line

  const { rows: pageRows, pager } = usePagination(list);

  return (
    <div className="zpage">
      <div className="zhead">
        <p>Live location of vehicles on the road. Click the car icon to see a vehicle on the map.</p>
        <div className="trk-head-r">
          <label className="track-auto"><input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} /> Auto refresh (10s)</label>
        </div>
      </div>

      <div className="zcard">
        <div className="ztabs">
          {tabs.map((t, i) => (
            <button key={t.label} className={tab === i ? "on" : ""} onClick={() => setTab(i)}>
              <t.icon size={16} />{t.label}<span className="ztab-count">{rows.filter(t.test).length}</span>
            </button>
          ))}
        </div>

        <div className="zbar">
          <div className="zbar-l" />
          <div className="zbar-r">
            <SearchBar value={q} onSearch={setQ} placeholder="Search tracking" onRefresh={refresh} />
          </div>
        </div>

        <div className="zscroll">
          <table className="ztable">
            <thead>
              <tr>
                <th className="idcol"><Hash size={15} />SL No</th>
                <th><Car size={15} />Vehicle</th>
                <th><UserRound size={15} />Driver</th>
                <th><MapPin size={15} />Current Location</th>
                <th><Gauge size={15} />Speed</th>
                <th><Activity size={15} />Status</th>
                <th><CalendarDays size={15} />Date</th>
                <th><Clock size={15} />Last Update</th>
                <th className="actcol"><Settings2 size={15} />Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((r) => (
                <tr key={r.id}>
                  <td className="idcol"><span className="zchip">{list.indexOf(r) + 1}</span></td>
                  <td className="prim"><b>{r.vehicle}</b></td>
                  <td>{r.driver}</td>
                  <td>{r.location}</td>
                  <td>{r.speed}</td>
                  <td className="zst"><span className={`zpill ${isMoving(r) ? "st-teal" : "st-gray"}`}>{isMoving(r) ? "Moving" : "Stopped"}</span></td>
                  <td>{r.date}</td>
                  <td>{r.updated}</td>
                  <td className="actcol">
                    <span className="zacts">
                      <button
                        className="trk"
                        onClick={() => nav(`/tracking/${r.id}`)}
                        title="Track on map"
                        aria-label="Track on map"
                        style={{ display: "inline-flex", alignItems: "center", gap: 6, width: "auto", padding: "0 10px" }}
                      >
                        <MapPin size={16} /> Track
                      </button>                    </span>
                  </td>
                </tr>
              ))}
              {!list.length && <tr><td className="zempty" colSpan={9}>No records found</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="zfoot">Total Count: <b>{list.length}</b></div>
        {pager}
      </div>

    </div>
  );
}

/* ---------- demo tracking history (replace with a real GPS history API) ---------- */
const buildHistory = (v: any, date: string) => {
  if (!v) return [];
  // deterministic pseudo-random so the same vehicle + date always gives the same rows
  let s = 0;
  for (const ch of `${v.vehicle}${date}`) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

  // chain of stops starting at the vehicle's own location, then other known places
  const pool = [v.location, ...seed.map((r) => r.location).filter((l) => l !== v.location)];
  let at = pool[0];

  return Array.from({ length: 12 }, (_, i) => {
    const speed = rnd() < 0.2 ? 0 : Math.round(15 + rnd() * 55);
    const km = speed === 0 ? 0 : +(speed * 0.5).toFixed(1); // 30-minute leg
    const mins = 6 * 60 + i * 30;
    const from = at;
    if (speed > 0) at = pool[1 + Math.floor(rnd() * (pool.length - 1))];
    return {
      id: i + 1,
      date,
      time: `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`,
      from,
      to: at,
      km,
      speed: `${speed} km/h`,
      moving: speed > 0,
    };
  });
};

// local-date helpers (toISOString shifts the day in timezones like IST)
const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fromIso = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

const normVehicle = (x: string) => String(x || "").toLowerCase().replace(/\s+/g, "");

/* ---------- full page map for one vehicle ---------- */
export function TrackingMapPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const base = seed.find((r) => String(r.id) === id);
  const [cur, setCur] = useState<any>(base ? { ...base } : null);
  const [auto, setAuto] = useState<any>(true);

  // search bar above the map: vehicle + date
  const today = toIso(new Date());
  const [qVehicle, setQVehicle] = useState<any>(base ? base.vehicle : "");
  const [dateDraft, setDateDraft] = useState<any>(today);
  const [date, setDate] = useState<any>(today); // applied after clicking Search
  const [searchErr, setSearchErr] = useState<any>("");

  // switching to another vehicle (same route, new :id) must reload its data
  useEffect(() => {
    const b = seed.find((r) => String(r.id) === id);
    setCur(b ? { ...b } : null);
    setQVehicle(b ? b.vehicle : "");
  }, [id]);

  const doSearch = () => {
    const m = seed.find((r) => normVehicle(r.vehicle) === normVehicle(qVehicle));
    if (!m) { setSearchErr("Vehicle not found"); return; }
    setSearchErr("");
    setDate(dateDraft || today);
    if (String(m.id) !== id) nav(`/tracking/${m.id}`);
  };

  const history = useMemo(() => buildHistory(base, date), [id, date]); // eslint-disable-line
  const { rows: histRows, pager: histPager } = usePagination(history);

  // demo: nudges position slightly. Replace with a real GPS API call.
  const refresh = () =>
    setCur((r) => r && ({
      ...r,
      lat: +(r.lat + (Math.random() - 0.5) * 0.004).toFixed(5),
      lng: +(r.lng + (Math.random() - 0.5) * 0.004).toFixed(5),
      speed: `${Math.round(Math.random() * 70)} km/h`,
      updated: "just now",
    }));
  useEffect(() => {
    if (!auto) return;
    const t = setInterval(refresh, 10000);
    return () => clearInterval(t);
  }, [auto]);

  if (!cur) {
    return <div className="zcard vf-empty">Vehicle not found. <button className="zbtn" onClick={() => nav("/tracking")}>Back to Tracking</button></div>;
  }

  const details = [
    [Car, "Vehicle", cur.vehicle], [UserRound, "Driver", cur.driver], [MapPin, "Location", cur.location],
    [Gauge, "Speed", cur.speed], [Activity, "Status", isMoving(cur) ? "Moving" : "Stopped"], [Clock, "Last Update", cur.updated],
  ];

  return (
    <div className="zpage">
      <div className="vf-top">
        <button type="button" className="zbtn ghost" onClick={() => nav("/tracking")}><ArrowLeft size={15} /> Back</button>
        <div>
          <h2>Track {cur.vehicle}</h2>
          <p>{cur.driver} · {cur.lat}, {cur.lng}</p>
        </div>
        <div className="trk-head-r vf-manage">
          <label className="track-auto"><input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} /> Auto refresh (10s)</label>
          <button className="zbtn ghost" onClick={refresh} title="Refresh" aria-label="Refresh"><RefreshCw size={14} /></button>
          <a className="zbtn" href={`https://www.google.com/maps?q=${cur.lat},${cur.lng}`} target="_blank" rel="noreferrer"><Navigation size={14} /> Open in Google Maps <ExternalLink size={12} /></a>
        </div>
      </div>

      <div className="trk-cards">
        {details.map(([Icon, label, val]) => (
          <div className="trk-card" key={label}>
            <span className="mini-ico tone-blue"><Icon size={15} /></span>
            <div><small>{label}</small><b>{val}</b></div>
          </div>
        ))}
      </div>

      <style>{`
        .trk-datepick .react-datepicker-wrapper{width:190px}
        .trk-datepick .react-datepicker__input-container input{height:38px;width:100%;border:1px solid #d6dbe6;border-radius:6px;padding:0 38px 0 12px;font-size:14px;box-sizing:border-box}
        .trk-datepick .react-datepicker__calendar-icon{position:absolute;right:0;top:0;height:38px;width:36px;padding:0 10px;display:flex;align-items:center;justify-content:center;color:#0f2557;cursor:pointer;box-sizing:border-box}
        .trk-datepick .react-datepicker__input-container{position:relative}
      `}</style>

      {/* Search: vehicle + date (above the map) */}
      <div className="zcard" style={{ padding: 12, marginBottom: 12 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ position: "relative" }}>
            <input
              list="trk-vehicles"
              value={qVehicle}
              aria-invalid={!!searchErr}
              onChange={(e) => { setQVehicle(e.target.value); setSearchErr(""); }}
              onKeyDown={(e) => e.key === "Enter" && doSearch()}
              placeholder="Search vehicle"
              style={{ height: 38, width: 240, border: "1px solid #d6dbe6", borderRadius: 6, padding: "0 12px", fontSize: 14 }}
            />
            <datalist id="trk-vehicles">
              {seed.map((r) => <option key={r.id} value={r.vehicle} />)}
            </datalist>
          </div>
          <div className="trk-datepick">
            <DatePicker
              selected={dateDraft ? fromIso(dateDraft) : null}
              onChange={(d: Date | null) => setDateDraft(d ? toIso(d) : "")}
              maxDate={new Date()}
              dateFormat="dd-MM-yyyy"
              placeholderText="Select date"
              showIcon
              toggleCalendarOnIconClick
              icon={<CalendarDays size={16} />}
            />
          </div>
          <button className="zbtn" onClick={doSearch}><Search size={14} /> Search</button>
          {searchErr && <small className="zerr" role="alert" style={{ flexBasis: "100%" }}>{searchErr}</small>}
        </div>
      </div>

      <div className="zcard trk-mapwrap">
        {/* Leaflet map with car marker (replaces the old iframe) */}
        <div style={{ height: "calc(100vh - 340px)", minHeight: 420, width: "100%" }}>
          <MapContainer
            center={[cur.lat, cur.lng]}
            zoom={15}
            scrollWheelZoom
            style={{ height: "100%", width: "100%", borderRadius: 10 }}
          >
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Recenter lat={cur.lat} lng={cur.lng} />
            <Marker position={[cur.lat, cur.lng]} icon={isMoving(cur) ? movingIcon : stoppedIcon}>
              <Popup>
                <b>{cur.vehicle}</b><br />
                {cur.driver}<br />
                {cur.location}<br />
                Speed: {cur.speed}
              </Popup>
            </Marker>
          </MapContainer>
        </div>
      </div>

      {/* Tracking history (below the map) */}
      <div className="zcard" style={{ marginTop: 16 }}>
        <div className="zbar">
          <div className="zbar-l">
            <b style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <HistoryIcon size={16} /> Tracking History · {cur.vehicle} · {date}
            </b>
          </div>
        </div>
        <div className="zscroll">
          <table className="ztable">
            <thead>
              <tr>
                <th className="idcol"><Hash size={15} />S.No</th>
                <th><CalendarDays size={15} />Date</th>
                <th><Clock size={15} />Time</th>
                <th><MapPin size={15} />From</th>
                <th><MapPin size={15} />To</th>
                <th><Route size={15} />Km</th>
                <th><Gauge size={15} />Speed</th>
                <th><Activity size={15} />Status</th>
              </tr>
            </thead>
            <tbody>
              {histRows.map((h) => (
                <tr key={h.id}>
                  <td className="idcol">{h.id}</td>
                  <td>{h.date}</td>
                  <td>{h.time}</td>
                  <td>{h.from}</td>
                  <td>{h.to}</td>
                  <td>{h.km}</td>
                  <td>{h.speed}</td>
                  <td className="zst"><span className={`zpill ${h.moving ? "st-teal" : "st-gray"}`}>{h.moving ? "Moving" : "Stopped"}</span></td>
                </tr>
              ))}
              {!history.length && <tr><td className="zempty" colSpan={8}>No history found</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="zfoot">Total Count: <b>{history.length}</b></div>
        {histPager}
      </div>
    </div>
  );
}