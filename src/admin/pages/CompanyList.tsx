import { Building2, UserRound, Phone, Mail, Landmark, MapPin, Activity } from "lucide-react";
import DataPage from "../../components/DataPage";
import RouteRows, { routeText } from "../../components/RouteRows";
import PenaltyRows, { penaltyText, validatePenalties, cleanPenalties } from "../../components/PenaltyRows";
import LocationPicker, { locationText } from "../../components/LocationPicker";
import { vText, vPerson, vMobileReq, vEmailList, vGst, vUnique } from "../../common/validation";
import { useAppDispatch } from "../../redux/hooks";
import { getCompanyById } from "../../redux/slices/companySlice";

const box = { width: "100%", height: 40, padding: "0 10px", border: "1px solid #d8dee9", borderRadius: 8, background: "#fff", color: "#1f2937" };

const isEmpty = (v: any): boolean => {
  if (Array.isArray(v)) return v.length === 0;
  if (v && typeof v === "object") return !Object.values(v).some(Boolean);
  return !String(v ?? "").trim();
};

/* SEZ Yes / No, with LUT No only for Yes: each takes one form column */
function SezFields({ value, onChange, invalid }: any) {
  const isSez = value?.isSez || "";
  const lutNo = value?.lutNo || "";
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", columnGap: 16, alignItems: "start" }}>
      <select style={invalid && !isSez ? { ...box, borderColor: "#e0314b" } : box} value={isSez} aria-label="SEZ company" aria-invalid={!!invalid && !isSez}
        onChange={(e) => onChange({ isSez: e.target.value, lutNo: e.target.value === "Yes" ? lutNo : "" })}>
        <option value="">Select Yes / No</option>
        <option value="Yes">Yes</option>
        <option value="No">No</option>
      </select>

      {isSez === "Yes" && (
        <div style={{ position: "relative" }}>
          {/* label sits above the input, level with the other field labels */}
          <label htmlFor="lutNo" style={{ position: "absolute", bottom: "calc(100% + 6px)", left: 0, fontSize: 14, whiteSpace: "nowrap" }}>
            <span>LUT No (SEZ companies only)<span style={{ color: "#e11d48" }}>*</span></span>
          </label>
          <input id="lutNo" style={invalid && !lutNo.trim() ? { ...box, borderColor: "#e0314b" } : box} value={lutNo} placeholder="Enter LUT number" aria-invalid={!!invalid && !lutNo.trim()}
            onChange={(e) => onChange({ isSez, lutNo: e.target.value })} />
        </div>
      )}
    </div>
  );
}

const validateSez = (s: any) => {
  if (!s?.isSez) return "Select Yes or No";
  if (s.isSez === "Yes" && !s.lutNo?.trim()) return "LUT No is required";
  return "";
};

const ROUTE_KEYS = ["routeName", "seating", "shift", "shiftTiming", "monthlyKm", "mode"];

const validateRoutes = (routes: any[] = []) => {
  if (!routes.length) return "Add at least one route";
  for (const [i, r] of routes.entries()) {
    if (ROUTE_KEYS.some((k) => !String(r[k] ?? "").trim())) return `Fill all fields in Route ${i + 1}`;
    if (!r.packages?.length) return `Select AC / Non-AC in Route ${i + 1}`;
    if (r.packages.some((p: any) => !p.amount || !p.kmpl)) return `Enter package amount and KMPL in Route ${i + 1}`;
  }
  return "";
};

/* shared by the list (columns / View) and the full page form */
export function useCompanyConfig() {
  const fields: any[] = [
    { key: "name", label: "Client Name", half: true },
    { key: "contactPerson", label: "Company POC Name", half: true },
    { key: "contactNumber", label: "POC Contact Details", type: "tel", placeholder: "Enter 10 digit contact number", half: true },
    { key: "email", label: "POC Mail IDs", placeholder: "a@company.com, b@company.com", half: true },
    { key: "gstNumber", label: "GST Details", placeholder: "36AABCT1234F1Z5", half: true, autofill: (v) => ({ gstNumber: String(v).toUpperCase() }) },
    { key: "address", label: "Company Address (Service Location)", type: "textarea" },
    { key: "location", label: "Company Location ", type: "custom", render: (v, set, invalid) => <LocationPicker value={v} onChange={set} invalid={invalid} />, display: locationText },
    { key: "codeLocation", label: "Code Location", half: true },
    { key: "sez", label: "SEZ Company (Yes / No)", type: "custom", render: (v, set, invalid) => <SezFields value={v} onChange={set} invalid={invalid} />, display: (v) => (v?.isSez === "Yes" ? `Yes, LUT No: ${v.lutNo}` : v?.isSez || "N/A") },
    { key: "pocDesignation", label: "Company POC Department / Designation", half: true },
    { key: "serviceSince", label: "Service Since", placeholder: "2013", half: true },
    { key: "agreementDate", label: "Agreement Date", type: "date", half: true, maxToday: true },
    { key: "agreementValidity", label: "Agreement Valid Till", type: "date", half: true, minKey: "agreementDate" },
    { key: "addendumDates", label: "Addendum Dates", half: true },
    { key: "dieselRate", label: "Agreement Diesel Rate (₹)", half: true },
    { key: "workingDays", label: "No. of Working Days", placeholder: "12/13/14 days (Tue, Wed, Thu)", half: true },
    { key: "routes", label: "Assign Routes", type: "custom", render: (v, set, invalid) => <RouteRows value={v} onChange={set} invalid={invalid} />, display: routeText },
    { key: "penaltyClauses", label: "Penalty Clauses", type: "custom", render: (v, set, invalid) => <PenaltyRows value={v} onChange={set} invalid={invalid} />, display: penaltyText },
  ].map((f) => ({ ...f, required: true }));

  const validate = (f, editId, all) => {
    const errors: any = Object.fromEntries(fields.map((x) => [x.key, isEmpty(f[x.key]) ? `${x.label} is required` : ""]));
    const check = (key: string, rule: () => string) => { errors[key] = errors[key] || rule(); };

    check("name", () => vText(f.name, "Company name", { min: 2, max: 100, re: /^[A-Za-z0-9][A-Za-z0-9 .,&'()-]*$/, reMsg: "Company name can contain only letters, numbers, spaces and . , & ' ( ) -" })
      || vUnique(f.name, all.filter((x) => x.id !== editId).map((x) => x.name), "Company"));
    check("contactPerson", () => vPerson(f.contactPerson, "Contact person"));
    check("contactNumber", () => vMobileReq(f.contactNumber, "Contact number"));
    check("email", () => vEmailList(f.email, "POC Mail IDs"));
    check("serviceSince", () => (/^(19|20)\d{2}$/.test(String(f.serviceSince).trim()) ? "" : "Enter a year, e.g. 2013"));
    check("location", () => (f.location?.lat === "" || f.location?.lat == null ? "Pick the location from the suggestions" : ""));
    check("gstNumber", () => vGst(f.gstNumber));
    check("address", () => vText(f.address, "Address", { min: 5, max: 250 }));
    check("dieselRate", () => (/^\d+(\.\d{1,2})?$/.test(String(f.dieselRate).trim()) ? "" : "Enter a valid number"));
    errors.sez = validateSez(f.sez);
    errors.routes = validateRoutes(f.routes);
    errors.penaltyClauses = validatePenalties(f.penaltyClauses);
    return errors;
  };

  return { fields, validate };
}

export const cleanRoutes = (d: any) => ({
  routes: (d.routes || []).filter((r) => r.routeName?.trim()),
  routeNames: (d.routes || []).map((r) => r.routeName).filter(Boolean).join(", "),
  lutNo: d.sez?.isSez === "Yes" ? d.sez.lutNo.trim() : "",
  penaltyClauses: cleanPenalties(d.penaltyClauses),
});

/* Companies list */
export default function CompaniesPage() {
  const { fields, validate } = useCompanyConfig();
  const dispatch = useAppDispatch();
  return (
    <DataPage
      title="Companies" singular="Company" idPrefix="CO" master="companies" validate={validate} noDuplicate onlyFilters={["name", "codeLocation"]}
      listKeys={["id", "name", "codeLocation", "contactPerson", "contactNumber", "serviceSince", "routeCount"]}
      loadRow={(r) => dispatch(getCompanyById(r.id)).unwrap().catch((message) => { throw { response: { data: { message } } }; })}
      subtitle="Company details – contact person, GST / PAN and address"
      tabs={[{ label: "All Companies", icon: Building2 }]}
      columns={[
        { key: "id", label: "ID", id: true },
        { key: "name", label: "Client Name", icon: Building2, primary: true },
        { key: "codeLocation", label: "Code Location", icon: MapPin },
        { key: "pocDesignation", label: "POC Department", icon: UserRound },
        { key: "contactPerson", label: "POC Name", icon: UserRound },
        { key: "contactNumber", label: "POC Contact", icon: Phone },
        { key: "email", label: "POC Mail ID", icon: Mail },
        { key: "gstNumber", label: "GST Details", icon: Landmark },
        { key: "serviceSince", label: "Service Since", icon: Activity },
        { key: "routeCount", label: "Routes", icon: MapPin },
      ]}
      fields={fields}
      newPath="/companies/new" editPath={(r) => `/companies/${r.id}/edit`}
    />
  );
}