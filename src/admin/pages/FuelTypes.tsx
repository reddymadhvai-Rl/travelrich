import { Fuel, FileText, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vText, vMaxLen, vOneOf, vUnique } from "../../common/validation";

export default function FuelTypesPage() {
  const validate = (f, editId, all) => ({
    name: vText(f.name, "Fuel type", { min: 2, max: 50, re: /^[A-Za-z][A-Za-z0-9 /()-]*$/, reMsg: "Fuel type can contain only letters, numbers, spaces, / ( ) and -" })
      || vUnique(f.name, all.filter((x) => x.id !== editId).map((x) => x.name), "Fuel type"),
    description: vMaxLen(f.description, "Description"),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });

  return (
    <DataPage
      title="Fuel Types" singular="Fuel Type" idPrefix="FT" master="fuelTypes" validate={validate} noDuplicate noFilter statusFilter={["Active", "Inactive"]}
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
