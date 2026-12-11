import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Car, UserRound } from "lucide-react";
import EntryForm from "../components/EntryForm.jsx";
import { fetchDrivers } from "../redux/driversSlice.js";
import { useVehicles } from "../vehicleStore.js";
import { useStore } from "../masterStore.js";
import { driverAssignStore } from "../teamStore.js";

const today = () => new Date().toISOString().slice(0, 10);

/* Sidebar → Vehicles → Assign Vehicle  (/vehicles/assign)
   Manage Vehicles → Actions → Assign a vehicle  (/vehicles/:id/assign, vehicle pre-selected) */
export default function AssignVehicleForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const dispatch = useDispatch();
  const { list: drivers } = useSelector((s) => s.drivers);
  const vehicles = useVehicles();
  const assigns = useStore(driverAssignStore);

  useEffect(() => { if (!drivers.length) dispatch(fetchDrivers()); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const preset = id ? vehicles.find((v) => String(v.id) === id) : null;
  const driverNames = drivers.filter((d) => d.status !== "Inactive").map((d) => d.name);
  const active = assigns.filter((a) => a.status === "Active");

  const sections = [{
    icon: Car, title: "Assign a Vehicle", fields: [
      { key: "vehicle", label: "Vehicle", type: "search", required: true, options: vehicles.map((v) => v.regNo), placeholder: "Select vehicle" },
      { key: "driver", label: "Driver", type: "search", required: true, options: driverNames, placeholder: "Select driver" },
      { key: "from", label: "Assign Date", type: "date", required: true },
      { key: "notes", label: "Notes", type: "textarea", rows: 3, placeholder: "Optional notes", span: 2 },
    ],
  }];
  const initial = { vehicle: preset?.regNo || "", driver: "", from: today(), notes: "" };

  const validate = (f) => {
    const v = vehicles.find((x) => x.regNo === f.vehicle);
    const takenBy = v && active.find((a) => a.vehicleId === v.id && a.driver !== f.driver);
    return {
      vehicle: !f.vehicle ? "Vehicle is required" : !v ? "Select a valid vehicle" : takenBy ? `Already assigned to ${takenBy.driver}` : "",
      driver: !f.driver ? "Driver is required" : !driverNames.includes(f.driver) ? "Select a valid driver" : "",
      from: !f.from ? "Assign date is required" : "",
    };
  };

  const onSubmit = (d) => {
    const v = vehicles.find((x) => x.regNo === d.vehicle);
    const dr = drivers.find((x) => x.name === d.driver);
    driverAssignStore.set((s) => {
      const n = Math.max(0, ...s.map((a) => Number(String(a.id).slice(3)) || 0)) + 1;
      return [
        ...s.map((a) => (a.status === "Active" && String(a.driverId) === String(dr.id) ? { ...a, status: "Ended", to: d.from } : a)),
        { id: `DA-${n}`, driverId: dr.id, driver: dr.name, empId: dr.empId || "", mobile: dr.mobileNumber || "", vehicleId: v.id, company: "", vehicleNo: v.regNo, vehicleType: v.type || "", from: d.from, notes: d.notes || "", status: "Active" },
      ];
    });
    nav("/vehicles", { state: { toast: `${v.regNo} assigned to ${dr.name}` } });
  };

  return (
    <EntryForm
      key={preset?.id ?? "new"}
      title="Assign a Vehicle" idLine="Choose a vehicle and the driver it is assigned to"
      listPath="/vehicles" manageLabel="Manage Vehicles" saveLabel="Assign Vehicle"
      sections={sections} initial={initial} validate={validate} onSubmit={onSubmit}
    />
  );
}
