import { Percent, Activity, FileText } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vMaxLen, vOneOf, vUnique } from "../../common/validation";
import { taxApi } from "../../redux/api/masterApi";

/* Tax Statements – Master Data */
export default function TaxStatementsPage() {
  const validate = (f, editId, all) => ({
    name: (!String(f.name || "").trim() ? "Tax Statement is required" : vMaxLen(f.name, 200, "Tax Statement"))
      || vUnique(f.name, all.filter((x) => x.id !== editId).map((x) => x.name), "Tax Statement"),
    description: vMaxLen(f.description, 250, "Description"),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });
  /* getById has no status, so keep the one from the list */
  const loadRow = async (r) => { const { status, ...rest } = await taxApi.getById(r.id); return rest; };

  return (
    <DataPage
      title="Tax Statements" singular="Tax Statement" idPrefix="TX" master="taxStatements" loadRow={loadRow} validate={validate} noDuplicate noFilter statusFilter={["Active", "Inactive"]} listKeys={["id", "name", "description", "status"]}
      subtitle="Tax statements shown on invoices"
      tabs={[{ label: "All Tax Statements", icon: Percent }]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "name", label: "Tax Statement", icon: Percent, primary: true },
        { key: "description", label: "Description", icon: FileText },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "name", label: "Tax Statement", required: true, placeholder: "Enter tax statement" },
        { key: "description", label: "Description", type: "textarea" },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active" },
      ]}
    />
  );
}
