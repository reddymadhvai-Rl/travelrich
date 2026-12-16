import { Droplet, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vBloodGroup, vOneOf, vUnique } from "../../common/validation";

/* Blood Groups – Master Data (API: /admin/bloodGroups) */
export default function BloodGroupsPage() {
  const validate = (f, editId, all) => ({
    bloodGroup: vBloodGroup(f.bloodGroup)
      || vUnique(f.bloodGroup, all.filter((x) => x.id !== editId).map((x) => x.bloodGroup), "Blood Group"),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });

  return (
    <DataPage
      title="Blood Groups" singular="Blood Group" idPrefix="BG" master="bloodGroups" validate={validate} noDuplicate noFilter statusFilter={["Active", "Inactive"]}
      subtitle="Blood groups used in driver and employee profiles"
      tabs={[{ label: "All Blood Groups", icon: Droplet }]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "bloodGroup", label: "Blood Group", icon: Droplet, primary: true },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "bloodGroup", label: "Blood Group", required: true, maxLength: 4, placeholder: "e.g. B+", half: true, autofill: (v) => ({ bloodGroup: String(v).toUpperCase() }) },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active", half: true },
      ]}
    />
  );
}
