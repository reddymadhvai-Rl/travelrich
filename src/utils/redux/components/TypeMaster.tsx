import { FileText, Activity } from "lucide-react";
import DataPage from "./DataPage";

/* Shared page for the company / license / salary type masters. The backend has only the list API, so it is view-only. */
export default function TypeMaster({ title, singular, idPrefix, master, icon, subtitle }: any) {
  return (
    <DataPage
      title={title} singular={singular} idPrefix={idPrefix} master={master} viewOnly noFilter statusFilter={["Active", "Inactive"]}
      subtitle={subtitle}
      tabs={[{ label: `All ${title}`, icon }]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "name", label: singular, icon, primary: true },
        { key: "description", label: "Description", icon: FileText },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "name", label: singular },
        { key: "description", label: "Description", type: "textarea" },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"] },
      ]}
    />
  );
}
