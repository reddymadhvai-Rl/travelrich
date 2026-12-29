import { ListChecks, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vUnique, vText } from "../../common/validation";

const validateType = (f, editId, all) => ({
  title: vText(f.title, "Response type", { min: 2, max: 40, re: /^[A-Za-z][A-Za-z0-9 /,&()-]*$/, reMsg: "Response type may contain only letters, numbers, spaces and / , & ( ) -" })
    || vUnique(f.title, all.filter((x) => x.id !== editId).map((x) => x.title), "Response type"),
});

/* Response Types – Master Data used by the Vehicle Checklist (e.g. Good / Suspect / Bad, Yes / No) */
export default function ResponseTypesPage() {
  return (
    <DataPage
      title="Response Types" singular="Response Type" idPrefix="RT" master="responseTypes" noDuplicate validate={validateType} noFilter statusFilter={["Active", "Inactive"]}
      subtitle="Answer types available when adding a vehicle checklist item"
      tabs={[{ label: "All Response Types", icon: ListChecks }]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "title", label: "Response Type", icon: ListChecks, primary: true },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "title", label: "Response Type", required: true },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active" },
      ]}
    />
  );
}
