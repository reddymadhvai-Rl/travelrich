import { Heart, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vMaritalStatus, vOneOf, vUnique } from "../../common/validation";

/* Marital Statuses – Master Data (API: /admin/maritalStatuses) */
export default function MaritalStatusesPage() {
  const validate = (f, editId, all) => ({
    maritalStatus: vMaritalStatus(f.maritalStatus)
      || vUnique(f.maritalStatus, all.filter((x) => x.id !== editId).map((x) => x.maritalStatus), "Marital Status"),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });

  return (
    <DataPage
      title="Marital Statuses" singular="Marital Status" idPrefix="MS" master="maritalStatuses" validate={validate} noDuplicate noFilter statusFilter={["Active", "Inactive"]}
      subtitle="Marital statuses used in driver and employee profiles"
      tabs={[{ label: "All Marital Statuses", icon: Heart }]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "maritalStatus", label: "Marital Status", icon: Heart, primary: true },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "maritalStatus", label: "Marital Status", required: true, maxLength: 30, placeholder: "e.g. Married", half: true },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active", half: true },
      ]}
    />
  );
}
