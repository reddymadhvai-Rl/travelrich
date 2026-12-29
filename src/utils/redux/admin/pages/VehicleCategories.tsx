import { Layers, FileText, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vText, vMaxLen, vOneOf, vUnique } from "../../common/validation";

export default function VehicleCategoriesPage() {
  const validate = (f, editId, all) => ({
    name: vText(f.name, "Vehicle category", { min: 2, max: 50, re: /^[A-Za-z][A-Za-z0-9 /&()-]*$/, reMsg: "Vehicle category can contain only letters, numbers, spaces, & / ( ) and -" })
      || vUnique(f.name, all.filter((x) => x.id !== editId).map((x) => x.name), "Vehicle category"),
    description: vMaxLen(f.description, "Description"),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });

  return (
    <DataPage
      title="Vehicle Category" singular="Vehicle Category" idPrefix="VC" master="vehicleCategory" validate={validate} noDuplicate noFilter statusFilter={["Active", "Inactive"]}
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
