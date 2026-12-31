import { Armchair, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vOneOf, vUnique } from "../../common/validation";
import { seatingCapacityApi } from "../../redux/api/masterApi";

/* Seating Capacities – Master Data */
export default function SeatingCapacitiesPage() {
  const validate = (f, editId, all) => ({
    name: (!String(f.name || "").trim() ? "Seating capacity is required"
      : !/^[1-9]\d?(\s*\+\s*[1-9]\d?)?(\s+[A-Za-z ]+)?$/.test(String(f.name).trim()) ? "Enter like 7, 5+1 or 5+1 seater" : "")
      || vUnique(f.name, all.filter((x) => x.id !== editId).map((x) => x.name), "Seating Capacity"),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });
  /* getById has no status, so keep the one from the list */
  const loadRow = async (r) => { const { status, ...rest } = await seatingCapacityApi.getById(r.id); return rest; };

  return (
    <DataPage
      title="Seating Capacities" singular="Seating Capacity" idPrefix="SC" master="seatingCapacity" loadRow={loadRow} validate={validate} noDuplicate noFilter statusFilter={["Active", "Inactive"]} listKeys={["id", "name", "status"]}
      subtitle="Seating capacities used on vehicles, bookings and company routes"
      tabs={[{ label: "All Seating Capacities", icon: Armchair }]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "name", label: "Seating Capacity", icon: Armchair, primary: true },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "name", label: "Seating Capacity", required: true, placeholder: "e.g. 5+1 seater" },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active" },
      ]}
    />
  );
}
