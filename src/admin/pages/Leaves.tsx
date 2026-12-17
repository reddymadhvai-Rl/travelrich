import { useState } from "react";
import { Check, X, User, Phone, CalendarOff, CalendarDays, Activity, Clock, CircleCheck, CircleX } from "lucide-react";
import DataPage from "../../components/DataPage";
import ConfirmDialog from "../components/Modal/ConfirmDialog";
import ReasonDialog from "../../components/ReasonDialog";
import { toast } from "../../components/Toast";
import { useAppDispatch } from "../../redux/hooks";
import { masterActions } from "../../redux/slices/masterSlice";
import { leavesApi, LEAVE_STATUS } from "../../redux/api/leavesApi";
import { apiError } from "../../redux/api/masterApi";

/* Leaves – employee leave requests (API: /admin/leaves/list, /leaves/getById/:id, /admin/leaves/updateStatus/:id)
   View only: the list can be viewed, a Pending leave can be Accepted or Rejected (reason required). */
export default function LeavesPage() {
  const dispatch = useAppDispatch();
  const [confirm, setConfirm] = useState<any>(null);
  const [reasonCfg, setReasonCfg] = useState<any>(null);
  const reload = () => dispatch((masterActions as any).leaves.fetchAll());

  const accept = (r) => setConfirm({
    tone: "info", title: "Accept leave?",
    message: `${r.name}'s leave (${r.leaveFromDate} to ${r.leaveToDate}) will be accepted.`,
    confirmLabel: "Yes, accept", cancelLabel: "No",
    run: async () => {
      try { const res = await leavesApi.accept(r.id); toast.success(res?.message || "Leave accepted successfully"); reload(); }
      catch (e) { toast.error(apiError(e, "Could not accept the leave")); }
    },
  });
  const openReject = (r) => setReasonCfg({
    title: "Reject leave?", message: `${r.name} · ${r.leaveFromDate} to ${r.leaveToDate}`,
    label: "Rejected Reason", confirmLabel: "Reject",
    run: async (text) => {
      try { const res = await leavesApi.reject(r.id, text); toast.success(res?.message || "Leave rejected successfully"); reload(); }
      catch (e) { toast.error(apiError(e, "Could not reject the leave")); throw e; }
    },
  });

  const pending = (r) => r.leaveStatus === 0;
  return (
    <>
      <DataPage
        title="Leaves" singular="Leave" idPrefix="LV" master="leaves" viewOnly noFilter noDuplicate statusFilter={LEAVE_STATUS}
        subtitle="Leave requests from employees – accept or reject pending leaves"
        tabs={[
          { label: "All Leaves", icon: CalendarOff },
          { label: "Pending", icon: Clock, test: (r) => r.status === "Pending" },
          { label: "Accepted", icon: CircleCheck, test: (r) => r.status === "Accepted" },
          { label: "Rejected", icon: CircleX, test: (r) => r.status === "Rejected" },
        ]}
        rowActions={[
          { label: "Accept", icon: Check, when: pending, onClick: accept },
          { label: "Reject", icon: X, when: pending, onClick: openReject },
        ]}
        columns={[
          { key: "id", label: "ID", id: true },
          { key: "name", label: "Employee", icon: User, primary: true },
          { key: "leaveType", label: "Leave Type", icon: CalendarOff },
          { key: "leaveFromDate", label: "From", icon: CalendarDays },
          { key: "leaveToDate", label: "To", icon: CalendarDays },
          { key: "days", label: "Days", icon: CalendarDays },
          { key: "subject", label: "Subject" },
          { key: "status", label: "Status", icon: Activity, badge: true },
        ]}
        fields={[
          { key: "name", label: "Employee", half: true },
          { key: "mobile", label: "Mobile", icon: Phone, half: true },
          { key: "leaveType", label: "Leave Type", half: true },
          { key: "days", label: "Days", half: true },
          { key: "leaveFromDate", label: "From Date", half: true },
          { key: "leaveToDate", label: "To Date", half: true },
          { key: "subject", label: "Subject" },
          { key: "description", label: "Description", type: "textarea" },
          { key: "status", label: "Status", type: "select", options: LEAVE_STATUS, half: true },
          { key: "actionBy", label: "Accepted / Rejected By", half: true },
          { key: "rejectedReason", label: "Rejected Reason", type: "textarea" },
          { key: "createdAt", label: "Applied On" },
        ]}
      />

      <ConfirmDialog cfg={confirm} onClose={() => setConfirm(null)} />

      <ReasonDialog cfg={reasonCfg} onClose={() => setReasonCfg(null)} />
    </>
  );
}
