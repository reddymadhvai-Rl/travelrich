import { byId } from "../../utils/helpers";
import { useEffect, useMemo, useState } from "react";
import { toast } from "../../components/Toast";
import { useLocation, useNavigate } from "react-router-dom";
import { MapPin, Plus, Pencil, Eye, Trash2, Search, X, Check, Car, CircleCheck, CalendarClock, Wrench, FileWarning } from "lucide-react";
import ConfirmDialog from "../components/Modal/ConfirmDialog";
import { usePagination } from "../../components/Pagination";
import SearchBar from "../../components/SearchBar";
import { applyFilters, countFilters } from "../../components/FilterPanel";
import AssignVehicleModal from "../components/Modal/AssignVehicleModal";
import { useVehicles, removeVehicle, docState, VEHICLE_STATUS } from "../../redux/stores/vehicleStore";
import { apiError } from "../../redux/api/masterApi";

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



export default function VehiclesList() {
  const vehicles = useVehicles();
  const nav = useNavigate();
  const location = useLocation();
  const [tab, setTab] = useState<any>(0);
  const [q, setQ] = useState<any>("");
  const [showFilters, setShowFilters] = useState<any>(false);
  const [fv, setFv] = useState<any>({});
  const [fMode, setFMode] = useState<any>("all");

  const [assign, setAssign] = useState<any>(null); // { vehicle? } – Assign a Vehicle popup
  useEffect(() => { // sidebar → Vehicles → Assign Vehicle
    if (location.state?.openAssign) { setAssign({}); nav(location.pathname, { replace: true, state: null }); }
  }, [location.state]); // eslint-disable-line react-hooks/exhaustive-deps

  const flash = (m) => toast.success(m);

  const tabs = [
    { label: "All Vehicles", icon: Car, test: () => true },
    { label: "Available", icon: CircleCheck, test: (v) => v.status === "Available" },
    { label: "Booked", icon: CalendarClock, test: (v) => v.status === "Booked" },
    { label: "Under Maintenance", icon: Wrench, test: (v) => v.status === "Under Maintenance" },
    { label: "Documents Expired", icon: FileWarning, test: (v) => docState(v).expired.length > 0 },
  ];

  /* only a Status filter (inline dropdown, no filter-panel icon) */
  const filterDefs = [{ key: "status", label: "Status", kind: "select", options: VEHICLE_STATUS }];
  const activeFilters = countFilters(filterDefs, fv);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return applyFilters(vehicles.filter(tabs[tab].test), filterDefs, fv, fMode)
      .filter((v) => !t || JSON.stringify(v).toLowerCase().includes(t)).sort(byId); // eslint-disable-line
  }, [vehicles, tab, q, fv, fMode]); // eslint-disable-line

  const { rows: pageRows, pager } = usePagination(list);
  const [confirm, setConfirm] = useState<any>(null);
  const remove = (v) => setConfirm({
    tone: "danger", title: "Delete vehicle?", message: `${v.regNo} will be permanently removed. This action cannot be undone.`,
    confirmLabel: "Yes, delete",
    run: async () => {
      try { const r: any = await removeVehicle(v.id); flash(r?.message || "Vehicle deleted"); }
      catch (e) { toast.error(apiError(e, "Could not delete the vehicle")); }
    },
  });

  return (
    <div className="zpage">
      <div className="zhead">
        <p>Manage your fleet. Use the View action to see a vehicle's details, drivers, bookings, expenses, payments and tracking.</p>
        <button className="zbtn" onClick={() => nav("/vehicles/new")}><Plus size={15} /> Add Vehicle</button>
      </div>

      <div className="zcard">
        <div className="ztabs">
          {tabs.map((t, i) => (
            <button key={t.label} className={tab === i ? "on" : ""} onClick={() => setTab(i)}>
              <t.icon size={16} />{t.label}
              <span style={{ marginLeft: 6, opacity: 0.7 }}>({vehicles.filter(t.test).length})</span>
            </button>
          ))}
        </div>

        <div className="zbar">
          <div className="zbar-l" />
          <div className="zbar-r">
            <SearchBar value={q} onSearch={setQ} placeholder="Search vehicles" defs={filterDefs} fv={fv} onFv={setFv} mode={fMode} onMode={setFMode} />
          </div>
        </div>


        <div className="zscroll zscroll-fit">
          <table className="ztable mcards">
            <thead>
              <tr>
                <th>SL No</th>
                <th>Vehicle Number</th><th>Vehicle Make </th><th>Vehicle Model</th>
                <th>Vehicle Type</th><th>Seating Capacity (P+D)</th><th>Status</th>
                <th className="actcol">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((v) => {
                return (
                  <tr key={v.id}>
                    <td data-label="SL No">{list.indexOf(v) + 1}</td>
                    <td data-label="Vehicle Number" className="prim">{v.regNo}</td>
                    <td data-label="Vehicle Make">{v.make || <span className="zmuted">N/A</span>}</td>
                    <td data-label="Vehicle Model">{v.model || <span className="zmuted">N/A</span>}</td>
                    <td data-label="Vehicle Type">{v.type || <span className="zmuted">N/A</span>}</td>
                    <td data-label="Seating (P+D)">{v.seats || <span className="zmuted">N/A</span>}</td>
                    <td data-label="Status" className="zst">{v.status === "Inactive"
                      ? <span className="zpill st-gray">In-active</span>
                      : <span className="zpill st-teal">Active</span>}</td>
                    <td className="actcol" data-label="Actions">
                      <span className="zacts">
                        <button onClick={() => { const t = tracking.find((x) => x.vehicle.replace(/\s+/g, "") === String(v.regNo).replace(/\s+/g, "")); nav(t ? `/tracking/${t.id}` : "/tracking"); }} title="Location" aria-label="Location"><MapPin size={16} /></button>
                        <button onClick={() => nav(`/vehicles/${v.id}`)} title="View" aria-label="View"><Eye size={16} /></button>
                        <button onClick={() => nav(`/vehicles/${v.id}/edit`)} title="Edit" aria-label="Edit"><Pencil size={16} /></button>
                        <button className="del" onClick={() => remove(v)} title="Delete" aria-label="Delete"><Trash2 size={16} /></button>
                      </span>
                    </td>
                  </tr>
                );
              })}
              {!list.length && <tr><td className="zempty" colSpan={7}>No vehicles found</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="zfoot">Total Count: <b>{list.length}</b></div>
        {pager}
      </div>

      {assign && <AssignVehicleModal vehicle={assign.vehicle} onClose={() => setAssign(null)} />}
      <ConfirmDialog cfg={confirm} onClose={() => setConfirm(null)} />
    </div>
  );
}