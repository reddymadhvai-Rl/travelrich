import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Fuel, FileText, Activity } from "lucide-react";
import DataPage from "../components/DataPage.jsx";
import { toast } from "../components/Toast.jsx";
import { vText, vMaxLen, vOneOf, vUnique } from "../utils/validation.js";
import { fetchFuelTypes, createFuelType, updateFuelType, deleteFuelType } from "../redux/fuelTypesSlice.js";

const msgOf = (m, fallback) => (typeof m === "string" ? m : fallback);

/* Fuel Types – same layout as States / Branches (DataPage); data comes from redux/fuelTypesSlice.js.
   API: /admin/fuelTypes/list | create | update/:id | delete/:id */
export default function FuelTypesPage() {
  const dispatch = useDispatch();
  const { list: rows, loading, saving } = useSelector((s) => s.fuelTypes);
  const [busyId, setBusyId] = useState(null); // row currently being deleted / toggled

  const load = () => dispatch(fetchFuelTypes()).unwrap().catch((m) => toast.error(msgOf(m, "Could not load fuel types")));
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
      name: vText(f.name, "Fuel type", { min: 2, max: 50, re: /^[A-Za-z][A-Za-z0-9 /()-]*$/, reMsg: "Fuel type can contain only letters, numbers, spaces, / ( ) and -" })
        || vUnique(f.name, all.filter((x) => x.id !== editId).map((x) => x.name), "Fuel type"),
      description: vMaxLen(f.description, "Description"),
      status: vOneOf(f.status, ["Active", "Inactive"]),
    }),
    onSave: (d, editId) => (editId !== null
      ? run(updateFuelType({ id: editId, ...toBody(d) }), "Fuel type updated successfully", "Could not update fuel type")
      : run(createFuelType(toBody(d)), "Fuel type added successfully", "Could not add fuel type")),
    onDelete: (r) => run(deleteFuelType(r.id), "Fuel type deleted successfully", "Could not delete fuel type", r.id),
    onToggle: (r) => run(updateFuelType({ id: r.id, ...toBody({ ...r, status: r.status === "Active" ? "Inactive" : "Active" }) }), "Fuel type updated successfully", "Could not update fuel type", r.id),
  };

  return (
    <DataPage
      title="Fuel Types" singular="Fuel Type" idPrefix="FT" remote={remote} noDuplicate statusFilter={["Active", "Inactive"]}
      subtitle="Fuel types available when adding a vehicle"
      tabs={[{ label: "All Fuel Types", icon: Fuel }]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "name", label: "Fuel Type", icon: Fuel, primary: true },
        { key: "description", label: "Description", icon: FileText },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "name", label: "Fuel Type", required: true },
        { key: "description", label: "Description", type: "textarea" },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active" },
      ]}
    />
  );
}
