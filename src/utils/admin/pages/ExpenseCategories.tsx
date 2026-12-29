import { Tag, Activity, UserCheck, UserX } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vText, vOneOf, vUnique } from "../../common/validation";

/* Expense Categories – Master Data (API: /admin/expenseCategory) */
export default function ExpenseCategoriesPage() {
  const validate = (f, editId, all) => ({
    expenseCategory: vText(f.expenseCategory, "Expense category", { min: 2, max: 50 })
      || vUnique(f.expenseCategory, all.filter((x) => x.id !== editId).map((x) => x.expenseCategory), "Expense category"),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });

  return (
    <DataPage
      title="Expense Categories" singular="Expense Category" idPrefix="EC" master="expenseCategories" validate={validate} noDuplicate onlyFilters={["status"]}
      subtitle="Categories used to classify expenses (e.g. Vehicle expenses)"
      tabs={[
        { label: "All Categories", icon: Tag },
        { label: "Active", icon: UserCheck, test: (r) => r.status === "Active" },
        { label: "In-active", icon: UserX, test: (r) => r.status === "Inactive" },
      ]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "expenseCategory", label: "Expense Category", icon: Tag, primary: true },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "expenseCategory", half: true, label: "Expense Category", required: true, placeholder: "e.g. Vehicle expenses" },
        { key: "status", half: true, label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active" },
      ]}
    />
  );
}
