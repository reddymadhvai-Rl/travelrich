import { Tag, Activity, UserCheck, UserX } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vText, vOneOf, vUnique } from "../../common/validation";

/* Expense Types – Master Data (API: /admin/expenseType) */
export default function ExpenseTypesPage() {
  const validate = (f, editId, all) => ({
    expenseType: vText(f.expenseType, "Expense type", { min: 2, max: 50 })
      || vUnique(f.expenseType, all.filter((x) => x.id !== editId).map((x) => x.expenseType), "Expense type"),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });

  return (
    <DataPage
      title="Expense Types" singular="Expense Type" idPrefix="ET" master="expenseTypes" validate={validate} noDuplicate
      subtitle="Types used to group expenses (e.g. Vehicle, Trip, Driver)"
      tabs={[
        { label: "All Types", icon: Tag },
        { label: "Active", icon: UserCheck, test: (r) => r.status === "Active" },
        { label: "In-active", icon: UserX, test: (r) => r.status === "Inactive" },
      ]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "expenseType", label: "Expense Type", icon: Tag, primary: true },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "expenseType", label: "Expense Type", required: true, placeholder: "e.g. Vehicle Expense" },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active" },
      ]}
    />
  );
}
