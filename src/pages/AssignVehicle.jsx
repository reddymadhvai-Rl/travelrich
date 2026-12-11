import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, Car, UserRound, Phone, IdCard, Link2 } from "lucide-react";
import PageLoader from "../components/PageLoader.jsx";
import { toast } from "../components/Toast.jsx";
import { fetchDrivers } from "../redux/driversSlice.js";
import { useVehicles } from "../vehicleStore.js";
import { useStore } from "../masterStore.js";
import { driverAssignStore } from "../teamStore.js";

const today = () => new Date().toISOString().slice(0, 10);

/* Drivers → row ⋯ menu → Assign Vehicle   (route: /drivers/:id/assign-vehicle) */
export default function AssignVehicle() {
  const { id } = useParams();
  const nav = useNavigate();
  const dispatch = useDispatch();
  const { list: rows, loading } = useSelector((s) => s.drivers);
  const vehicles = useVehicles();
  const assigns = useStore(driverAssignStore);
  const [vehicleId, setVehicleId] = useState("");
  const [from, setFrom] = useState(today());
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  useEffect(() => { if (!rows.length) dispatch(fetchDrivers()); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const d = rows.find((r) => String(r.id) === id);
  const current = assigns.find((a) => String(a.driverId) === id && a.status === "Active");
  const takenBy = (vid) => assigns.find((a) => a.vehicleId === vid && a.status === "Active" && String(a.driverId) !== id);

  if (!d) return loading || !rows.length ? <PageLoader /> : <div className="zpage"><p>Driver not found.</p></div>;

  const save = (e) => {
    e.preventDefault();
    if (!vehicleId) return setError("Select a vehicle");
    if (!from) return setError("Select the assign date");
    const v = vehicles.find((x) => x.id === vehicleId);
    driverAssignStore.set((s) => [
      ...s.map((a) => (String(a.driverId) === id && a.status === "Active" ? { ...a, status: "Ended", to: from } : a)),
      { id: `DA-${s.length + 1}`, driverId: d.id, driver: d.name, vehicleId, vehicleNo: v.regNo, from, notes, status: "Active" },
    ]);
    toast.success(`${v.regNo} assigned to ${d.name}`);
    nav("/drivers");
  };
  const unassign = () => {
    driverAssignStore.set((s) => s.map((a) => (a === current ? { ...a, status: "Ended", to: today() } : a)));
    toast.success("Vehicle unassigned");
  };

  return (
    <div className="zpage">
      <div className="zhead">
        <p>Assign a vehicle to <b>{d.name}</b></p>
        <div className="zhead-r"><button className="zbtn ghost" onClick={() => nav("/drivers")}><ArrowLeft size={15} /> Manage Drivers</button></div>
      </div>
      <div className="zcard" style={{ padding: 20, maxWidth: 720 }}>
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap", marginBottom: 18, color: "#5b6483" }}>
          <span><UserRound size={14} style={{ verticalAlign: -2 }} /> {d.name}</span>
          <span><Phone size={14} style={{ verticalAlign: -2 }} /> {d.mobileNumber || "—"}</span>
          <span><IdCard size={14} style={{ verticalAlign: -2 }} /> {d.dlNumber || "—"}</span>
        </div>
        {current && (
          <div style={{ background: "#eef6ff", border: "1px solid #cfe0ff", borderRadius: 6, padding: "10px 14px", marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span><Car size={15} style={{ verticalAlign: -3 }} /> Currently assigned: <b>{current.vehicleNo}</b> (since {current.from})</span>
            <button type="button" className="zbtn ghost" style={{ padding: "6px 14px", fontSize: 13 }} onClick={unassign}>Unassign</button>
          </div>
        )}
        <form onSubmit={save} noValidate style={{ display: "grid", gap: 14 }}>
          <label style={{ display: "grid", gap: 6, fontWeight: 600 }}>Vehicle <span style={{ color: "#c0392b" }}>*</span>
            <select value={vehicleId} onChange={(e) => { setVehicleId(e.target.value); setError(""); }}
              style={{ padding: "10px 12px", border: "1px solid #cfd5e3", borderRadius: 6, background: "#fff", font: "inherit", fontWeight: 400 }}>
              <option value="">Select vehicle</option>
              {vehicles.map((v) => {
                const t = takenBy(v.id);
                return <option key={v.id} value={v.id}>{v.regNo} – {v.type}{t ? ` (assigned to ${t.driver})` : ""}</option>;
              })}
            </select>
          </label>
          {vehicleId && takenBy(vehicleId) && <small style={{ color: "#b26a00" }}>This vehicle is already assigned to {takenBy(vehicleId).driver}; saving will add this driver as well.</small>}
          <label style={{ display: "grid", gap: 6, fontWeight: 600 }}>Assign From
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)}
              style={{ padding: "10px 12px", border: "1px solid #cfd5e3", borderRadius: 6, font: "inherit", fontWeight: 400, maxWidth: 220 }} />
          </label>
          <label style={{ display: "grid", gap: 6, fontWeight: 600 }}>Notes
            <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional"
              style={{ padding: "10px 12px", border: "1px solid #cfd5e3", borderRadius: 6, font: "inherit", fontWeight: 400 }} />
          </label>
          {error && <small role="alert" style={{ color: "#c0392b" }}>{error}</small>}
          <div style={{ display: "flex", gap: 10 }}>
            <button className="zbtn" type="submit"><Link2 size={15} /> Assign Vehicle</button>
            <button className="zbtn ghost" type="button" onClick={() => nav("/drivers")}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
