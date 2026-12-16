import { Tag, Layers, Activity, UserCheck, UserX } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vSubCategory, vOneOf, vUnique } from "../../common/validation";
import { useExpenseCategories } from "../../redux/stores/masterHooks";

/* Expense Sub Categories – Master Data (API: /admin/expenseSubCategory) */
export default function ExpenseSubCategoriesPage() {
  const categoryNames = useExpenseCategories(); /* Expenses > Expense Category */
  const validate = (f, editId, all) => ({
    expenseCategory: f.expenseCategory ? "" : "Expense category is required",
    expenseSubCategory: vSubCategory(f.expenseSubCategory)
      || vUnique(f.expenseSubCategory, all.filter((x) => x.id !== editId && x.expenseCategory === f.expenseCategory).map((x) => x.expenseSubCategory), "Expense sub category"),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });

  return (
    <DataPage
      title="Expense Sub Categories" singular="Expense Sub Category" idPrefix="ESC" master="expenseSubCategories" validate={validate} noDuplicate onlyFilters={["expenseCategory", "status"]}
      subtitle="Sub categories under each expense category (e.g. Vehicle expenses > Fuel)"
      tabs={[
        { label: "All Sub Categories", icon: Layers },
        { label: "Active", icon: UserCheck, test: (r) => r.status === "Active" },
        { label: "In-active", icon: UserX, test: (r) => r.status === "Inactive" },
      ]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "expenseCategory", label: "Expense Category", icon: Tag },
        { key: "expenseSubCategory", label: "Expense Sub Category", icon: Layers, primary: true },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "expenseCategory", half: true, label: "Expense Category", type: "select", options: categoryNames, required: true, placeholder: "Select expense category" },
        { key: "expenseSubCategory", half: true, label: "Expense Sub Category", required: true, placeholder: "e.g. Fuel" },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active" },
      ]}
    />
  );
}