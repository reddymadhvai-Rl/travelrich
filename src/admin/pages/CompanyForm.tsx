import { useNavigate, useParams } from "react-router-dom";
import { Building2, UserRound, Landmark, MapPin, FileText, Route } from "lucide-react";
import EntryForm from "../../components/EntryForm";
import { toast } from "../../components/Toast";
import { companyStore } from "../../redux/stores/fleetStore";
import { useStore } from "../../redux/stores/masterStore";
import { nextId, toInput, fromInput } from "../../components/DataPage";
import { useCompanyConfig, cleanRoutes } from "./CompanyList";

const SECTIONS: [any, string, string[]][] = [
  [Building2, "Company Details", ["name", "serviceSince", "workingDays"]],
  [UserRound, "Company Contact (POC)", ["pocDesignation", "contactPerson", "email", "contactNumber"]],
  [Landmark, "GST & LUT", ["gstNumber", "codeLocation", "sez"]], [MapPin, "Company Address (Service Location)", ["address", "location"]],
  [FileText, "Agreement", ["agreementDate", "agreementValidity", "addendumDates", "dieselRate"]],
  [Route, "Assign Routes & Penalty", ["routes", "penaltyClauses"]],
];

/* Add / Edit Company on a full page */
export default function CompanyFormPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const rows: any[] = useStore(companyStore);
  const current = id ? rows.find((r) => String(r.id) === id) : null;
  const { fields, validate } = useCompanyConfig();

  if (id && !current) return <div className="zpage"><p>Company not found.</p></div>;

  const toField = (f: any) => ({
    ...f,
    span: ["address", "location", "sez"].includes(f.key) ? 2 : ["textarea", "custom"].includes(f.type) ? 4 : 1,
    onChange: f.autofill,
    ...(f.key === "routes" ? { label: "Routes" } : {}),
  });

  const sections = SECTIONS.map(([icon, title, keys]) => ({
    icon,
    title,
    fields: keys.map((k) => fields.find((f) => f.key === k)).filter(Boolean).map(toField),
  }));

  const initial = Object.fromEntries(fields.map((f) => {
    const v = current?.[f.key];
    if (f.key === "sez") return [f.key, v ?? { isSez: current?.lutNo ? "Yes" : "", lutNo: current?.lutNo || "" }];
    if (f.type === "date") return [f.key, v ? toInput(v) : ""];
    return [f.key, v ?? (f.type === "file" || f.type === "custom" ? [] : f.default ?? "")];
  }));

  const save = async (data: any) => {
    fields.forEach((f) => { if (f.type === "date" && data[f.key]) data[f.key] = fromInput(data[f.key]); });
    Object.assign(data, cleanRoutes(data));
    companyStore.set((p: any[]) => (current
      ? p.map((r) => (r.id === current.id ? { ...r, ...data } : r))
      : [{ ...data, id: nextId(p, "CO") }, ...p]));
    toast.success(current ? "Company updated" : "Company added");
    nav("/companies");
  };

  return (
    <EntryForm key={id || "new"} title={current ? "Edit Company" : "Add Company"} listPath="/companies" manageLabel="Manage Companies"
      sections={sections} initial={initial} onSubmit={save} saveLabel={current ? "Update Company" : "Save Company"}
      validate={(f: any) => validate(f, current?.id, rows)} />
  );
}