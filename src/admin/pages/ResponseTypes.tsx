import { ListChecks, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import { responseTypeStore } from "../../redux/stores/checklistStore";

/* Response Types – Master Data used by the Vehicle Checklist (e.g. Good / Suspect / Bad, Yes / No) */
export default function ResponseTypesPage() {
  return (
    <DataPage
      title="Response Types" singular="Response Type" idPrefix="RT" store={responseTypeStore} noDuplicate noCancel statusFilter={["Active", "Inactive"]}
      subtitle="Answer types available when adding a vehicle checklist item"
      tabs={[{ label: "All Response Types", icon: ListChecks }]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "name", label: "Response Type", icon: ListChecks, primary: true },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "name", label: "Response Type", required: true },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active" },
      ]}
    />
  );
}
