import { Tag, Layers, FileText, Activity, UserCheck, UserX } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vText, vMaxLen, vOneOf, vUnique } from "../../common/validation";
import { useExpenseCategories, useMasterRows } from "../../redux/stores/masterHooks";

/* Expense Heads – Master Data (API: /admin/expenseHeads)
   The form shows names; the slice sends expenseCategoryId / expenseSubCategoryId / title / narration / status. */
export default function ExpenseHeadsPage() {
  const categoryNames = useExpenseCategories(); /* Expenses > Expense Category */
  const subCategories = useMasterRows("expenseSubCategories"); /* Expenses > Expense Sub Category */
  const same = (a, b) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();

  /* only the sub categories that belong to the chosen category */
  const subCategoryOptions = (form) =>
    [...new Set(subCategories.filter((s) => same(s.expenseCategory, form.expenseCategory)).map((s) => s.expenseSubCategory))];

  const validate = (f, editId, all) => ({
    expenseCategory: f.expenseCategory ? "" : "Expense category is required",
    expenseSubCategory: f.expenseSubCategory ? "" : "Expense sub category is required",
    title: vText(f.title, "Expense head title", { min: 2, max: 50, re: /^[A-Za-z][A-Za-z .,&'()/-]*$/, reMsg: "Expense head title can contain only letters, spaces and . , & ' ( ) / - (numbers are not allowed)" })
      || vUnique(f.title, all.filter((x) => x.id !== editId && same(x.expenseSubCategory, f.expenseSubCategory) && same(x.expenseCategory, f.expenseCategory)).map((x) => x.title), "Expense head"),
    narration: vMaxLen(f.narration, 200, "Narration"),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });

  return (
    <DataPage
      title="Expense Heads" singular="Expense Head" idPrefix="EH" master="expenseHeads" validate={validate} noDuplicate onlyFilters={["expenseCategory", "expenseSubCategory", "status"]}
      subtitle="Heads under each expense sub category (e.g. Vehicle expenses > Fuel > Petrol)"
      tabs={[
        { label: "All Heads", icon: Tag },
        { label: "Active", icon: UserCheck, test: (r) => r.status === "Active" },
        { label: "In-active", icon: UserX, test: (r) => r.status === "Inactive" },
      ]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "expenseCategory", label: "Expense Category", icon: Tag },
        { key: "expenseSubCategory", label: "Expense Sub Category", icon: Layers },
        { key: "title", label: "Expense Head Title", icon: Tag, primary: true },
        { key: "narration", label: "Narration", icon: FileText },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        /* each pair of `half` fields shares one row */
        { key: "expenseCategory", label: "Expense Category", type: "select", options: categoryNames, required: true, half: true, placeholder: "Select expense category",
          autofill: () => ({ expenseSubCategory: "" }) /* changing the category clears the sub category */ },
        { key: "expenseSubCategory", label: "Expense Sub Category", type: "select", optionsFn: subCategoryOptions, required: true, half: true, placeholder: "Select expense sub category" },
        { key: "title", label: "Expense Head Title", required: true, half: true, maxLength: 50, placeholder: "e.g. Petrol" },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active", half: true },
        { key: "narration", label: "Narration", type: "textarea", maxLength: 200, placeholder: "e.g. Petrol for car (optional)" },
      ]}
    />
  );
}
