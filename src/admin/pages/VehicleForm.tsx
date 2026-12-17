import { Fragment, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  Car, UserRound, Landmark, FileCheck2, Camera, ClipboardList, Wrench,
  HeartPulse, Sparkles, Fuel, TriangleAlert, List, Lock, MoreHorizontal,
} from "lucide-react";
import SearchSelect from "../../components/Select";
import { toMobile, validateVehicle } from "../../common/validation";
import { statusText } from "../../utils/helpers";
import { useMasterRows } from "../../redux/stores/masterHooks";
import { toast } from "../../components/Toast";
import { apiError } from "../../redux/api/masterApi";
import {
  useVehicles, useVehiclesLoaded, saveVehicle, daysLeft,
} from "../../redux/stores/vehicleStore";

/* Wire this to your auth/role check. Sections marked "Top Management only" are hidden when false. */
const IS_TOP_MANAGEMENT = true;

const MAX_IMAGE_KB = 500;

/* Form sections. Those listed in TAB_IDS are real tabs; the rest sit under the More menu. */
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
const TAB_IDS = ["basic", "ownership", "finance", "docs", "maint"];
/* Every tab can be opened. Only the tabs in VALIDATED_TABS are validated and saved –
   add an id there when that tab's API is ready. */
const ENABLED_TABS = SECTIONS.map(([id]) => id);
const VALIDATED_TABS = ["basic"];

const OWNERSHIP = ["Company-owned", "Individual-owned", "Hired"];
const YN = ["Yes", "No"];
const AC_TYPES = ["AC", "Non-AC"];
const HYPO_STATUS = ["Loan active", "Loan closed"];

/* keeps an already-saved value visible even if it is not in the list */
const withCurrent = (list, v) => (v && !list.includes(v) ? [v, ...list] : list);

/* Tools & equipment (Yes/No + date of handover) */
const TOOLS = [
  ["stepney", "Stepney / Spare Tyre"], ["stepneyRod", "Stepney Rod"], ["jack", "Jack"],
  ["jackRod", "Jack Rod"], ["spanner", "Wheel Spanner"], ["towRod", "Tow Rod"],
  ["toolKit", "Tool Kit"], ["torch", "Torch"], ["triangle", "Reflective Warning Triangle"],
  ["extinguisher", "Fire Extinguisher"], ["hammer", "Safety Hammer"], ["umbrella", "Umbrella"],
];

/* Tool keys that are NOT mandatory */
const OPTIONAL_TOOLS = ["umbrella"];

/* First aid kit items (Yes/No + validity) */
const FIRST_AID = [
  ["bandages", "Adhesive Bandages (Band-Aids)"], ["gauze", "Sterile Gauze Pads"], ["cotton", "Cotton Roll"],
  ["roller", "Roller Bandage"], ["crepe", "Crepe Bandage"], ["antisepticSol", "Antiseptic Solution"],
  ["tape", "Medical Adhesive Tape"], ["scissors", "Scissors"], ["burn", "Burn Dressing / Burn Gel"],
  ["antisepticCream", "Antiseptic Cream"],
];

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

const toolBlank = Object.fromEntries(TOOLS.flatMap(([k]) => [[`tool_${k}`, ""], [`tool_${k}_date`, ""]]));
const aidBlank = Object.fromEntries(FIRST_AID.flatMap(([k]) => [[`fa_${k}`, ""], [`fa_${k}_valid`, ""]]));
const provBlank = Object.fromEntries(MAINT_PROVIDED.map(([k]) => [`m_${k}`, ""]));
const washBlank = Object.fromEntries(MAINT_WASH.map(([k]) => [`m_${k}`, ""]));

const BLANK = {
  /* Basic vehicle information */
  regNo: "", make: "", model: "", type: "", seats: "", mfgMonth: "", regDate: "",
  chassisNo: "", engineNo: "", status: "Active",
  /* Ownership details */
  ownership: "Company-owned", ownerName: "", ownerContact: "", ownerAddress: "",
  /* Finance & hypothecation (Top Management only) */
  financier: "", loanAccountNo: "", loanAmount: "", emiSchedule: "", emiTenure: "", balanceMonths: "",
  emiAmount: "", emiDeductionDate: "", outstandingPrincipal: "", hypothecationStatus: "", loanClosureDate: "",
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
  ...toolBlank, toolsInspectionDate: "", toolsRemarks: "",
  /* First aid kit */
  ...aidBlank, aidInspectionDate: "", aidRemarks: "",
  /* Maintenance */
  ...provBlank, ...washBlank,
  /* Fuel */
  fuelDate: "", fuelLitres: "", fuelRate: "", odometer: "", mileage: "",
  adblueDate: "", adblueLitres: "", adblueRate: "",
};

const NUM = [
  "loanAmount", "emiTenure", "balanceMonths", "emiAmount", "emiDeductionDate", "outstandingPrincipal",
  "assetValue", "insurancePremium", "monthlyRental", "fuelLitres", "fuelRate", "odometer", "mileage",
  "adblueLitres", "adblueRate",
];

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
function Section({ active, children }: any) {
  return (
    <section className="vf-sec" style={active ? undefined : { display: "none" }}>
      <div className="vf-grid">{children}</div>
    </section>
  );
}

/* waits for the vehicle list, so Edit opens already filled in */
export default function VehicleForm() {
  const { id } = useParams();
  useVehicles();
  const loaded = useVehiclesLoaded();
  if (id && !loaded) return <div className="zpage"><div className="zcard vf-empty">Loading vehicle…</div></div>;
  return <VehicleFormInner key={id || "new"} />;
}

function VehicleFormInner() {
  const { id } = useParams();
  const nav = useNavigate();
  const vehicles = useVehicles();
  const existing = id ? vehicles.find((v) => v.id === id) : null;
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
  /* Master Data: Vehicle Make, Vehicle Model (under the make) and Vehicle Type = Vehicle Category */
  const makeRows = useMasterRows("vehicleMake");
  const modelRows = useMasterRows("vehicleModels");
  const typeRows = useMasterRows("vehicleCategory");
  const [saving, setSaving] = useState<any>(false);
  const [tab, setTab] = useState<any>("basic");
  const [filtersOpen, setFiltersOpen] = useState<any>(false);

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
    }));
    setErrors((p) => ({ ...p, [k]: undefined }));
  };

  const isCompany = form.ownership === "Company-owned";
  const loanClosed = form.hypothecationStatus === "Loan closed";
  /* makes come from the Vehicle Make master; the built-in list is only a fallback while it is empty */
  const same = (a, b) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();
  const makeOptions = withCurrent(makeRows.map((r) => r.title), form.make);
  const modelOptions = withCurrent(modelRows.filter((r) => same(r.vehicleMake, form.make)).map((r) => r.name), form.model);
  const typeOptions = withCurrent(typeRows.map((r) => r.name), form.type);

  const onFile = (k) => (e) => {
    const f = e.target.files?.[0];
    if (f) set(k, f.name);
  };
  const onImage = (k) => (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) { setErrors((p) => ({ ...p, [k]: "Please choose an image file" })); return; }
    if (f.size > MAX_IMAGE_KB * 1024) { setErrors((p) => ({ ...p, [k]: `Image must be under ${MAX_IMAGE_KB} KB` })); return; }
    const r = new FileReader();
    r.onload = () => set(k, r.result);
    r.readAsDataURL(f);
  };

  /* every field rendered in this pass is mandatory unless marked optional
     (conditional fields only when visible) */
  const shown = [];
  /* which tab each field lives in (filled while the sections render) – used to jump to the first tab with an error */
  const fieldSec: any = {};
  let curSec = "basic";
  const mark = (id) => { curSec = id; return null; };
  const visibleSections = SECTIONS.filter(([id]) => id !== "finance" || IS_TOP_MANAGEMENT);
  const tabSections = visibleSections.filter(([id]) => TAB_IDS.includes(id));
  const filterSections = visibleSections.filter(([id]) => !TAB_IDS.includes(id));

  const validate = () => {
    const e: any = {};
    shown.filter(([k]) => VALIDATED_TABS.includes(fieldSec[k])).forEach(([k, l]) => { if (!String(form[k] ?? "").trim()) e[k] = `${l.replace(/\s*\(.*?\)/g, "")} is required`; });
    if (form.ownerContact && !/^\d{10}$/.test(form.ownerContact.replace(/\D/g, "").slice(-10)))
      e.ownerContact = "Enter a valid 10-digit contact number";
    if (form.insuranceStart && form.insuranceExpiry && form.insuranceExpiry < form.insuranceStart) e.insuranceExpiry = "Expiry is before start date";
    if (form.emiTenure !== "" && form.balanceMonths !== "" && Number(form.balanceMonths) > Number(form.emiTenure)) e.balanceMonths = "Cannot exceed EMI tenure";
    if (form.emiDeductionDate !== "" && (Number(form.emiDeductionDate) < 1 || Number(form.emiDeductionDate) > 31)) e.emiDeductionDate = "Enter a day between 1 and 31";
    NUM.forEach((k) => { if (form[k] !== "" && Number(form[k]) < 0) e[k] = "Must be 0 or more"; });
    /* Basic Vehicle Information: one set of rules (common/validation.ts) */
    Object.entries(validateVehicle(form, vehicles.filter((v) => v.id !== existing?.id))).forEach(([k, m]) => {
      if (m) e[k] = m; else delete e[k];
    });
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const errSecs = new Set(Object.keys(e).filter((k) => e[k]).map((k) => fieldSec[k] || "basic"));
      const first = visibleSections.find(([sid]) => errSecs.has(sid));
      if (first) { setTab(first[0]); setFiltersOpen(false); }
      setTimeout(() => document.querySelector(".vf-err")?.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
      return;
    }
    /* the form holds NAMES, the API wants the master ids */
    const make = makeRows.find((r) => same(r.title, form.make));
    const model = modelRows.find((r) => same(r.name, form.model) && same(r.vehicleMake, form.make));
    const type = typeRows.find((r) => same(r.name, form.type));
    const idErr: any = {};
    if (make?.id === undefined) idErr.make = "Selected vehicle make was not found in Master Data";
    if (model?.id === undefined) idErr.model = "Selected vehicle model was not found under this make";
    if (type?.id === undefined) idErr.type = "Selected vehicle type was not found in Vehicle Category";
    if (Object.keys(idErr).length) { setErrors(idErr); return; }
    const body = {
      vehicleNumber: form.regNo.trim().toUpperCase(),
      vehicleMakeId: Number(make.id),
      vehicleModelId: Number(model.id),
      vehicleTypeId: Number(type.id),
      seatingCapacity: form.seats.replace(/\s+/g, ""), // "5 + 1" -> "5+1"
      manufactureMonthYear: form.mfgMonth,
      registrationDate: form.regDate,
      chassisNumber: form.chassisNo.replace(/\s/g, "").toUpperCase(),
      engineNumber: form.engineNo.replace(/\s/g, "").toUpperCase(),
      status: form.status !== "Inactive",
    };
    setSaving(true);
    try {
      const res: any = await saveVehicle(body, existing?.id);
      nav("/vehicles", { state: { toast: res?.message || (existing ? "Vehicle updated successfully" : "Vehicle added successfully") } });
    } catch (err) {
      toast.error(apiError(err, "Could not save the vehicle")); // stay on the form so nothing is lost
      setSaving(false);
    }
  };

  /* field helper
     props.optional -> not mandatory (no asterisk, skipped in validation)
     props.disabled -> not mandatory either */
  const F = (k, label, props: any = {}) => {
    fieldSec[k] = curSec;
    if (!props.disabled && !props.optional) shown.push([k, label]);
    const nm = label.replace(/\s*\(.*?\)/g, "").toLowerCase();
    const noPh = props.type === "date" || props.type === "month" || props.type === "time";
    const ph = props.placeholder ?? (noPh ? undefined : `Enter ${nm}`);
    return (
      <div className={`zf ${errors[k] ? "vf-err" : ""}`} style={props.wide ? { gridColumn: "1 / -1" } : undefined}>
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
            dateFormat="dd/MM/yyyy" placeholderText="dd/mm/yyyy" isClearable autoComplete="off"
            showIcon toggleCalendarOnIconClick
            showMonthDropdown showYearDropdown dropdownMode="select" scrollableYearDropdown yearDropdownItemNumber={40}
            wrapperClassName="vf-dp" />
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
          <textarea id={`v_${k}`} rows={2} value={form[k]} placeholder={ph} onChange={(e) => set(k, e.target.value)} />
        ) : (
          <input id={`v_${k}`} type={props.type || "text"} value={form[k]} placeholder={ph}
            min={props.type === "number" ? 0 : undefined} step={props.step}
            disabled={props.disabled} readOnly={props.readOnly} inputMode={props.type === "tel" ? "numeric" : undefined} onChange={(e) => set(k, props.type === "tel" ? toMobile(e.target.value) : e.target.value)} />
        )}
        {props.hint && <small className="vf-hint">{props.hint}</small>}
        {errors[k] && <small className="zerr">{errors[k]}</small>}
      </div>
    );
  };

  const YNF = (k, label, optional = false) => F(k, label, { options: YN, native: true, optional });

  /* file upload field – stores the file name */
  const fileBox = (k, accept, onChange, clear) => (
    <label className={`vf-file ${form[k] ? "has" : ""}`} htmlFor={`v_${k}`}>
      <input id={`v_${k}`} className="vf-file-input" type="file" accept={accept} onChange={onChange}
        onClick={(e: any) => { e.target.value = ""; }} />
      <span className="vf-file-btn">Choose file</span>
      <span className="vf-file-name">{form[k] ? (form[k].startsWith("data:") ? "Image selected" : form[k]) : "No file chosen"}</span>
      {form[k] && (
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
      {errors[k] && <small className="zerr">{errors[k]}</small>}
    </div>
  );

  const exp = (k) => {
    const d = daysLeft(form[k]);
    return d === null ? null : d < 0 ? `Expired ${-d} day(s) ago` : d <= 30 ? `Expires in ${d} day(s)` : null;
  };

  return (
    <div className="zpage vf">
      <style>{`
        .vf .zf textarea {
          width: 100%; box-sizing: border-box; min-height: 72px; padding: 9px 12px;
          border: 1px solid #d6dbe3; border-radius: 6px; background: #fff; color: inherit;
          font: inherit; font-size: 14px; line-height: 1.4; resize: vertical; outline: none;
          transition: border-color .15s, box-shadow .15s;
        }
        .vf .zf textarea:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,.12); }
        .vf .zf .vf-file-input { position: absolute; width: 1px; height: 1px; opacity: 0; overflow: hidden; pointer-events: none; }
        .vf .zf .vf-file {
          display: flex; align-items: center; gap: 10px; width: 100%; box-sizing: border-box;
          min-height: 38px; padding: 4px 10px 4px 4px; border: 1px solid #d6dbe3; border-radius: 6px;
          background: #fff; cursor: pointer; transition: border-color .15s, box-shadow .15s;
        }
        .vf .zf label.vf-file { display: flex; margin: 0; font-weight: 400; }
        .vf .zf .vf-file:hover { border-color: #2563eb; }
        .vf .zf .vf-file:focus-within { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,.12); }
        .vf .zf .vf-file-btn {
          flex: none; padding: 6px 12px; border-radius: 6px; background: #eef2f7;
          color: #1e293b; font-size: 13px; font-weight: 500;
        }
        .vf .zf .vf-file-name {
          flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
          color: #94a3b8; font-size: 13px;
        }
        .vf .zf .vf-file.has .vf-file-name { color: #334155; }
        .vf .zf .vf-file-clear {
          flex: none; border: 0; background: transparent; color: #94a3b8; font-size: 18px;
          line-height: 1; cursor: pointer; padding: 0 2px;
        }
        .vf .zf .vf-file-clear:hover { color: #dc2626; }
        .vf .vf-dp { width: 100%; display: block; }
        .vf .react-datepicker-popper { z-index: 50; }
        .vf .vf-dp .react-datepicker__view-calendar-icon input { padding-left: 12px; padding-right: 60px; }
        .vf .vf-dp .react-datepicker__input-container .react-datepicker__calendar-icon {
          left: auto; right: 4px; top: 50%; transform: translateY(-50%); color: #94a3b8; fill: currentColor;
        }
        .vf .vf-dp .react-datepicker__close-icon { right: 28px; }
        .vf .zf input[readonly] { background: #f1f5f9; color: #475569; cursor: default; }
        .vf .zf input:disabled { background: #f1f5f9; color: #94a3b8; cursor: not-allowed; }
        .vf .vf-lock {
          display: inline-flex; align-items: center; gap: 4px; margin-left: 10px; padding: 2px 8px;
          border-radius: 999px; background: #fef3c7; color: #92400e; font-size: 11px; font-weight: 500;
        }
        .vf .vf-sub { grid-column: 1 / -1; margin: 6px 0 0; font-size: 13px; font-weight: 600; color: #475569; }
        .vf .vf-mp-head {
          display: flex; align-items: center; justify-content: center; gap: 8px; padding: 6px 0;
        }
        .vf .vf-mp-head select {
          width: auto; padding: 4px 8px; border: 1px solid #d6dbe3; border-radius: 6px;
          background: #fff; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer;
        }
        .vf .vf-mp-head button {
          border: 0; background: transparent; font-size: 20px; line-height: 1; cursor: pointer;
          color: #475569; padding: 0 8px;
        }
        .vf .vf-mp-head button:disabled { opacity: .35; cursor: not-allowed; }
        .vf .react-datepicker__month-text { width: 4.6rem; padding: 6px 0; }
        .vf .vf-tabbar {
          display: flex; align-items: stretch; gap: 8px; margin-bottom: 12px; padding: 0 12px;
          background: #fff; border: 1px solid var(--zline, #e2e8f0); border-radius: 6px; overflow: visible;
        }
        .vf .vf-tabbar .ztabs { flex: 1; min-width: 0; padding: 0; border: 0; scrollbar-width: none; overflow-x: auto; flex-wrap: nowrap; }
        .vf .vf-tabbar .ztabs::-webkit-scrollbar { display: none; }
        .vf .vf-tabbar .ztabs button { flex: none; white-space: nowrap; }
        .vf .vf-filt { position: relative; flex: none; display: flex; align-items: stretch; padding-left: 10px; border-left: 1px solid var(--zline, #e2e8f0); }
        .vf .vf-filt-btn {
          display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; padding: 12px 10px;
          background: none; border: 0; border-bottom: 3px solid transparent; border-radius: 0; box-shadow: none;
          color: #292c38; font: inherit; font-size: 13.5px; font-weight: 500; margin-bottom: -1px; cursor: pointer;
        }
        .vf .vf-filt-btn:hover { color: var(--zb, #2563eb); }
        .vf .vf-filt-btn.on { color: var(--zb, #2563eb); border-bottom-color: #f26b00; }
        .vf .vf-filt-back { position: fixed; inset: 0; z-index: 55; }
        .vf .vf-filt-menu {
          position: absolute; right: 0; top: calc(100% + 4px); z-index: 60; min-width: 270px; padding: 4px;
          background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; box-shadow: 0 10px 28px rgba(15,23,42,.14);
        }
        .vf .vf-filt-menu button {
          display: flex; align-items: center; gap: 8px; width: 100%; padding: 9px 12px; border: 0; border-radius: 6px;
          background: transparent; color: #334155; font: inherit; font-size: 14px; text-align: left; cursor: pointer;
        }
        .vf .vf-filt-menu button:hover { background: #f1f5f9; }
        .vf .vf-tabbar .ztabs button:disabled, .vf .vf-filt-btn:disabled, .vf .vf-filt-menu button:disabled {
          opacity: .4; cursor: not-allowed; color: #64748b; background: none; border-bottom-color: transparent;
        }
        .vf .vf-tabbar .ztabs button:disabled:hover, .vf .vf-filt-btn:disabled:hover { color: #64748b; background: none; }
        .vf .vf-filt-menu button.on { background: #eff6ff; color: #2563eb; font-weight: 600; }
      `}</style>
      <div className="vf-top">
        <div>
          <h2>{existing ? "Edit Vehicle" : "Add New Vehicle"}</h2>
          {existing && <p>Vehicle ID: <b>{existing.id}</b></p>}
          <p><span className="zreq">*</span> Fields marked with * are mandatory.</p>
        </div>
        <button type="button" className="zbtn vf-manage" onClick={() => nav("/vehicles")}><List size={15} /> Manage Vehicles</button>
      </div>

      <div className="vf-tabbar">
        <div className="ztabs">
          {tabSections.map(([id, title, Icon]) => (
            <button type="button" key={id} className={tab === id ? "on" : ""} disabled={!ENABLED_TABS.includes(id)}
              title={ENABLED_TABS.includes(id) ? undefined : "Not available yet"}
              onClick={() => { setTab(id); setFiltersOpen(false); }}>
              <Icon size={16} />{title}
            </button>
          ))}
        </div>
        {filterSections.length > 0 && (
          <div className="vf-filt">
            <button type="button" className={`vf-filt-btn ${filterSections.some(([id]) => id === tab) ? "on" : ""}`}
              onClick={() => setFiltersOpen((o) => !o)} disabled={!filterSections.some(([id]) => ENABLED_TABS.includes(id))} title={filterSections.some(([id]) => ENABLED_TABS.includes(id)) ? undefined : "Not available yet"} aria-haspopup="menu" aria-expanded={filtersOpen}>
              <MoreHorizontal size={18} />
              {filterSections.find(([id]) => id === tab)?.[1] || "More"}
            </button>
            {filtersOpen && (
              <>
                <div className="vf-filt-back" onClick={() => setFiltersOpen(false)} />
                <div className="vf-filt-menu" role="menu">
                  {filterSections.map(([id, title, Icon]) => (
                    <button type="button" role="menuitem" key={id} className={tab === id ? "on" : ""} disabled={!ENABLED_TABS.includes(id)}
                      onClick={() => { setTab(id); setFiltersOpen(false); }}>
                      <Icon size={15} />{title}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <form onSubmit={submit} noValidate>
        {/* 1–9 */}
        <Section active={tab === "basic"}>
          {mark("basic")}
          {F("regNo", "Vehicle Number", { required: true, placeholder: "TS09AB1234" })}
          {F("make", "Vehicle Make / Maker's Name", { options: makeOptions })}
          {F("model", "Vehicle Model / Maker's Classification", {
            options: modelOptions,
            hint: form.make ? undefined : "Select Make first",
          })}
          {F("type", "Vehicle Type", { required: true, options: typeOptions })}
          {F("seats", "Seating Capacity (P+D)", { required: true, placeholder: "e.g. 7+1, 7+2 or 4" })}
          {F("mfgMonth", "Month & Year of Manufacture", { type: "month", hint: ageText(form.mfgMonth) })}
          {F("regDate", "Date of Registration", { type: "date" })}
          {F("chassisNo", "Chassis Number")}
          {F("engineNo", "Engine Number")}
          {F("status", "Vehicle Status", { options: ["Active", "Inactive"] })}
        </Section>

        {/* 10–13 */}
        <Section active={tab === "ownership"}>
          {mark("ownership")}
          {F("ownership", "Vehicle Ownership", { required: true, options: OWNERSHIP, native: true })}
          {F("ownerName", "Registered Owner Name")}
          {F("ownerContact", "Owner Contact Number", { type: "tel", placeholder: "10-digit mobile number" })}
          {F("ownerAddress", "Owner Address", { textarea: true, wide: true })}
        </Section>

        {/* 14–22 */}
        {IS_TOP_MANAGEMENT && (
          <Section active={tab === "finance"}>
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
            {loanClosed && F("loanClosureDate", "Loan Closure Date", { type: "date" })}
            {isCompany && F("assetValue", "Asset Value (₹)", {
              type: "number", step: "0.01",
              hint: "Depreciates 30% per year (financial year) – company-owned fleet only",
            })}
          </Section>
        )}

        {/* 23–35 */}
        <Section active={tab === "docs"}>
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
        <Section active={tab === "photos"}>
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
              {form[k] && <img src={form[k]} alt={`${l} view`} style={{ marginTop: 6, maxHeight: 90, borderRadius: 6, objectFit: "cover" }} />}
              {errors[k] && <small className="zerr">{errors[k]}</small>}
            </div>
          ))}

          {F("duration", "Duration", { placeholder: "e.g. 12 months" })}
        </Section>

        {/* 39–45 */}
        <Section active={tab === "office"}>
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
        <Section active={tab === "tools"}>
          {mark("tools")}
          {TOOLS.map(([k, l]) => {
            const opt = OPTIONAL_TOOLS.includes(k);
            return (
              <Fragment key={k}>
                {YNF(`tool_${k}`, l, opt)}
                {form[`tool_${k}`] === "Yes" && F(`tool_${k}_date`, `${l} – Handover Date`, { type: "date", optional: opt })}
              </Fragment>
            );
          })}
          {F("toolsInspectionDate", "Last Inspection Date", { type: "date" })}
          {F("toolsRemarks", "Remarks", { textarea: true, wide: true })}
        </Section>

        {/* 60–71 */}
        <Section active={tab === "aid"}>
          {mark("aid")}
          {FIRST_AID.map(([k, l]) => (
            <Fragment key={k}>
              {YNF(`fa_${k}`, l)}
              {form[`fa_${k}`] === "Yes" && F(`fa_${k}_valid`, `${l} – Valid Until`, { type: "date", hint: exp(`fa_${k}_valid`) })}
            </Fragment>
          ))}
          {F("aidInspectionDate", "Last Inspection Date", { type: "date" })}
          {F("aidRemarks", "Remarks", { textarea: true, wide: true })}
        </Section>

        {/* 72–79 */}
        <Section active={tab === "maint"}>
          {mark("maint")}
          <p className="vf-sub">Date of provision</p>
          {MAINT_PROVIDED.map(([k, l]) =>
            F(`m_${k}`, `${l} – Date Provided`, { type: "date", optional: !MAINT_REQUIRED.includes(k) })
          )}
          <p className="vf-sub">Washing schedule</p>
          {MAINT_WASH.map(([k, l, freq]) => F(`m_${k}`, `${l} – Last Done`, { type: "date", hint: `Frequency: ${freq}` }))}
        </Section>

        {/* 80–87 */}
        <Section active={tab === "fuel"}>
          {mark("fuel")}
          {F("fuelDate", "Fuel Top-up Date", { type: "date" })}
          {F("fuelLitres", "Fuel in Litres", { type: "number", step: "0.01" })}
          {F("fuelRate", "Fuel Rate that Day (₹/litre)", { type: "number", step: "0.01" })}
          {F("odometer", "Odometer Reading at Fuel Top-up (km)", { type: "number" })}
          {F("mileage", "Mileage / KMPL", { type: "number", step: "0.01", hint: form.rentalType ? `For ${form.rentalType} operation` : "Record separately for AC / Non-AC" })}
          {F("adblueDate", "AdBlue (DEF) Top-up Date", { type: "date" })}
          {F("adblueLitres", "AdBlue in Litres", { type: "number", step: "0.01" })}
          {F("adblueRate", "AdBlue Rate that Day (₹/litre)", { type: "number", step: "0.01" })}
        </Section>

        <div className="vf-actions">
          <button className="zbtn" type="submit" disabled={saving}>{saving ? "Saving…" : existing ? "Update Vehicle" : "Save Vehicle"}</button>
          <button className="zbtn ghost" type="button" onClick={() => nav("/vehicles")}>Cancel</button>
        </div>
      </form>
    </div>
  );
}