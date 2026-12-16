import { ClipboardCheck, ListChecks, FileText, Activity, Hash, MessageSquare, Layers } from "lucide-react";
import DataPage from "../../components/DataPage";
import { useStore } from "../../redux/stores/masterStore";
import { checklistItemStore, responseTypeStore } from "../../redux/stores/checklistStore";
import { vUnique, vText, vMaxLen, vInt } from "../../common/validation";

const validateItem = (f, editId, all) => ({
  particulars: vText(f.particulars, "Particulars", { min: 2, max: 60 }),
  details: vText(f.details, "Checklist details", { min: 3, max: 200 })
    || vUnique(f.details, all.filter((x) => x.id !== editId).filter((x) => String(x.particulars).trim().toLowerCase() === String(f.particulars).trim().toLowerCase()).map((x) => x.details), "Checklist item"),
  remarks: vMaxLen(f.remarks, 100, "Remarks"),
  displayOrder: vInt(f.displayOrder, "Display order", { required: true, min: 1, max: 999 }),
});

/* Vehicle Checklist – list + add/edit of checklist items (Drivers menu). Response types come from Master Data > Response Types. */
export default function VehicleChecklistPage() {
  const types = useStore(responseTypeStore).filter((t) => t.status !== "Inactive").map((t) => t.name);
  return (
    <DataPage
      title="Vehicle Checklist" singular="Checklist Item" idPrefix="VC" store={checklistItemStore} noDuplicate validate={validateItem} statusFilter={["Active", "Inactive"]}
      subtitle="Add and manage vehicle inspection checklist items"
      tabs={[
        { label: "All Items", icon: ListChecks },
        { label: "Active", icon: ClipboardCheck, test: (r) => r.status === "Active" },
        { label: "In-active", icon: Layers, test: (r) => r.status === "Inactive" },
      ]}
      columns={[
        { key: "id", label: "S.No", id: true },
        { key: "particulars", label: "Particulars", icon: ClipboardCheck, primary: true },
        { key: "details", label: "Details", icon: FileText },
        { key: "responseType", label: "Response Type", icon: ListChecks },
        { key: "remarks", label: "Remarks", icon: MessageSquare },
        { key: "displayOrder", label: "Order", icon: Hash },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "particulars", label: "Particulars / Category", required: true },
        { key: "details", label: "Checklist Details", required: true },
        { key: "responseType", label: "Response Type", type: "select", options: types, required: true },
        { key: "remarks", label: "Remarks" },
        { key: "displayOrder", label: "Display Order", type: "number", default: 1 },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active" },
      ]}
    />
  );
}
