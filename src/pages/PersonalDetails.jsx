import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Plus, Pencil, Trash2, Eye, Search } from "lucide-react";
import { usePagination } from "../components/Pagination.jsx";
import { toast } from "../components/Toast.jsx";
import { fetchDrivers } from "../redux/driversSlice.js";
import { useStore } from "../masterStore.js";
import { supervisorStore } from "../teamStore.js";
import { GENDERS, MARITAL, BLOOD_GROUPS, day, ageOf, digits } from "./driverShared.js";

/* Profiles → Personal Details.
   "User Type" dropdown switches between Drivers (live data from the drivers API, edited on the Driver form)
   and Supervisors (kept in teamStore.js until a supervisor API exists). */
const USER_TYPES = ["Driver", "Supervisor"];
const NONE = [];

const show = (v) => (v ? day(v).split("-").reverse().join("/") : "—");
const dash = (v) => (v === undefined || v === null || v === "" ? "—" : v);

const COLUMNS = [
  { key: "id", label: "ID" },
  { key: "name", label: "Full Name", primary: true },
  { key: "fatherSpouseName", label: "Father's / Spouse's Name" },
  { key: "dateOfBirth", label: "Date of Birth", date: true },
  { key: "age", label: "Age", calc: (r) => ageOf(r.dateOfBirth) },
  { key: "gender", label: "Gender" },
  { key: "bloodGroup", label: "Blood Group" },
  { key: "maritalStatus", label: "Marital Status" },
  { key: "mobileNumber", label: "Mobile Number" },
  { key: "alternateNumber", label: "Alternate Number" },
  { key: "email", label: "Email ID" },
  { key: "aadhaarNumber", label: "Aadhaar No." },
  { key: "panNumber", label: "PAN No." },
  { key: "presentAddress", label: "Present Address" },
];

const BLANK = {
  name: "", fatherSpouseName: "", dateOfBirth: "", gender: "", bloodGroup: "", maritalStatus: "",
  mobileNumber: "", alternateNumber: "", email: "", aadhaarNumber: "", panNumber: "",
  dateOfJoining: "", workLocation: "", presentAddress: "", permanentAddress: "",
  emergencyName: "", emergencyContactNumber: "",
};

/* supervisor form layout */
const FIELDS = [
  { k: "name", l: "Full Name", req: true },
  { k: "fatherSpouseName", l: "Father's / Spouse's Name" },
  { k: "dateOfBirth", l: "Date of Birth", type: "date" },
  { k: "gender", l: "Gender", options: GENDERS },
  { k: "bloodGroup", l: "Blood Group", options: BLOOD_GROUPS },
  { k: "maritalStatus", l: "Marital Status", options: MARITAL },
  { k: "mobileNumber", l: "Mobile Number", type: "tel", req: true, ph: "10-digit mobile number" },
  { k: "alternateNumber", l: "Alternate Number", type: "tel", ph: "10-digit number" },
  { k: "email", l: "Email ID", type: "email" },
  { k: "aadhaarNumber", l: "Aadhaar Card No.", ph: "12-digit Aadhaar number" },
  { k: "panNumber", l: "PAN Card No.", ph: "ABCDE1234F" },
  { k: "dateOfJoining", l: "Date of Joining", type: "date" },
  { k: "workLocation", l: "Work Location / Site" },
  { k: "emergencyName", l: "Emergency Contact Name" },
  { k: "emergencyContactNumber", l: "Emergency Contact No.", type: "tel", ph: "10-digit number" },
  { k: "presentAddress", l: "Present Address", area: true },
  { k: "permanentAddress", l: "Permanent Address", area: true },
];

function validate(f) {
  const e = {};
  if (!f.name.trim()) e.name = "Full name is required";
  else if (!/^[A-Za-z .'-]{2,60}$/.test(f.name.trim())) e.name = "Name can contain only letters and spaces";
  if (!digits(f.mobileNumber)) e.mobileNumber = "Mobile number is required";
  else if (!/^[6-9]\d{9}$/.test(digits(f.mobileNumber))) e.mobileNumber = "Enter a valid 10-digit mobile number";
  if (f.alternateNumber && !/^\d{10}$/.test(digits(f.alternateNumber))) e.alternateNumber = "Enter a valid 10-digit number";
  if (f.emergencyContactNumber && !/^\d{10}$/.test(digits(f.emergencyContactNumber))) e.emergencyContactNumber = "Enter a valid 10-digit number";
  if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Enter a valid email address";
  if (f.aadhaarNumber && !/^\d{12}$/.test(f.aadhaarNumber.replace(/\s/g, ""))) e.aadhaarNumber = "Aadhaar must be 12 digits";
  if (f.panNumber && !/^[A-Z]{5}\d{4}[A-Z]$/.test(f.panNumber.toUpperCase())) e.panNumber = "Enter a valid PAN (e.g. ABCDE1234F)";
  return e;
}

export default function PersonalDetailsPage() {
  const dispatch = useDispatch();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const type = USER_TYPES.includes(sp.get("type")) ? sp.get("type") : "Driver";
  const isDriver = type === "Driver";

  const drivers = useSelector((s) => s.drivers?.list) || NONE;
  const loading = useSelector((s) => s.drivers?.loading);
  const supervisors = useStore(supervisorStore);

  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | supervisor id
  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isDriver) dispatch(fetchDrivers()).unwrap().catch(() => toast.error("Could not load drivers"));
  }, [isDriver]); // eslint-disable-line react-hooks/exhaustive-deps

  const changeType = (t) => { setSp({ type: t }); setQ(""); setEditing(null); };

  const source = useMemo(
    () => (isDriver ? drivers.map((d) => ({ ...d, shownId: `DR${d.id}` })) : supervisors.map((s) => ({ ...s, shownId: s.id }))),
    [isDriver, drivers, supervisors],
  );

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return source;
    return source.filter((r) => [r.shownId, r.name, r.mobileNumber, r.email, r.panNumber].some((v) => String(v || "").toLowerCase().includes(t)));
  }, [source, q]);
  const { rows: pageRows, pager } = usePagination(rows);

  const startNew = () => {
    if (isDriver) { nav("/drivers/new"); return; }
    setForm(BLANK); setErrors({}); setEditing("new");
  };
  const startEdit = (r) => {
    if (isDriver) { nav(`/drivers/${r.id}/edit`); return; }
    setForm({ ...BLANK, ...r }); setErrors({}); setEditing(r.id);
  };
  const remove = (r) => {
    if (!window.confirm(`Delete ${r.name}?`)) return;
    supervisorStore.set((l) => l.filter((x) => x.id !== r.id));
    toast.success("Supervisor deleted successfully");
  };

  const setField = (k, v) => { setForm((p) => ({ ...p, [k]: v })); setErrors((p) => ({ ...p, [k]: undefined })); };

  const save = (ev) => {
    ev.preventDefault();
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length) return;
    const body = {
      ...form, name: form.name.trim(), mobileNumber: digits(form.mobileNumber), alternateNumber: digits(form.alternateNumber),
      emergencyContactNumber: digits(form.emergencyContactNumber), aadhaarNumber: form.aadhaarNumber.replace(/\s/g, ""),
      panNumber: form.panNumber.toUpperCase(),
    };
    const dupe = supervisors.some((s) => s.id !== editing && digits(s.mobileNumber) === body.mobileNumber);
    if (dupe) { setErrors({ mobileNumber: "This mobile number already exists" }); return; }
    if (editing === "new") {
      const max = supervisors.reduce((m, s) => Math.max(m, Number(String(s.id).replace(/\D/g, "")) || 0), 0);
      supervisorStore.set((l) => [...l, { ...body, id: `SV-${String(max + 1).padStart(3, "0")}`, status: "Active" }]);
      toast.success("Supervisor added successfully");
    } else {
      supervisorStore.set((l) => l.map((s) => (s.id === editing ? { ...s, ...body } : s)));
      toast.success("Supervisor updated successfully");
    }
    setEditing(null);
  };

  return (
    <div className="zpage vf">
      <div className="zhead">
        <p>View and manage personal details by user type.</p>
        <button type="button" className="zbtn" onClick={startNew}><Plus size={15} /> Add {type}</button>
      </div>

      <div className="zcard" style={{ padding: 16, marginBottom: 14, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
        <div className="zf">
          <label htmlFor="pd_type">User Type</label>
          <select id="pd_type" value={type} onChange={(e) => changeType(e.target.value)}>
            {USER_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="zf">
          <label htmlFor="pd_search">Search</label>
          <div style={{ position: "relative" }}>
            <Search size={15} style={{ position: "absolute", left: 10, top: 12, color: "#94a3b8" }} />
            <input id="pd_search" style={{ paddingLeft: 32 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${type.toLowerCase()}s by name, ID, mobile…`} />
          </div>
        </div>
      </div>

      {editing && (
        <form onSubmit={save} noValidate>
          <section className="vf-sec">
            <h3>{editing === "new" ? "Add Supervisor" : "Edit Supervisor"} – Personal Details</h3>
            <div className="vf-grid">
              {FIELDS.map((f) => (
                <div className={`zf ${errors[f.k] ? "vf-err" : ""}`} key={f.k} style={f.area ? { gridColumn: "1 / -1" } : undefined}>
                  <label htmlFor={`sv_${f.k}`}>{f.l}{f.req && <span className="zreq">*</span>}</label>
                  {f.options ? (
                    <select id={`sv_${f.k}`} value={form[f.k]} onChange={(e) => setField(f.k, e.target.value)}>
                      <option value="">{`Select ${f.l.toLowerCase()}`}</option>
                      {f.options.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  ) : f.area ? (
                    <textarea id={`sv_${f.k}`} rows={2} value={form[f.k]} placeholder={`Enter ${f.l.toLowerCase()}`} onChange={(e) => setField(f.k, e.target.value)} />
                  ) : (
                    <input id={`sv_${f.k}`} type={f.type || "text"} value={form[f.k]} placeholder={f.type === "date" ? undefined : f.ph || `Enter ${f.l.toLowerCase()}`}
                      onChange={(e) => setField(f.k, f.k === "panNumber" ? e.target.value.toUpperCase() : e.target.value)} />
                  )}
                  {errors[f.k] && <small className="zerr">{errors[f.k]}</small>}
                </div>
              ))}
            </div>
          </section>
          <div className="vf-actions" style={{ marginBottom: 16 }}>
            <button className="zbtn" type="submit">{editing === "new" ? "Save Supervisor" : "Update Supervisor"}</button>
            <button className="zbtn ghost" type="button" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="zcard">
        <div className="zscroll">
          <table className="ztable">
            <thead>
              <tr>
                {COLUMNS.map((c) => <th key={c.key}>{c.label}</th>)}
                <th className="actcol">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((r) => (
                <tr key={r.shownId}>
                  {COLUMNS.map((c) => {
                    const v = c.key === "id" ? r.shownId : c.calc ? c.calc(r) : r[c.key];
                    return <td key={c.key} className={c.primary ? "prim" : undefined}>{c.primary ? <b>{dash(v)}</b> : c.date ? show(v) : dash(v)}</td>;
                  })}
                  <td className="actcol" style={{ whiteSpace: "nowrap" }}>
                    {isDriver && <button className="zbtn ghost" title="View" onClick={() => nav(`/drivers/${r.id}`)}><Eye size={14} /></button>}{" "}
                    <button className="zbtn ghost" title="Edit" onClick={() => startEdit(r)}><Pencil size={14} /></button>
                    {!isDriver && <>{" "}<button className="zbtn ghost" title="Delete" onClick={() => remove(r)}><Trash2 size={14} /></button></>}
                  </td>
                </tr>
              ))}
              {!pageRows.length && (
                <tr><td colSpan={COLUMNS.length + 1} style={{ textAlign: "center", padding: 28, color: "#5b6483" }}>
                  {isDriver && loading ? "Loading drivers…" : q ? `No ${type.toLowerCase()}s match your search` : `No ${type.toLowerCase()}s added yet`}
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="zfoot">{type}s: <b>{rows.length}</b></div>
        {pager}
      </div>
    </div>
  );
}
