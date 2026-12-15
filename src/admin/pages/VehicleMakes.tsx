import { Factory, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vText, vOneOf, vUnique } from "../../common/validation";

/* Vehicle Make – Master Data */
export default function VehicleMakesPage() {
  const validate = (f, editId, all) => ({
    title: vText(f.title, "Vehicle Make", { min: 2, max: 50, re: /^[A-Za-z0-9][A-Za-z0-9 &.()-]*$/, reMsg: "Vehicle make can contain only letters, numbers, spaces, & . ( ) and -" })
      || vUnique(f.title, all.filter((x) => x.id !== editId).map((x) => x.title), "Vehicle Make"),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });

  return (
    <DataPage
      title="Vehicle Make" singular="Vehicle Make" idPrefix="VM" master="vehicleMake" validate={validate} noDuplicate noFilter statusFilter={["Active", "Inactive"]}
      subtitle="Vehicle makers (Toyota, Tata …) used when adding a vehicle"
      tabs={[{ label: "All Vehicle Makes", icon: Factory }]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "title", label: "Vehicle Make", icon: Factory, primary: true },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "title", label: "Vehicle Make", required: true, placeholder: "e.g. Toyota", half: true },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active", half: true },
      ]}
    />
  );
}
