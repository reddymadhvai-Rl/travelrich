import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  Car, UserRound, Landmark, FileCheck2, Camera, ClipboardList, Wrench,
  HeartPulse, Sparkles, Fuel, TriangleAlert, List, Lock, ChevronDown,
} from "lucide-react";
import SearchSelect from "../../components/Select";
import { Menu } from "../../components/DataPage";
import { localToday } from "../../utils/helpers";
import { toMobile, validateVehicle, vehicleDetailRules, vVehicleDoc } from "../../common/validation";
import { statusText } from "../../utils/helpers";
import { useMasterRows } from "../../redux/stores/masterHooks";
import SeatingSelect from "../../components/SeatingSelect";
import { toast } from "../../components/Toast";
import { apiError } from "../../redux/api/masterApi";
import {
  useVehicles, useVehiclesLoaded, saveVehicle, daysLeft,
} from "../../redux/stores/vehicleStore";
import { vehicleSectionApi, SECTION_DEFS, TOOL_KEYS, AID_KEYS } from "../../redux/api/vehicleSectionApi";
import FuelLogs from "../../components/FuelLogs";
import FilePreview from "../../components/FilePreview";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { getVehicleById } from "../../redux/slices/vehicleSlice";
import { vehicleApi } from "../../redux/api/vehicleApi";
import PageLoader from "../../components/Loader";

/* Wire this to your auth/role check. Sections marked "Top Management only" are hidden when false. */
const IS_TOP_MANAGEMENT = true;

const MAX_IMAGE_KB = 500;

/* Form tabs, in the order they are filled */
const SECTIONS: any[] = [
  ["basic", "Basic Vehicle Information", Car],
  ["ownership", "Ownership Details", UserRound],
  ["finance", "Finance & Hypothecation Details", Landmark],
  ["docs", "Vehicle Documents & Validity", FileCheck2],
  ["maint", "Maintenance Checklist", Sparkles],
  ["photos", "Vehicle Photographs & Attachments", Camera],
  ["office", "Internal Office Use", ClipboardList],
  ["tools", "Tools & Equipment", Wrench],
  ["aid", "First Aid Kit Essentials & Validity", HeartPulse],
  ["fuel", "Fuel", Fuel],
];
const OWNERSHIP = ["Company-owned", "Leased", "Attached"];
const YN = ["Yes", "No"];
const AC_TYPES = ["AC", "Non-AC"];
const HYPO_STATUS = ["Loan active", "Loan closed"];

/* keeps an already-saved value visible even if it is not in the list */
const withCurrent = (list, v) => (v && !list.includes(v) ? [v, ...list] : list);

/* Tools & equipment (Yes/No) – labels in the same order as TOOL_KEYS */
const TOOL_LABELS = ["Stepney / Spare Tyre", "Stepney Rod", "Jack", "Jack Rod", "Wheel Spanner", "Tow Rod",
  "Tool Kit", "Torch", "Reflective Warning Triangle", "Fire Extinguisher", "Safety Hammer", "Umbrella"];
const TOOLS = TOOL_KEYS.map((k, i) => [k, TOOL_LABELS[i]]);

/* Tool keys that are NOT mandatory */
const OPTIONAL_TOOLS = ["umbrella"];

/* First aid kit items (Yes/No) – labels in the same order as AID_KEYS */
const AID_LABELS = ["Adhesive Bandages (Band-Aids)", "Sterile Gauze Pads", "Cotton Roll", "Roller Bandage", "Crepe Bandage",
  "Antiseptic Solution", "Medical Adhesive Tape", "Scissors", "Burn Dressing / Burn Gel", "Antiseptic Cream"];
const FIRST_AID = AID_KEYS.map((k, i) => [k, AID_LABELS[i]]);

/* Maintenance items – date of provision */
const MAINT_PROVIDED = [
  ["docsFile", "Vehicle Documents File"], ["cloths", "Cleaning Cloths"], ["mop", "Mop"],
  ["bucket", "Bucket"], ["brush", "Cleaning Brush"],
];
/* Maintenance items that are mandatory (the rest are optional) */
const MAINT_REQUIRED = ["docsFile"];

/* Maintenance items – last washed date */
const MAINT_WASH = [
  ["seatWash", "Seat Washing", "Quarterly"],
  ["seatCoverWash", "Seat Cover Washing", "Monthly"],
  ["curtainWash", "Curtains Washing", "Once every 2 months"],
];

/* Documents that carry an expiry date (used for alerts) */
const DOC_EXPIRIES = [
  ["permitExpiry", "Permit"], ["fitnessExpiry", "Fitness Certificate"], ["insuranceExpiry", "Insurance"],
  ["roadTaxExpiry", "Road Tax"], ["pucExpiry", "PUC"], ["cityPolicePermitExpiry", "City Police Permit"],
  ["tempPermitExpiry", "Temporary Permit"], ["labourLicenceExpiry", "Labour Licence"],
];

const toolBlank = Object.fromEntries(TOOLS.map(([k]) => [`tool_${k}`, ""]));
const aidBlank = Object.fromEntries(FIRST_AID.map(([k]) => [`fa_${k}`, ""]));
const toolDateBlank = Object.fromEntries(TOOLS.map(([k]) => [`toolDate_${k}`, ""]));
const aidDateBlank = Object.fromEntries(FIRST_AID.map(([k]) => [`faValid_${k}`, ""]));
const provBlank = Object.fromEntries(MAINT_PROVIDED.map(([k]) => [`m_${k}`, ""]));
const washBlank = Object.fromEntries(MAINT_WASH.map(([k]) => [`m_${k}`, ""]));

const BLANK = {
  /* Basic vehicle information */
  regNo: "", make: "", model: "", type: "", seats: "", seatsId: "", mfgMonth: "", regDate: "",
  chassisNo: "", engineNo: "", status: "Active",
  /* Ownership details */
  ownership: "Company-owned", ownerName: "", ownerContact: "", ownerAddress: "",
  /* Finance & hypothecation (Top Management only) */
  financier: "", loanAccountNo: "", loanAmount: "", emiSchedule: "", emiTenure: "", balanceMonths: "",
  emiAmount: "", emiDeductionDate: "", outstandingPrincipal: "", hypothecationStatus: "",
  assetValue: "",
  /* Vehicle documents & validity */
  rcNo: "", rcDoc: "",
  permitExpiry: "", permitDistricts: "", permitDoc: "",
  fitnessExpiry: "", fitnessDoc: "",
  insuranceNo: "", insuranceStart: "", insuranceExpiry: "", insuranceExpiryTime: "", insurancePremium: "", insuranceDoc: "",
  roadTaxExpiry: "", roadTaxDoc: "",
  pucExpiry: "", pucDoc: "",
  cityPolicePermitExpiry: "", cityPolicePermitDoc: "",
  tempPermitExpiry: "", tempPermitCities: "", tempPermitDistricts: "", tempPermitState: "", tempPermitDoc: "",
  labourLicenceExpiry: "", labourLicenceDoc: "",
  /* Photographs */
  photoFront: "", photoRear: "", photoLeft: "", photoRight: "",
  photoInteriorFront: "", photoInteriorBack: "",
  duration: "",
  /* Internal office use */
  inductionDate: "", client: "", route: "",
  rentalType: "", monthlyRental: "", rentalDuration: "",
  gps: "", gpsDeviceNo: "", cctv: "", cctvDeviceNo: "", rfid: "", rfidNo: "",
  /* Tools & equipment */
  ...toolBlank, ...toolDateBlank, toolsInspectionDate: "", toolsRemarks: "",
  /* First aid kit */
  ...aidBlank, ...aidDateBlank, aidInspectionDate: "", aidRemarks: "",
  /* Maintenance */
  ...provBlank, ...washBlank,
};

/* ISO yyyy-mm-dd <-> local Date (avoids timezone shifts) */
const toDate = (s) => (s ? new Date(`${s}T00:00:00`) : null);
const toIso = (d) => (d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` : "");

/* "yyyy-mm" <-> local Date (first day of the month) */
const toMonthDate = (s) => (s ? new Date(`${s}-01T00:00:00`) : null);
const toMonthIso = (d) => (d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}` : "");

/* Year list for the month picker header (current year back 40 years) */
const MONTH_PICKER_YEARS = (() => {
  const y = new Date().getFullYear();
  return Array.from({ length: 41 }, (_, i) => y - i);
})();

const ageText = (ym) => {
  if (!ym) return null;
  const [y, m] = ym.split("-").map(Number);
  const now = new Date();
  const months = (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m);
  if (months < 0) return null;
  return `Vehicle age: ${Math.floor(months / 12)} yr ${months % 12} mo`;
};

/* Only the active tab's section is visible. Inactive ones stay mounted (hidden) so every field is still validated. */
function Section({ active, locked = false, children }: any) {
  return (
    <section className="vf-sec" style={active ? undefined : { display: "none" }}>
      <fieldset disabled={locked} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        <div className="vf-grid">{children}</div>
      </fieldset>
    </section>
  );
}

/* waits for the vehicle, so Edit opens already filled in. A vehicle missing from the list is loaded by id. */
export default function VehicleForm() {
  const { id } = useParams();
  const { key: visit } = useLocation();
  const dispatch = useAppDispatch();
  const vehicles = useVehicles();
  const { loaded, error, selected } = useAppSelector((st) => st.vehicles);
  const inList = id ? vehicles.find((v) => v.id === id) : null;
  const vehicle = inList || (id && selected?.id === id ? selected : null);
  const [tried, setTried] = useState("");

  useEffect(() => {
    if (id && !vehicle && (loaded || error)) dispatch(getVehicleById(id)).finally(() => setTried(id));
  }, [id, !!vehicle, loaded, error]); // eslint-disable-line react-hooks/exhaustive-deps

  if (id && !vehicle && tried !== id) return <PageLoader label="Loading vehicle…" />;
  return <VehicleFormInner key={id || visit} vehicle={vehicle} />;
}

function VehicleFormInner({ vehicle }: any) {
  const { id } = useParams();
  const nav = useNavigate();
  const vehicles = useVehicles();
  /* Add stays on this page: once Basic is saved, `added` holds the new vehicle and the form works like Edit */
  const [added, setAdded] = useState<any>(null);
  const existing = id ? vehicle : added;
  const [createdNoId, setCreatedNoId] = useState(false); // saved, but the server did not give us its id
  const [form, setForm] = useState<any>(() => {
    if (!existing) return BLANK;
    const f = { ...BLANK, ...existing };
    /* older records saved all three in one field – show that value under Cities */
    if (f.tempPermitPlaces && !f.tempPermitCities) f.tempPermitCities = f.tempPermitPlaces;
    delete f.tempPermitPlaces;
    f.status = f.status === "Inactive" ? "Inactive" : "Active"; // the API only has active / inactive
    return f;
  });
  const [errors, setErrors] = useState<any>({});
  /* section tabs: "loading" | "ok" | "error". A tab that did not load is locked so blanks never overwrite saved data. */
  const [status, setStatus] = useState<any>(() => Object.fromEntries(Object.keys(SECTION_DEFS).map((k) => [k, "loading"])));
  const [loadErrors, setLoadErrors] = useState<any>({});
  const [saveError, setSaveError] = useState<any>(null); // { tab, message }
  const [saved, setSaved] = useState<string[]>([]); // section tabs that already have data on the server
  const location = useLocation();

  const loadSection = async (section) => {
    setStatus((p) => ({ ...p, [section]: "loading" }));
    try {
      const values = await vehicleSectionApi.get(id!, section);
      setForm((p) => ({ ...p, ...values }));
      setStatus((p) => ({ ...p, [section]: "ok" }));
      if (Object.keys(values).length) setSaved((p) => (p.includes(section) ? p : [...p, section]));
    } catch (err) {
      setLoadErrors((p) => ({ ...p, [section]: apiError(err, "No response from the server") }));
      setStatus((p) => ({ ...p, [section]: "error" }));
    }
  };
  useEffect(() => { if (id) Object.keys(SECTION_DEFS).forEach(loadSection); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  /* Master Data: Vehicle Make, Vehicle Model (under the make) and Vehicle Type = Vehicle Category */
  const makeRows = useMasterRows("vehicleMake");
  const modelRows = useMasterRows("vehicleModels");
  const typeRows = useMasterRows("vehicleCategory");
  const [saving, setSaving] = useState<any>(false);
  const [tab, setTab] = useState<any>(() => (id && location.state?.tab) || "basic");

  /* expired / expiring-soon documents, computed from this form's own expiry fields.
     Must stay above the early return (Rules of Hooks). */
  const docs = useMemo(() => {
    const expired = [], soon = [];
    DOC_EXPIRIES.forEach(([k, l]) => {
      const d = daysLeft(form[k]);
      if (d === null) return;
      if (d < 0) expired.push(l); else if (d <= 30) soon.push(l);
    });
    return { expired, soon };
  }, [form]);

  if (id && !existing) {
    return (
      <div className="zpage">
        <div className="zcard vf-empty">Vehicle not found. <button className="zbtn" onClick={() => nav("/vehicles")}>Back to Vehicles</button></div>
      </div>
    );
  }

  const set = (k, v) => {
    setForm((p) => ({
      ...p,
      [k]: v,
      /* changing Make clears the old Model */
      ...(k === "make" && v !== p.make ? { model: "" } : {}),
      /* choosing No clears that item's date */
      ...(k.startsWith("tool_") && v !== "Yes" ? { [k.replace("tool_", "toolDate_")]: "" } : {}),
      ...(k.startsWith("fa_") && v !== "Yes" ? { [k.replace("fa_", "faValid_")]: "" } : {}),
    }));
    setErrors((p) => ({ ...p, [k]: undefined }));
  };

  const isCompany = form.ownership === "Company-owned";
  /* makes come from the Vehicle Make master; the built-in list is only a fallback while it is empty */
  const same = (a, b) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();
  const makeOptions = withCurrent(makeRows.map((r) => r.title), form.make);
  const modelOptions = withCurrent(modelRows.filter((r) => same(r.vehicleMake, form.make)).map((r) => r.name), form.model);
  const typeOptions = withCurrent(typeRows.map((r) => r.name), form.type);

  const onFile = (k) => (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const bad = vVehicleDoc(f);
    if (bad) { setErrors((p) => ({ ...p, [k]: bad })); return; }
    set(k, f);
  };
  const onImage = (k) => (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) { setErrors((p) => ({ ...p, [k]: "Please choose an image file" })); return; }
    if (f.size > MAX_IMAGE_KB * 1024) { setErrors((p) => ({ ...p, [k]: `Image must be under ${MAX_IMAGE_KB} KB` })); return; }
    set(k, f);
  };

  /* every field rendered in this pass is mandatory unless marked optional
     (conditional fields only when visible) */
  const shown = [];
  /* which tab each field lives in (filled while the sections render) – used to jump to the first tab with an error */
  const fieldSec: any = {};
  let curSec = "basic";
  const mark = (id) => { curSec = id; return null; };
  const visibleSections = SECTIONS.filter(([id]) => id !== "finance" || IS_TOP_MANAGEMENT);
  /* Tabs open one after another: a tab is open when it already has data, or every tab before it has.
     A section that failed to load does not hold back the ones after it. */
  const done = (sid) => (sid === "basic" ? !!existing : saved.includes(sid) || status[sid] === "error");
  const locked = (sid) => {
    if (sid === "basic") return false;
    if (!existing) return true;
    const at = visibleSections.findIndex(([x]) => x === sid);
    return !saved.includes(sid) && !visibleSections.slice(0, at).every(([x]) => done(x));
  };

  const validate = (tabs: string[]) => {
    const e: any = {};
    shown.filter(([k]) => tabs.includes(fieldSec[k])).forEach(([k, l]) => { if (!String(form[k] ?? "").trim()) e[k] = `${l.replace(/\s*\(.*?\)/g, "")} is required`; });
    /* format rules for the other tabs – a "required" message set above is kept */
    Object.entries(vehicleDetailRules(form)).forEach(([k, m]) => { if (!e[k]) e[k] = m; });
    /* Basic Vehicle Information: one set of rules (common/validation.ts) */
    if (tabs.includes("basic")) {
      Object.entries(validateVehicle(form, vehicles.filter((v) => v.id !== existing?.id))).forEach(([k, m]) => {
        if (m) e[k] = m; else delete e[k];
      });
    }
    /* only report problems on the tabs being saved */
    Object.keys(e).forEach((k) => { if (!tabs.includes(fieldSec[k])) delete e[k]; });
    return e;
  };

  /* request body of the Basic tab; null when a master record cannot be matched */
  const basicBody = () => {
    /* the form holds NAMES, the API wants the master ids */
    const make = makeRows.find((r) => same(r.title, form.make));
    const model = modelRows.find((r) => same(r.name, form.model) && same(r.vehicleMake, form.make));
    const type = typeRows.find((r) => same(r.name, form.type));
    const idErr: any = {};
    if (make?.id === undefined) idErr.make = "Selected vehicle make was not found in Master Data";
    if (model?.id === undefined) idErr.model = "Selected vehicle model was not found under this make";
    if (type?.id === undefined) idErr.type = "Selected vehicle type was not found in Vehicle Category";
    if (Object.keys(idErr).length) { setErrors(idErr); setTab("basic"); return null; }
    return {
      vehicleNumber: form.regNo.trim().toUpperCase(),
      vehicleMakeId: Number(make.id),
      vehicleModelId: Number(model.id),
      vehicleTypeId: Number(type.id),
      seatingCapacityId: Number(form.seatsId),
      manufactureMonthYear: form.mfgMonth,
      registrationDate: form.regDate,
      chassisNumber: form.chassisNo.replace(/\s/g, "").toUpperCase(),
      engineNumber: form.engineNo.replace(/\s/g, "").toUpperCase(),
      status: form.status !== "Inactive",
    };
  };

  const titleOf = (sid) => SECTIONS.find(([x]) => x === sid)?.[1];

  /* each tab saves only its own data, then opens the next tab */
  const submit = async (ev) => {
    ev.preventDefault();
    const current = tab;
    const e = validate([current]);
    setErrors(e);
    if (Object.keys(e).length) {
      setTimeout(() => document.querySelector(".vf-err")?.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
      return;
    }
    const body = current === "basic" ? basicBody() : null;
    if (current === "basic" && !body) return;

    setSaving(true);
    setSaveError(null);
    try {
      const res: any = current === "basic" ? await saveVehicle(body!, existing?.id) : await vehicleSectionApi.save(existing!.id, current, form);
      toast.success(res?.message || "Saved successfully");
      if (!existing) {
        /* create returns no id, so find the new vehicle by its number and continue with the other tabs */
        const newId = res?.id ?? res?.data?.id ?? (await vehicleApi.findIdByNumber(body!.vehicleNumber));
        if (newId) {
          setAdded({ id: String(newId) });
          setStatus(Object.fromEntries(Object.keys(SECTION_DEFS).map((k) => [k, "ok"]))); // a new vehicle has nothing to load
          setTab("ownership");
          setSaving(false);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        else {
          setCreatedNoId(true); // stay here; saving again would create a duplicate
          setSaveError({ tab: "basic", message: "" });
          setSaving(false);
        }
        return;
      }
      if (current !== "basic") {
        setSaved((p) => (p.includes(current) ? p : [...p, current]));
        /* swap the chosen files for the saved file links, so they are not uploaded twice */
        vehicleSectionApi.get(existing.id, current).then((values) => setForm((p) => ({ ...p, ...values }))).catch(() => {});
      }
      const next = visibleSections[visibleSections.findIndex(([x]) => x === current) + 1];
      if (next) { setTab(next[0]); window.scrollTo({ top: 0, behavior: "smooth" }); }
    } catch (err) {
      const message = apiError(err, "Could not save");
      setSaveError({ tab: current, message }); // stay on the tab so nothing is lost
      toast.error(`${titleOf(current)}: ${message}`);
    }
    setSaving(false);
  };

  /* checks one typed field when the user leaves it */
  const touch = (k) => { if (String(form[k] ?? "").trim()) setErrors((p) => ({ ...p, [k]: validate([tab])[k] })); };

  /* field helper
     props.optional -> not mandatory (no asterisk, skipped in validation)
     props.disabled -> not mandatory either */
  /* expiry / valid-until: no past days (an already expired saved date stays selectable)
     registration, handover, inspection, induction, maintenance: no future days */
  const minDay = (k) => {
    if (!/Expiry$|^faValid_/.test(k)) return undefined;
    const today = toDate(localToday())!;
    const cur = toDate(form[k]);
    return cur && cur < today ? cur : today;
  };
  const maxDay = (k) => (/^(regDate|inductionDate|toolsInspectionDate|aidInspectionDate)$|^toolDate_|^m_/.test(k) ? new Date() : undefined);

  const F = (k, label, props: any = {}) => {
    fieldSec[k] = curSec;
    if (!props.disabled && !props.optional) shown.push([k, label]);
    const nm = label.replace(/\s*\(.*?\)/g, "").toLowerCase();
    const noPh = props.type === "date" || props.type === "month" || props.type === "time";
    const ph = props.placeholder ?? (noPh ? undefined : `Enter ${nm}`);
    return (
      <div key={k} className={`zf ${errors[k] ? "vf-err" : ""}`} style={props.wide ? { gridColumn: "1 / -1" } : undefined}>
        <label htmlFor={`v_${k}`}>{label}{!props.optional && <span className="zreq">*</span>}</label>
        {props.type === "month" ? (
          <DatePicker
            id={`v_${k}`} selected={toMonthDate(form[k])} onChange={(d: any) => set(k, toMonthIso(d))}
            dateFormat="MM/yyyy" placeholderText="mm/yyyy" isClearable autoComplete="off"
            showIcon toggleCalendarOnIconClick
            showMonthYearPicker showFullMonthYearPicker
            maxDate={new Date()}
            wrapperClassName="vf-dp"
            renderCustomHeader={({ date, changeYear, decreaseYear, increaseYear, prevYearButtonDisabled, nextYearButtonDisabled }) => (
              <div className="vf-mp-head">
                <button type="button" onClick={decreaseYear} disabled={prevYearButtonDisabled} aria-label="Previous year">‹</button>
                <select value={date.getFullYear()} onChange={(e) => changeYear(Number(e.target.value))}>
                  {MONTH_PICKER_YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
                <button type="button" onClick={increaseYear} disabled={nextYearButtonDisabled} aria-label="Next year">›</button>
              </div>
            )} />
        ) : props.type === "date" ? (
          <DatePicker
            id={`v_${k}`} selected={toDate(form[k])} onChange={(d: any) => set(k, toIso(d))}
            dateFormat="dd/MM/yyyy" placeholderText="dd/mm/yyyy" isClearable={!props.disabled} disabled={props.disabled} autoComplete="off"
            showIcon toggleCalendarOnIconClick
            showMonthDropdown showYearDropdown dropdownMode="select" scrollableYearDropdown yearDropdownItemNumber={40}
            minDate={minDay(k)} maxDate={maxDay(k)}
            wrapperClassName="vf-dp" />
        ) : props.render ? (
          props.render
        ) : props.options ? (
          k === "status" || props.native ? (
            <select id={`v_${k}`} value={form[k]} onChange={(e) => set(k, e.target.value)}>
              <option value="">{`Select ${nm}`}</option>
              {props.options.map((o) => <option key={o} value={o}>{statusText(o)}</option>)}
            </select>
          ) : (
            <SearchSelect id={`v_${k}`} value={form[k]} options={props.options} placeholder={`Search ${nm}`}
              onChange={(v) => set(k, v)} />
          )
        ) : props.textarea ? (
          <textarea id={`v_${k}`} rows={2} value={form[k]} placeholder={ph} maxLength={props.maxLength} onBlur={() => touch(k)} onChange={(e) => set(k, e.target.value)} />
        ) : (
          <input id={`v_${k}`} type={props.type || "text"} value={form[k]} placeholder={ph}
            min={props.type === "number" ? 0 : undefined} step={props.step}
            disabled={props.disabled} readOnly={props.readOnly} inputMode={props.type === "tel" ? "numeric" : undefined} maxLength={props.maxLength} onBlur={() => touch(k)} onChange={(e) => set(k, props.type === "tel" ? toMobile(e.target.value) : props.upper ? e.target.value.toUpperCase() : e.target.value)} />
        )}
        {props.hint && <small className="vf-hint">{props.hint}</small>}
        {errors[k] && <small className="zerr">{errors[k]}</small>}
      </div>
    );
  };

  const YNF = (k, label, optional = false) => F(k, label, { options: YN, native: true, optional });

  /* file upload field – holds a new File, or the URL of the saved file */
  const fileBox = (k, accept, onChange, clear) => (
    <label className={`vf-file ${form[k] ? "has" : ""}`} htmlFor={`v_${k}`}>
      <input id={`v_${k}`} className="vf-file-input" type="file" accept={accept} onChange={onChange}
        onClick={(e: any) => { e.target.value = ""; }} />
      <span className="vf-file-btn">Choose file</span>
      <span className="vf-file-name">{form[k] ? (form[k] instanceof File ? form[k].name : "Saved file") : "No file chosen"}</span>
      {form[k] instanceof File && (
        <button type="button" className="vf-file-clear" aria-label="Remove file" title="Remove"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); clear(); }}>×</button>
      )}
    </label>
  );
  const U = (k, label, accept = ".pdf,.jpg,.jpeg,.png", optional = false) => (
    (fieldSec[k] = curSec),
    !optional && shown.push([k, label]),
    <div className={`zf ${errors[k] ? "vf-err" : ""}`}>
      <label htmlFor={`v_${k}`}>{label}{!optional && <span className="zreq">*</span>}</label>
      {fileBox(k, accept, onFile(k), () => set(k, ""))}
      {typeof form[k] === "string" && form[k] && <a href={form[k]} target="_blank" rel="noreferrer">View saved file</a>}
      {errors[k] && <small className="zerr">{errors[k]}</small>}
    </div>
  );

  const exp = (k) => {
    const d = daysLeft(form[k]);
    return d === null ? null : d < 0 ? `Expired ${-d} day(s) ago` : d <= 30 ? `Expires in ${d} day(s)` : null;
  };

  return (
    <div className="zpage vf">

      <div className="vf-top">
        <div>
          <h2>{id ? "Edit Vehicle" : "Add New Vehicle"}</h2>
          {existing && <p>Vehicle ID: <b>{existing.id}</b></p>}
          <p><span className="zreq">*</span> Fields marked with * are mandatory.</p>
        </div>
        <button type="button" className="zbtn vf-manage" onClick={() => nav("/vehicles")}><List size={15} /> Manage Vehicles</button>
      </div>

      <div className="vf-tabbar">
        {/* first 5 tabs are shown, the rest are under "More" */}
        <div className="ztabs" style={{ flex: "0 1 auto" }}>
          {visibleSections.slice(0, 5).map(([id, title, Icon]) => (
            <button type="button" key={id} className={tab === id ? "on" : ""} disabled={locked(id)}
              style={locked(id) ? { opacity: 0.45, cursor: "not-allowed" } : undefined}
              title={locked(id) ? "Save the previous tab first" : undefined}
              onClick={() => setTab(id)}>
              <Icon size={16} />{title}
            </button>
          ))}
        </div>
        <Menu align="right" fixed trigger={(open) => {
          const current = visibleSections.slice(5).find(([id]) => id === tab);
          return (
            <button type="button" aria-expanded={open}
              style={{ display: "inline-flex", alignItems: "center", gap: 7, height: "100%", padding: "12px 10px", background: "none", border: 0, borderBottom: `3px solid ${current ? "#f26b00" : "transparent"}`, color: current ? "var(--zb)" : "#292c38", whiteSpace: "nowrap", cursor: "pointer" }}>
              {current ? current[1] : "More"}
              <ChevronDown size={16} style={{ transform: open ? "rotate(180deg)" : "none" }} />
            </button>
          );
        }}>
          {visibleSections.slice(5).map(([id, title, Icon]) => (
            <button type="button" key={id} className={tab === id ? "on" : ""} disabled={locked(id)}
              style={locked(id) ? { opacity: 0.45, cursor: "not-allowed" } : undefined}
              title={locked(id) ? "Save the previous tab first" : undefined}
              onClick={() => setTab(id)}>
              <Icon size={16} />{title}
            </button>
          ))}
        </Menu>
      </div>

      <form onSubmit={submit} noValidate>
        {/* 1–9 */}
        <Section active={tab === "basic"}>
          {mark("basic")}
          {F("regNo", "Vehicle Number", { required: true, placeholder: "TS09AB1234", upper: true, maxLength: 15 })}
          {F("make", "Vehicle Make / Maker's Name", { options: makeOptions })}
          {F("model", "Vehicle Model / Maker's Classification", {
            options: modelOptions,
            hint: form.make ? undefined : "Select Make first",
          })}
          {F("type", "Vehicle Type", { required: true, options: typeOptions })}
          {F("seatsId", "Seating Capacity (P+D)", { required: true, render: <SeatingSelect id="v_seatsId" value={form.seatsId} savedName={form.seats} onChange={(v) => set("seatsId", v)} /> })}
          {F("mfgMonth", "Month & Year of Manufacture", { type: "month", hint: ageText(form.mfgMonth) })}
          {F("regDate", "Date of Registration", { type: "date" })}
          {F("chassisNo", "Chassis Number", { upper: true, maxLength: 17 })}
          {F("engineNo", "Engine Number", { upper: true, maxLength: 25 })}
          {F("status", "Vehicle Status", { options: ["Active", "Inactive"] })}
        </Section>

        {/* 10–13 */}
        <Section active={tab === "ownership"} locked={status.ownership !== "ok"}>
          {mark("ownership")}
          {F("ownership", "Vehicle Ownership", { required: true, options: OWNERSHIP, native: true })}
          {F("ownerName", "Registered Owner Name")}
          {F("ownerContact", "Owner Contact Number", { type: "tel", placeholder: "10-digit mobile number" })}
          {F("ownerAddress", "Owner Address", { textarea: true, wide: true, maxLength: 250 })}
        </Section>

        {/* 14–22 */}
        {IS_TOP_MANAGEMENT && (
          <Section active={tab === "finance"} locked={status.finance !== "ok"}>
            {mark("finance")}
            {F("financier", "Financier / Bank Name")}
            {F("loanAccountNo", "Loan Account Number")}
            {F("loanAmount", "Total Loan Amount (₹)", { type: "number", step: "0.01" })}
            {U("emiSchedule", "EMI Schedule (attachment)")}
            {F("emiTenure", "EMI Tenure (months)", { type: "number" })}
            {F("balanceMonths", "Balance Months to be Paid", { type: "number" })}
            {F("emiAmount", "EMI Amount per Month (₹)", { type: "number", step: "0.01" })}
            {F("emiDeductionDate", "EMI Deduction Date (day of month)", { type: "number", placeholder: "e.g. 5" })}
            {F("outstandingPrincipal", "Outstanding Principal Amount (₹)", { type: "number", step: "0.01", hint: "Update after each EMI payment" })}
            {F("hypothecationStatus", "Hypothecation Status", { options: HYPO_STATUS, native: true })}
            {isCompany && F("assetValue", "Asset Value (₹)", {
              type: "number", step: "0.01",
              hint: "Depreciates 30% per year (financial year) – company-owned fleet only",
            })}
          </Section>
        )}

        {/* 23–35 */}
        <Section active={tab === "docs"} locked={status.docs !== "ok"}>
          {mark("docs")}
          <p className="vf-sub">Attach a document for every entry.</p>
          {F("rcNo", "Registration Certificate (RC) Number")}
          {U("rcDoc", "RC Attachment")}

          {F("permitExpiry", "Permit Expiry Date", { type: "date", hint: exp("permitExpiry") || "Expires every 5 years" })}
          {F("permitDistricts", "Permit Districts", { placeholder: "Districts covered by the permit" })}
          {U("permitDoc", "Permit Attachment")}

          {F("fitnessExpiry", "Fitness Certificate Expiry Date", { type: "date", hint: exp("fitnessExpiry") || "Expires every 2 years" })}
          {U("fitnessDoc", "Fitness Certificate Attachment")}

          {F("insuranceNo", "Insurance Policy Number")}
          {F("insuranceStart", "Insurance Start Date", { type: "date" })}
          {F("insuranceExpiry", "Insurance Expiry Date", { type: "date", hint: exp("insuranceExpiry") || "Period of insurance – expires yearly" })}
          {F("insuranceExpiryTime", "Insurance Expiry Time", { type: "time" })}

          {F("insurancePremium", "Insurance Premium per Year (GST incl.) (₹)", { type: "number", step: "0.01" })}
          {U("insuranceDoc", "Insurance Attachment")}

          {F("roadTaxExpiry", "Road Tax Expiry Date", { type: "date", hint: exp("roadTaxExpiry") || "Expires quarterly (every 3 months)" })}
          {U("roadTaxDoc", "Road Tax Attachment")}

          {F("pucExpiry", "PUC Certificate Expiry Date", { type: "date", hint: exp("pucExpiry") || "Expires yearly; new vehicles renew 6 months after registration" })}
          {U("pucDoc", "PUC Attachment")}

          {F("cityPolicePermitExpiry", "City Police Permit Expiry Date", { type: "date", hint: exp("cityPolicePermitExpiry") || "Expires every 6 months" })}
          {U("cityPolicePermitDoc", "City Police Permit Attachment")}

          {/* Temporary Permit – all fields are optional */}
          {F("tempPermitExpiry", "Temporary Permit Expiry Date", { type: "date", optional: true, hint: exp("tempPermitExpiry") })}
          {F("tempPermitCities", "Temporary Permission Cities", { optional: true })}
          {F("tempPermitDistricts", "Temporary Permission Districts", { optional: true })}
          {F("tempPermitState", "Temporary Permission State", { optional: true })}
          {U("tempPermitDoc", "Temporary Permit Attachment", ".pdf,.jpg,.jpeg,.png", true)}

          {F("labourLicenceExpiry", "Labour Licence Expiry Date", { type: "date", hint: exp("labourLicenceExpiry") || "Renews yearly" })}
          {U("labourLicenceDoc", "Labour Licence Attachment")}

          {(docs.expired.length > 0 || docs.soon.length > 0) && (
            <div className="vf-alert" style={{ gridColumn: "1 / -1" }}>
              <TriangleAlert size={16} />
              <span>
                {docs.expired.length > 0 && <>Expired: <b>{docs.expired.join(", ")}</b>. </>}
                {docs.soon.length > 0 && <>Expiring within 30 days: <b>{docs.soon.join(", ")}</b>.</>}
              </span>
            </div>
          )}
        </Section>

        {/* 36–38 */}
        <Section active={tab === "photos"} locked={status.photos !== "ok"}>
          {mark("photos")}
          {[
            ["photoFront", "Front-side"], ["photoRear", "Rear-side"],
            ["photoLeft", "Left-side"], ["photoRight", "Right-side"],
            ["photoInteriorFront", "Interior Front"], ["photoInteriorBack", "Interior Back"],
          ].map(([k, l]) => (
            (fieldSec[k] = curSec),
            shown.push([k, `${l} Photograph`]),
            <div key={k} className={`zf ${errors[k] ? "vf-err" : ""}`}>
              <label htmlFor={`v_${k}`}>{l} Photograph<span className="zreq">*</span></label>
              {fileBox(k, "image/*", onImage(k), () => set(k, ""))}
              <small className="vf-hint">JPG / PNG, max {MAX_IMAGE_KB} KB</small>
              {form[k] && <FilePreview file={form[k]} alt={`${l} view`} />}
              {errors[k] && <small className="zerr">{errors[k]}</small>}
            </div>
          ))}

          {F("duration", "Duration", { placeholder: "e.g. 12 months" })}
        </Section>

        {/* 39–45 */}
        <Section active={tab === "office"} locked={status.office !== "ok"}>
          {mark("office")}
          {F("inductionDate", "Vehicle Induction Date", { type: "date" })}
          {F("client", "Assigned Client / Location")}
          {F("route", "Assigned Route")}
          {IS_TOP_MANAGEMENT && (
            <>
              {F("rentalType", "Rental Operation Type", { options: AC_TYPES, native: true })}
              {F("monthlyRental", "Monthly Rental / Contract Amount (₹)", { type: "number", step: "0.01" })}
              {F("rentalDuration", "Contract Duration", { placeholder: "e.g. 12 months" })}
            </>
          )}
          {YNF("gps", "GPS Installed")}
          {F("gpsDeviceNo", "GPS ID", {
            placeholder: form.gps === "Yes" ? "Enter GPS ID" : "Select Yes in GPS Installed",
            disabled: form.gps !== "Yes",
          })}
          {YNF("cctv", "CCTV Installed")}
          {F("cctvDeviceNo", "CCTV ID", {
            placeholder: form.cctv === "Yes" ? "Enter CCTV ID" : "Select Yes in CCTV Installed",
            disabled: form.cctv !== "Yes",
          })}
          {YNF("rfid", "RFID Installed")}
          {F("rfidNo", "RFID ID", {
            placeholder: form.rfid === "Yes" ? "Enter RFID ID" : "Select Yes in RFID Installed",
            disabled: form.rfid !== "Yes",
          })}
        </Section>

        {/* 46–59 */}
        <Section active={tab === "tools"} locked={status.tools !== "ok"}>
          {mark("tools")}
          {TOOLS.map(([k, l]) => [
            YNF(`tool_${k}`, l, OPTIONAL_TOOLS.includes(k)),
            F(`toolDate_${k}`, `${l} – Handover Date`, { type: "date", disabled: form[`tool_${k}`] !== "Yes", optional: OPTIONAL_TOOLS.includes(k) || form[`tool_${k}`] !== "Yes" }),
          ])}
          {F("toolsInspectionDate", "Last Inspection Date", { type: "date" })}
          {F("toolsRemarks", "Remarks", { textarea: true, wide: true, maxLength: 500 })}
        </Section>

        {/* 60–71 */}
        <Section active={tab === "aid"} locked={status.aid !== "ok"}>
          {mark("aid")}
          {FIRST_AID.map(([k, l]) => [
            YNF(`fa_${k}`, l),
            F(`faValid_${k}`, `${l} – Valid Until`, { type: "date", disabled: form[`fa_${k}`] !== "Yes", optional: form[`fa_${k}`] !== "Yes", hint: exp(`faValid_${k}`) }),
          ])}
          {F("aidInspectionDate", "Last Inspection Date", { type: "date" })}
          {F("aidRemarks", "Remarks", { textarea: true, wide: true, maxLength: 500 })}
        </Section>

        {/* 72–79 */}
        <Section active={tab === "maint"} locked={status.maint !== "ok"}>
          {mark("maint")}
          <p className="vf-sub">Date of provision</p>
          {MAINT_PROVIDED.map(([k, l]) =>
            F(`m_${k}`, `${l} – Date Provided`, { type: "date", optional: !MAINT_REQUIRED.includes(k) })
          )}
          <p className="vf-sub">Washing schedule</p>
          {MAINT_WASH.map(([k, l, freq]) => F(`m_${k}`, `${l} – Last Done`, { type: "date", hint: `Frequency: ${freq}` }))}
        </Section>

        {status[tab] === "loading" && existing && <p className="vf-hint">Loading saved details…</p>}
        {status[tab] === "error" && existing && (
          <div className="vf-alert">
            <TriangleAlert size={16} />
            <span>Saved details could not be loaded, so this tab is locked. {loadErrors[tab]}</span>
            <button type="button" className="zbtn" onClick={() => loadSection(tab)}>Retry</button>
          </div>
        )}

        {saveError?.tab === tab && (
          <div className="vf-alert">
            <TriangleAlert size={16} />
            <span>{createdNoId
              ? "The vehicle was saved, but the server's vehicle list did not return it, so the next tabs cannot be opened."
              : `Not saved – ${saveError.message}`}</span>
          </div>
        )}

        {tab !== "fuel" && (
          <div className="vf-actions">
            <button className="zbtn" type="submit" disabled={saving || createdNoId || (!!existing && tab !== "basic" && status[tab] !== "ok")}>
              {saving ? "Saving…" : "Save & Next"}
            </button>
            <button className="zbtn ghost" type="button" onClick={() => nav("/vehicles")}>Cancel</button>
          </div>
        )}
      </form>

      {tab === "fuel" && existing && (
        <FuelLogs vehicleId={String(existing.id)} onDone={() => nav("/vehicles", { state: { toast: "Vehicle details submitted" } })} />
      )}
    </div>
  );
}