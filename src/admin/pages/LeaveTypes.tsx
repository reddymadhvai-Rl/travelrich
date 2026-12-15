import { CalendarOff, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import { vText, vOneOf, vUnique } from "../../common/validation";

/* Leave Types – Master Data */
export default function LeaveTypesPage() {
  const validate = (f, editId, all) => ({
    leaveType: vText(f.leaveType, "Leave Type", { min: 2, max: 50, re: /^[A-Za-z][A-Za-z0-9 /&()-]*$/, reMsg: "Leave type can contain only letters, numbers, spaces, & / ( ) and -" })
      || vUnique(f.leaveType, all.filter((x) => x.id !== editId).map((x) => x.leaveType), "Leave Type"),
    status: vOneOf(f.status, ["Active", "Inactive"]),
  });

  return (
    <DataPage
      title="Leave Types" singular="Leave Type" idPrefix="LT" master="leaveTypes" validate={validate} noDuplicate noFilter statusFilter={["Active", "Inactive"]}
      subtitle="Leave types available for employee leave"
      tabs={[{ label: "All Leave Types", icon: CalendarOff }]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "leaveType", label: "Leave Type", icon: CalendarOff, primary: true },
        { key: "status", label: "Status", icon: Activity, badge: true },
      ]}
      fields={[
        { key: "leaveType", label: "Leave Type", required: true, placeholder: "e.g. Casual Leave", half: true },
        { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active", half: true },
      ]}
    />
  );
}
