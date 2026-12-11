import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { X, Link2 } from "lucide-react";
import { toast } from "./Toast.jsx";
import SearchSelect from "./SearchSelect.jsx";
import DateField from "./DateField.jsx";
import { fetchDrivers } from "../redux/driversSlice.js";
import { useVehicles } from "../vehicleStore.js";
import { useStore } from "../masterStore.js";
import { driverAssignStore } from "../teamStore.js";

const today = () => new Date().toISOString().slice(0, 10);

/* Assign a Vehicle popup – opened from Vehicles sidebar → Assign Vehicle, and from Manage Vehicles → Actions → Assign a vehicle (vehicle pre-selected). */
export default function AssignVehicleModal({ vehicle, edit, onClose }) {
  const dispatch = useDispatch();
  const { list: drivers } = useSelector((s) => s.drivers);
  const vehicles = useVehicles();
  const assigns = useStore(driverAssignStore);
  const [f, setF] = useState({ vehicle: edit?.vehicleNo || vehicle?.regNo || "", driver: edit?.driver || "", from: edit?.from || today(), notes: edit?.notes || "" });
  const [err, setErr] = useState({});
  const set = (k, v) => { setF((p) => ({ ...p, [k]: v })); setErr((p) => ({ ...p, [k]: "" })); };

  useEffect(() => { if (!drivers.length) dispatch(fetchDrivers()); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const h = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [onClose]);

  const driverNames = drivers.filter((d) => d.status !== "Inactive").map((d) => d.name);
  const active = assigns.filter((a) => a.status === "Active");

  const submit = (e) => {
    e.preventDefault();
    const v = vehicles.find((x) => x.regNo === f.vehicle);
    const dr = drivers.find((x) => x.name === f.driver);
    const takenBy = v && active.find((a) => a.vehicleId === v.id && a.id !== edit?.id && a.driver !== f.driver);
    const er = {
      vehicle: !v ? "Vehicle is required" : takenBy ? `Already assigned to ${takenBy.driver}` : "",
      driver: !dr ? "Driver is required" : "",
      from: !f.from ? "Assign date is required" : "",
    };
    setErr(er);
    if (Object.values(er).some(Boolean)) return;
    const rec = { driverId: dr.id, driver: dr.name, empId: dr.empId || "", mobile: dr.mobileNumber || "", vehicleId: v.id, vehicleNo: v.regNo, vehicleType: v.type || "", from: f.from, notes: f.notes.trim() };
    if (edit) {
      driverAssignStore.set((s) => s.map((a) => (a.id === edit.id ? { ...a, ...rec } : a)));
      toast.success("Assignment updated");
      onClose();
      return;
    }
    driverAssignStore.set((s) => {
      const n = Math.max(0, ...s.map((a) => Number(String(a.id).slice(3)) || 0)) + 1;
      return [
        ...s.map((a) => (a.status === "Active" && String(a.driverId) === String(dr.id) ? { ...a, status: "Ended", to: f.from } : a)),
        { id: `DA-${n}`, driverId: dr.id, driver: dr.name, empId: dr.empId || "", mobile: dr.mobileNumber || "", vehicleId: v.id, company: "", vehicleNo: v.regNo, vehicleType: v.type || "", from: f.from, notes: f.notes.trim(), status: "Active" },
      ];
    });
    toast.success(`${v.regNo} assigned to ${dr.name}`);
    onClose();
  };
  const e1 = (k) => err[k] && <small role="alert" style={{ color: "#e0314b", display: "block", marginTop: 4 }}>{err[k]}</small>;

  return (
    <div className="zpage">
      <div className="zscrim" onClick={onClose} />
      <form className="zdrawer" onSubmit={submit} noValidate role="dialog" aria-modal="true" aria-label="Assign a vehicle">
        <div className="zdh"><b>{edit ? "Edit Assignment" : "Assign a Vehicle"}</b><button type="button" className="zx" onClick={onClose} aria-label="Close"><X size={18} /></button></div>
        <div className="zdb">
          <div className="zf"><label htmlFor="av_vehicle">Vehicle<span className="zreq">*</span></label>
            <SearchSelect id="av_vehicle" value={f.vehicle} options={vehicles.map((v) => v.regNo)} placeholder="Select vehicle" onChange={(v) => set("vehicle", v)} />{e1("vehicle")}</div>
          <div className="zf"><label htmlFor="av_driver">Driver<span className="zreq">*</span></label>
            <SearchSelect id="av_driver" value={f.driver} options={driverNames} placeholder="Select driver" onChange={(v) => set("driver", v)} />{e1("driver")}</div>
          <div className="zf"><label htmlFor="av_from">Assign Date<span className="zreq">*</span></label>
            <DateField id="av_from" value={f.from} onChange={(v) => set("from", v)} />{e1("from")}</div>
          <div className="zf"><label htmlFor="av_notes">Notes</label>
            <textarea id="av_notes" rows={3} value={f.notes} maxLength={250} placeholder="Optional notes" onChange={(e) => set("notes", e.target.value)} /></div>
        </div>
        <div className="zdf">
          <button className="zbtn" type="submit"><Link2 size={15} /> {edit ? "Update Assignment" : "Assign Vehicle"}</button>
          <button type="button" className="zbtn ghost" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
