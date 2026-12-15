import { MapPin, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import { firstError, vStateName, vUnique } from "../../common/validation";
import { stateStore } from "../../redux/stores/masterStore";

export default function StatesPage() {
  const validate = (form, editId, all) => ({
    name: firstError(vStateName(form.name), vUnique(form.name, all.filter((x) => x.id !== editId).map((x) => x.name), "State")),
  });

  return (
    <DataPage
      title="States" singular="State" idPrefix="ST" store={stateStore} validate={validate} noDuplicate noFilter statusFilter={["Active", "Inactive"]}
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
