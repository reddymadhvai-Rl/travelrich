import { Tag, FileText, Activity, UserCheck, UserX } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vText, vMaxLen, vOneOf, vUnique } from "../../common/validation";

/* Expense Heads – Master Data */
export default function ExpenseHeadsPage() {
  const validate = (f, editId, all) => ({
    title: vText(f.title, "Expense head title", { min: 2, max: 50 })
      || vUnique(f.title, all.filter((x) => x.id !== editId).map((x) => x.title), "Expense head"),
    narration: vMaxLen(f.narration, 200, "Narration"),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });

  return (
    <DataPage
      title="Expense Heads" singular="Expense Head" idPrefix="EH" master="expenseHeads" validate={validate} noDuplicate
      subtitle="Categories used when recording expenses"
      tabs={[
        { label: "All Heads", icon: Tag },
        { label: "Active", icon: UserCheck, test: (r) => r.status === "Active" },
        { label: "Inactive", icon: UserX, test: (r) => r.status === "Inactive" },
      ]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "title", label: "Expense Head Title", icon: Tag, primary: true },
        { key: "narration", label: "Narration", icon: FileText },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "title", label: "Expense Head Title", required: true, placeholder: "e.g. Toll" },
        { key: "narration", label: "Narration", type: "textarea", placeholder: "Enter narration" },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active" },
      ]}
    />
  );
}
