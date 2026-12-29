import { LifeBuoy, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vText, vOneOf, vUnique } from "../../common/validation";

/* Support Titles – Master Data */
export default function SupportTitlesPage() {
  const validate = (f, editId, all) => ({
    title: vText(f.title, "Support Title", { min: 2, max: 50, re: /^[A-Za-z0-9][A-Za-z0-9 /&()-]*$/, reMsg: "Support title can contain only letters, numbers, spaces, & / ( ) and -" })
      || vUnique(f.title, all.filter((x) => x.id !== editId).map((x) => x.title), "Support Title"),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });

  return (
    <DataPage
      title="Support Titles" singular="Support Title" idPrefix="SP" master="supportTitles" validate={validate} noDuplicate noFilter statusFilter={["Active", "Inactive"]}
      subtitle="Topics users can pick when raising a support request"
      tabs={[{ label: "All Support Titles", icon: LifeBuoy }]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "title", label: "Support Title", icon: LifeBuoy, primary: true },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "title", label: "Support Title", required: true, placeholder: "e.g. Technical issues", half: true },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active", half: true },
      ]}
    />
  );
}
