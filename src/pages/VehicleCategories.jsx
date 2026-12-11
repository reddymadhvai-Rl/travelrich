import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Layers, FileText, Activity } from "lucide-react";
import DataPage from "../components/DataPage.jsx";
import { toast } from "../components/Toast.jsx";
import { vText, vMaxLen, vOneOf, vUnique } from "../utils/validation.js";
import { fetchVehicleCategories, createVehicleCategory, updateVehicleCategory, deleteVehicleCategory } from "../redux/vehicleCategoriesSlice.js";

const msgOf = (m, fallback) => (typeof m === "string" ? m : fallback);

/* Vehicle Category – same layout as States / Branches (DataPage); data comes from redux/vehicleCategoriesSlice.js.
   API: /admin/vehicleCategory/list | create | update/:id | delete/:id */
export default function VehicleCategoriesPage() {
  const dispatch = useDispatch();
  const { list: rows, loading, saving } = useSelector((s) => s.vehicleCategories);
  const [busyId, setBusyId] = useState(null); // row currently being deleted / toggled

  const load = () => dispatch(fetchVehicleCategories()).unwrap().catch((m) => toast.error(msgOf(m, "Could not load vehicle categories")));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const run = async (thunk, okMsg, failMsg, rowId = null) => {
    setBusyId(rowId);
    try {
      const res = await dispatch(thunk).unwrap();
      toast.success(res?.message || okMsg);
      await load();
      return true;
    } catch (m) { toast.error(msgOf(m, failMsg)); return false; } finally { setBusyId(null); }
  };

  const toBody = (d) => ({ name: d.name, description: d.description, status: d.status === "Active" });
  const remote = {
    rows, loading, saving, busyId, reload: load,
    validate: (f, editId, all) => ({
      name: vText(f.name, "Vehicle category", { min: 2, max: 50, re: /^[A-Za-z][A-Za-z0-9 /&()-]*$/, reMsg: "Vehicle category can contain only letters, numbers, spaces, & / ( ) and -" })
        || vUnique(f.name, all.filter((x) => x.id !== editId).map((x) => x.name), "Vehicle category"),
      description: vMaxLen(f.description, "Description"),
      status: vOneOf(f.status, ["Active", "Inactive"]),
    }),
    onSave: (d, editId) => (editId !== null
      ? run(updateVehicleCategory({ id: editId, ...toBody(d) }), "Vehicle category updated successfully", "Could not update vehicle category")
      : run(createVehicleCategory(toBody(d)), "Vehicle category added successfully", "Could not add vehicle category")),
    onDelete: (r) => run(deleteVehicleCategory(r.id), "Vehicle category deleted successfully", "Could not delete vehicle category", r.id),
    onToggle: (r) => run(updateVehicleCategory({ id: r.id, ...toBody({ ...r, status: r.status === "Active" ? "Inactive" : "Active" }) }), "Vehicle category updated successfully", "Could not update vehicle category", r.id),
  };

  return (
    <DataPage
      title="Vehicle Category" singular="Vehicle Category" idPrefix="VC" remote={remote} noDuplicate statusFilter={["Active", "Inactive"]}
      subtitle="Vehicle categories (Car, SUV, Bus …) used when adding a vehicle"
      tabs={[{ label: "All Categories", icon: Layers }]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "name", label: "Vehicle Category", icon: Layers, primary: true },
        { key: "description", label: "Description", icon: FileText },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "name", label: "Vehicle Category", required: true },
        { key: "description", label: "Description", type: "textarea" },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active" },
      ]}
    />
  );
}
