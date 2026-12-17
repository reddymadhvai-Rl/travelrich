import { FileWarning, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vText, vOneOf, vUnique } from "../../common/validation";

export default function ChallanTypesPage() {
  const validate = (f, editId, all) => ({
    title: vText(f.title, "Challan type", { min: 2, max: 100 })
      || vUnique(f.title, all.filter((x) => x.id !== editId).map((x) => x.title), "Challan type"),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });

  return (
    <DataPage
      title="Challan Types" singular="Challan Type" idPrefix="CHT" master="challanTypes" validate={validate} noDuplicate noFilter statusFilter={["Active", "Inactive"]}
      subtitle="Challan types available when adding a challan"
      tabs={[{ label: "All Challan Types", icon: FileWarning }]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "title", label: "Challan Type", icon: FileWarning, primary: true },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "title", label: "Challan Type", required: true },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active" },
      ]}
    />
  );
}
