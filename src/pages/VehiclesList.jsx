import { useEffect, useMemo, useState } from "react";
import { toast } from "../components/Toast.jsx";
import { useLocation, useNavigate } from "react-router-dom";
import { MapPin, MoreHorizontal, Ban, Plus, Pencil, Eye, Trash2, Search, X, Check, Car, CircleCheck, CalendarClock, Wrench, FileWarning } from "lucide-react";
import { Menu, ConfirmDialog } from "../components/DataPage.jsx";
import { tracking } from "../data.js";
import { usePagination } from "../components/Pagination.jsx";
import SearchBar from "../components/SearchBar.jsx";
import { applyFilters, countFilters } from "../components/FilterPanel.jsx";
import AssignVehicleModal from "../components/AssignVehicleModal.jsx";
import { useVehicles, deleteVehicle, updateVehicle, docState, showDate } from "../vehicleStore.js";

export default function VehiclesList() {
  const vehicles = useVehicles();
  const nav = useNavigate();
  const location = useLocation();
  const [tab, setTab] = useState(0);
  const [q, setQ] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [fv, setFv] = useState({});
  const [fMode, setFMode] = useState("all");

  const [assign, setAssign] = useState(null); // { vehicle? } – Assign a Vehicle popup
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

  const FILTERS = [
    ["type", "Type"], ["make", "Make"], ["fuel", "Fuel"], ["ownership", "Ownership"], ["branch", "Branch"], ["status", "Status", true],
  ];
  const optionsOf = (k) => [...new Set(vehicles.map((v) => v[k]).filter(Boolean))].map(String);
  const filterDefs = FILTERS.map(([k, label]) => ({ key: k, label, kind: "select", options: optionsOf(k) }));
  const activeFilters = countFilters(filterDefs, fv);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return applyFilters(vehicles.filter(tabs[tab].test), filterDefs, fv, fMode)
      .filter((v) => !t || JSON.stringify(v).toLowerCase().includes(t)); // eslint-disable-line
  }, [vehicles, tab, q, fv, fMode]); // eslint-disable-line

  const { rows: pageRows, pager } = usePagination(list);
  const [confirm, setConfirm] = useState(null);
  const cancelVehicle = (v) => {
    if (v.status === "Inactive") return;
    setConfirm({
      tone: "warn", title: "Cancel vehicle?", message: `${v.regNo} will be set to Inactive. You can change the status again from Edit.`,
      confirmLabel: "Yes, cancel",
      run: () => { updateVehicle(v.id, { status: "Inactive" }); flash("Vehicle cancelled (Inactive)"); },
    });
  };
  const remove = (v) => setConfirm({
    tone: "danger", title: "Delete vehicle?", message: `${v.regNo} will be permanently removed. This action cannot be undone.`,
    confirmLabel: "Yes, delete",
    run: () => { deleteVehicle(v.id); flash("Vehicle deleted"); },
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
          <table className="ztable">
            <thead>
              <tr>
                <th>Vehicle Number</th><th>Vehicle Make </th><th>Vehicle Model</th>
                <th>Vehicle Type</th><th>Seating Capacity (P+D)</th>
                <th className="actcol">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((v) => {
                return (
                  <tr key={v.id}>
                    <td className="prim">{v.regNo}</td>
                    <td>{v.make || <span className="zmuted">N/A</span>}</td>
                    <td>{v.model || <span className="zmuted">N/A</span>}</td>
                    <td>{v.type || <span className="zmuted">N/A</span>}</td>
                    <td>{v.seats || <span className="zmuted">N/A</span>}</td>
                    <td className="actcol">
                      <span className="zacts">
                        <button onClick={() => { const t = tracking.find((x) => x.vehicle.replace(/\s+/g, "") === String(v.regNo).replace(/\s+/g, "")); nav(t ? `/tracking/${t.id}` : "/tracking"); }} title="Location" aria-label="Location"><MapPin size={16} /></button>
                        <button onClick={() => nav(`/vehicles/${v.id}/edit`)} title="Edit" aria-label="Edit"><Pencil size={16} /></button>
                        <button className="del" onClick={() => remove(v)} title="Delete" aria-label="Delete"><Trash2 size={16} /></button>
                        <Menu align="right" fixed trigger={() => <button title="More" aria-label="More"><MoreHorizontal size={16} /></button>}>
                          <button onClick={() => nav(`/vehicles/${v.id}`)}><Eye size={15} /> View</button>
                          <button disabled={v.status === "Inactive"} onClick={() => cancelVehicle(v)}><Ban size={15} /> Cancel</button>
                        </Menu>
                      </span>
                    </td>
                  </tr>
                );
              })}
              {!list.length && <tr><td className="zempty" colSpan={6}>No vehicles found</td></tr>}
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