import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Building2, UserRound, Landmark, MapPin, FileText, Route } from "lucide-react";
import EntryForm from "../../components/EntryForm";
import { toast } from "../../components/Toast";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { getAllCompanies, getCompanyById, createCompany, updateCompany } from "../../redux/slices/companySlice";
import { useCompanyConfig, cleanRoutes } from "./CompanyList";
import { localToday } from "../../utils/helpers";
import PageLoader from "../../components/Loader";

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
  const dispatch = useAppDispatch();
  const { items: rows, loaded } = useAppSelector((st) => st.companies);
  const [current, setCurrent] = useState<any>(null);
  const [loadError, setLoadError] = useState("");
  const { fields, validate } = useCompanyConfig();

  useEffect(() => { if (!loaded) dispatch(getAllCompanies()); }, []); // eslint-disable-line  (duplicate name check)
  useEffect(() => {
    let live = true;
    setCurrent(null); setLoadError("");
    if (id) dispatch(getCompanyById(id)).unwrap().then((r) => live && setCurrent(r)).catch((m) => live && setLoadError(m));
    return () => { live = false; };
  }, [id, dispatch]);

  if (id && loadError) return <div className="zpage"><p>{loadError}</p></div>;
  if (id && String(current?.id) !== id) return <PageLoader label="Loading company…" />;

  const toField = (f: any) => ({
    ...f,
    span: ["address", "location", "sez"].includes(f.key) ? 2 : ["textarea", "custom"].includes(f.type) ? 4 : 1,
    onChange: f.autofill,
    ...(f.maxToday ? { maxDate: () => localToday() } : {}),
    ...(f.minKey ? { minDate: (form) => form[f.minKey] || undefined } : {}),
    ...(f.key === "routes" ? { label: "Routes" } : {}),
  });

  const sections = SECTIONS.map(([icon, title, keys]) => ({
    icon,
    title,
    fields: keys.map((k) => fields.find((f) => f.key === k)).filter(Boolean).map(toField),
  }));

  const initial = Object.fromEntries(fields.map((f) => {
    const v = current?.[f.key];
    if (f.key === "sez") return [f.key, v ?? { isSez: "", lutNo: "" }];
    return [f.key, v ?? (f.type === "custom" ? [] : "")];
  }));

  const save = async (data: any) => {
    const form = { ...data, ...cleanRoutes(data) };
    try {
      const res = await dispatch(current ? updateCompany({ id: current.id, form }) : createCompany(form)).unwrap();
      toast.success(res?.message || (current ? "Company updated" : "Company added"));
      nav("/companies");
    } catch (m) {
      toast.error(String(m)); // stay on the form so nothing is lost
    }
  };

  return (
    <EntryForm key={id || "new"} title={current ? "Edit Company" : "Add Company"} listPath="/companies" manageLabel="Manage Companies"
      sections={sections} initial={initial} onSubmit={save} saveLabel={current ? "Update Company" : "Save Company"}
      validate={(f: any) => validate(f, current?.id, rows)} />
  );
}
