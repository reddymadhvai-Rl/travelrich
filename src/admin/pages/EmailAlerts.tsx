import { Mail, BellRing, CircleCheck, Hourglass, Tag, Users, CalendarClock, Repeat, Activity, FileText, Send, XCircle } from "lucide-react";
import DataPage from "../../components/DataPage";
import { alertRuleStore, alertLogStore, ALERT_TYPES, ALERT_FREQ, ALERT_STATUS } from "../../redux/stores/salesStore";
import { vUnique, vText, vMaxLen, vInt, vEmailList } from "../../common/validation";

const validateAlert = (f, editId, all) => ({
  name: vText(f.name, "Alert name", { min: 3, max: 60 }) || vUnique(f.name, all.filter((x) => x.id !== editId).map((x) => x.name), "Alert name"),
  daysBefore: vInt(f.daysBefore, "Days before due", { required: true, min: 0, max: 365 }),
  recipients: vEmailList(f.recipients),
  subject: vText(f.subject, "Email subject", { min: 3, max: 120 }),
  message: vMaxLen(f.message, 1000, "Email message"),
});

/* ======================= Email Alert rules ======================= */
export const EmailAlertsPage = () => (
  <DataPage
    title="Email Alerts" singular="Email Alert" idPrefix="EA" store={alertRuleStore} noDuplicate validate={validateAlert} statusFilter={ALERT_STATUS}
    subtitle="Automatic emails for expiries, payments and fleet events – use {{vehicle}}, {{date}}, {{customer}} in the text"
    tabs={[
      { label: "All Alerts", icon: BellRing },
      { label: "Active", icon: CircleCheck, test: (r) => r.status === "Active" },
      { label: "In-active", icon: Hourglass, test: (r) => r.status === "Inactive" },
    ]}
    columns={[
      { key: "id", label: "ID", id: true },
      { key: "name", label: "Alert Name", icon: BellRing, primary: true },
      { key: "type", label: "Alert Type", icon: Tag },
      { key: "recipients", label: "Recipients", icon: Users },
      { key: "daysBefore", label: "Days Before", icon: CalendarClock },
      { key: "frequency", label: "Frequency", icon: Repeat },
      { key: "status", label: "Status", icon: Activity, badge: true },
    ]}
    fields={[
      { key: "name", label: "Alert Name", required: true, maxLength: 60 },
      { key: "type", label: "Alert Type", type: "select", options: ALERT_TYPES, required: true, half: true },
      { key: "frequency", label: "Frequency", type: "select", options: ALERT_FREQ, default: "Once", half: true },
      { key: "daysBefore", label: "Send Days Before Due", type: "number", required: true, half: true },
      { key: "status", label: "Status", type: "select", options: ALERT_STATUS, default: "Active", half: true },
      { key: "recipients", label: "Recipient Emails (comma separated)", required: true, placeholder: "fleet@travelrich.in, admin@travelrich.in" },
      { key: "subject", label: "Email Subject", required: true, maxLength: 120 },
      { key: "message", label: "Email Message", type: "textarea" },
    ]}
  />
);

/* ======================= Email Alert Log ======================= */
export const EmailAlertLogPage = () => (
  <DataPage
    title="Alert History" singular="Alert Log" idPrefix="AL" store={alertLogStore} readOnly noDuplicate
    subtitle="Every alert email sent by the system"
    tabs={[
      { label: "All Sent", icon: Mail },
      { label: "Delivered", icon: CircleCheck, test: (r) => r.status === "Delivered" },
      { label: "Queued", icon: Hourglass, test: (r) => r.status === "Queued" },
      { label: "Failed", icon: XCircle, test: (r) => r.status === "Failed" },
    ]}
    columns={[
      { key: "id", label: "ID", id: true },
      { key: "subject", label: "Subject", icon: FileText, primary: true },
      { key: "type", label: "Alert Type", icon: Tag },
      { key: "recipients", label: "Sent To", icon: Send },
      { key: "sentAt", label: "Sent On", icon: CalendarClock, date: true },
      { key: "status", label: "Status", icon: Activity, badge: true },
    ]}
    fields={[]}
  />
);
