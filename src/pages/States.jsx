import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { MapPin, Hash, Activity } from "lucide-react";
import DataPage from "../components/DataPage.jsx";
import { toast } from "../components/Toast.jsx";
import { firstError, vStateName, vUnique } from "../utils/validation.js";
import { fetchStates, createState, updateState, deleteState } from "../redux/statesSlice.js";

const fmt = (iso) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "");
const msgOf = (m, fallback) => (typeof m === "string" ? m : fallback);

/* Same layout as Branches (DataPage) – data comes from the States API instead of a local store. */
export default function StatesPage() {
  const dispatch = useDispatch();
  const { list, loading, saving } = useSelector((s) => s.states);

  const load = () => dispatch(fetchStates()).unwrap().catch((m) => toast.error(msgOf(m, "Could not load states")));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const rows = useMemo(() => list.map((r) => ({
    ...r, status: r.status ? "Active" : "Inactive", createdOn: fmt(r.createdAt), updatedOn: fmt(r.updatedAt),
  })), [list]);

  const run = async (thunk, okMsg, failMsg) => {
    try {
      const res = await dispatch(thunk).unwrap();
      toast.success(res?.message || okMsg);
      load();
      return true;
    } catch (m) {
      toast.error(msgOf(m, failMsg));
      return false;
    }
  };

  const remote = {
    rows, loading, saving,
    validate: (form, editId, all) => ({
      name: firstError(vStateName(form.name), vUnique(form.name, all.filter((x) => x.id !== editId).map((x) => x.name), "State")),
    }),
    onSave: (data, editId) => {
      const body = { name: data.name, status: data.status === "Active" };
      return editId !== null
        ? run(updateState({ id: editId, ...body }), "State updated successfully", "Something went wrong")
        : run(createState(body), "State added successfully", "Something went wrong");
    },
    onDelete: (r) => run(deleteState(r.id), "State deleted successfully", "Could not delete state"),
    onToggle: (r) => run(updateState({ id: r.id, name: r.name, status: r.status !== "Active" }), "State updated successfully", "Something went wrong"),
  };

  return (
    <DataPage
      title="States" singular="State" idPrefix="ST" remote={remote} noDuplicate noFilter statusFilter={["Active", "Inactive"]}
      subtitle="States used for branches, bookings and addresses"
      tabs={[{ label: "All States", icon: MapPin }]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "name", label: "State Name", icon: MapPin, primary: true },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "name", label: "State Name", required: true, placeholder: "Enter state name", half: true },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active", half: true },
      ]}
    />
  );
}
