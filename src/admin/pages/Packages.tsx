import { Package } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vText } from "../../common/validation";

export default function PackagesPage() {
  return (
    <DataPage
      title="Packages" singular="Package" idPrefix="PK" master="packageTypes" noDuplicate
      searchOnly
      subtitle="Package types shown in Add Booking"
      tabs={[{ label: "All Packages", icon: Package }]}
      validate={(f, editId, rows) => ({
        name: vText(f.name, "Package name", { min: 2, max: 50 })
          || (rows.some((r) => r.id !== editId && r.name.toLowerCase() === String(f.name).trim().toLowerCase()) ? "This package already exists" : ""),
      })}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "name", label: "Package Name", icon: Package, primary: true },
        { key: "status", label: "Status", badge: true },
      ]}
      fields={[
        { key: "name", label: "Package Name", required: true, placeholder: "e.g. 24 hrs 300 kms", maxLength: 50 },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active" },
      ]}
    />
  );
}
