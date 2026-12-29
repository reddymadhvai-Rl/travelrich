import { Droplet, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";

/* Blood Groups – Master Data, view only (API: /admin/bloodGroups/list). No add / edit / delete. */
export default function BloodGroupsPage() {
  return (
    <DataPage
      title="Blood Groups" singular="Blood Group" idPrefix="BG" master="bloodGroups" viewOnly noFilter statusFilter={["Active", "Inactive"]}
      subtitle="Blood groups used in driver and employee profiles"
      tabs={[{ label: "All Blood Groups", icon: Droplet }]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "bloodGroup", label: "Blood Group", icon: Droplet, primary: true },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "bloodGroup", label: "Blood Group" },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"] },
      ]}
    />
  );
}
