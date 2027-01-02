import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "./Toast";
import {
  Plus, Trash2, Pencil, X, Search, Star, ListFilter, MoreHorizontal, ChevronDown, Hash,
  List, Rows3, Download, RefreshCw, Settings2, Bold, Italic, Underline, Strikethrough, ListOrdered, Link2, Check,
  Paperclip, Upload, Eye, EyeOff, MapPin, Copy,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { usePagination } from "./Pagination";
import { useAppSelector as useSelector, useAppDispatch as useDispatch } from "../redux/hooks";
import { useStore, createStore } from "../redux/stores/masterStore";
import { masterActions } from "../redux/masterActions";
import SearchSelect from "./Select";
import PlaceSearch from "./PlaceSearch";
import TimeField from "./TimeField";
import ConfirmDialog from "../admin/components/Modal/ConfirmDialog";
import RecordFormModal from "../admin/components/Modal/RecordFormModal";
import RecordViewModal from "../admin/components/Modal/RecordViewModal";
import { applyFilters, countFilters } from "./FilterPanel";
import DateField from "./DateField";
import SearchBar from "./SearchBar";
import "../assets/styles/controls.css";
import { toMobile } from "../common/validation";
import { clipLimit, clipText } from "../utils/helpers";
import { fmtDate, fmtTime, statusText, csvName, byId } from "../utils/helpers";

const NO_MASTER = { items: [], loaded: false, fetching: false, saving: false, busyId: null, error: "" };
const NO_STORE = createStore([]);

/* ---------------- helpers ---------------- */
const tone = (v) => {
  const s = String(v).toLowerCase();
  if (["online", "paid", "active", "completed", "assigned", "confirmed", "resolved", "closed", "returned", "accepted", "delivered", "sent", "approved"].includes(s)) return "st-teal";
  if (["pending", "partial", "partially paid", "ongoing", "on trip", "booked", "under review", "under maintenance", "draft", "queued", "unpaid", "due soon", "unread"].includes(s)) return "st-orange";
  if (["offline", "inactive", "on leave", "no booking", "read", "ended"].includes(s)) return "st-gray";
  if (["cancelled", "breakdown", "disputed", "overdue", "driver not came", "damaged", "rejected", "expired", "failed", "critical"].includes(s)) return "st-red";
  return "st-blue";
};
const pad = (n) => String(n).padStart(2, "0");
export const toInput = (v) => {
  if (!v) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  const d = new Date(v);
  return isNaN(d as any) ? "" : `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const todayIso = () => new Date().toLocaleDateString("en-CA");
export const fromInput = (v) => (v ? fmtDate(new Date(`${v}T00:00:00`)) : "");
const stripHtml = (h) => String(h || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const textLen = (f, v) => (f.type === "rich" ? stripHtml(v).length : String(v ?? "").length);
const labelText = (f) => String(f.label).replace(/\s*\(.*?\)/g, "").toLowerCase();
const isStatusField = (f) => /status/i.test(f.key); // Status dropdowns stay plain; every other dropdown is searchable
const NA = <span className="zmuted">N/A</span>;
const isEmpty = (v) => v === undefined || v === null || (typeof v === "string" && v.trim() === "") || (Array.isArray(v) && v.length === 0);
const money = (v) => "₹" + Number(v || 0).toLocaleString("en-IN");

export function nextId(rows, prefix) {
  const nums = rows.map((r) => parseInt(String(r.id).replace(/\D/g, ""), 10)).filter((n) => !isNaN(n));
  const n = (nums.length ? Math.max(...nums) : 0) + 1;
  return rows.some((r) => typeof r.id === "string") ? `${prefix}-${n}` : n;
}

function useOutside(ref, fn) {
  useEffect(() => {
    const h = (e) => ref.current && !ref.current.contains(e.target) && fn();
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [ref, fn]);
}

/* small dropdown used for "All Vehicles", "List", filter and "..." menus */
export function Menu({ trigger, children, align = "left", fixed = false }: any) {
  const ref = useRef<any>(null);
  const [open, setOpen] = useState<any>(false);
  const [pos, setPos] = useState<any>(null);
  useOutside(ref, () => setOpen(false));
  useEffect(() => {
    if (!open || !fixed) return;
    const close = () => setOpen(false);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => { window.removeEventListener("scroll", close, true); window.removeEventListener("resize", close); };
  }, [open, fixed]);
  const toggle = () => {
    if (!open && fixed && ref.current) {
      const r = ref.current.getBoundingClientRect();
      const up = window.innerHeight - r.bottom < 200; // flip upward near the bottom
      setPos({ right: Math.max(8, window.innerWidth - r.right), ...(up ? { bottom: window.innerHeight - r.top + 6 } : { top: r.bottom + 6 }) });
    }
    setOpen(!open);
  };
  return (
    <div className="zmenu" ref={ref}>
      <div onClick={toggle}>{trigger(open)}</div>
      {open && (
        <div className={`zmenu-panel ${align} ${fixed ? "fixed" : ""}`} style={fixed ? pos : undefined} onClick={() => setOpen(false)}>{children}</div>
      )}
    </div>
  );
}

/* tiny rich text editor (bold, italic, underline, strike, lists, link) */
function RichText({ value, onChange, placeholder }: any) {
  const ref = useRef<any>(null);
  useEffect(() => { if (ref.current) ref.current.innerHTML = value || ""; }, []); // eslint-disable-line
  const cmd = (c: string, arg?: string) => { ref.current.focus(); document.execCommand(c, false, arg); onChange(ref.current.innerHTML); };
  const link = () => {
    const url = window.prompt("Enter link URL (https://...)");
    if (url && /^https?:\/\//i.test(url.trim())) cmd("createLink", url.trim());
  };
  const tools: [any, string][] = [
    [Bold, "bold"], [Italic, "italic"], [Underline, "underline"], [Strikethrough, "strikeThrough"],
    [List, "insertUnorderedList"], [ListOrdered, "insertOrderedList"],
  ];
  return (
    <div className="zrte">
      <div className="zrte-bar">
        {tools.map(([Icon, c]) => (
          <button type="button" key={c} onMouseDown={(e) => e.preventDefault()} onClick={() => cmd(c)} aria-label={c}><Icon size={15} /></button>
        ))}
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={link} aria-label="link"><Link2 size={15} /></button>
      </div>
      <div className="zrte-body" data-placeholder={placeholder} ref={ref} contentEditable suppressContentEditableWarning onInput={() => onChange(ref.current.innerHTML)} />
    </div>
  );
}

/* multi-file attachment picker (keeps {name, url, size} in form state) */
function FilePicker({ id, value = [], onChange, accept, single }: any) {
  const add = (e) => {
    const picked = Array.from((e.target.files || []) as any).map((f: any) => ({ name: f.name, size: f.size, url: URL.createObjectURL(f), file: f }));
    if (picked.length) onChange(single ? picked.slice(0, 1) : [...(value || []), ...picked]);
    e.target.value = "";
  };
  /* long names are shortened in the middle, extension kept:  "1795504392900-licence-co….jpg" (full name on hover) */
  const short = (n, max = 26) => {
    if (n.length <= max) return n;
    const dot = n.lastIndexOf(".");
    const ext = dot > 0 && n.length - dot <= 6 ? n.slice(dot) : "";
    return n.slice(0, max - ext.length - 1) + "…" + ext;
  };
  const kb = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");
  return (
    <div className="zfile">
      <label className="zfile-drop" htmlFor={id} title="PDF, JPG, PNG">
        <Upload size={14} /> {single ? (value?.length ? "Change" : "Choose file") : "Choose files"}
      </label>
      <input id={id} type="file" multiple={!single} accept={accept || ".pdf,.jpg,.jpeg,.png,.webp"} onChange={add} hidden />
      <div className="zfile-names">
        {(value || []).length ? (value || []).map((f, i) => (
          <div className="zfile-item" key={f.url + i}>
            <Paperclip size={13} />
            <a href={f.url} target="_blank" rel="noreferrer" title={f.size ? `${f.name} (${kb(f.size)})` : f.name}>{short(f.name)}</a>
            <button type="button" onClick={() => onChange(value.filter((_, x) => x !== i))} aria-label="Remove file"><X size={14} /></button>
          </div>
        )) : <span className="zfile-empty">No file chosen</span>}
      </div>
    </div>
  );
}

function PasswordInput({ id, value, onChange, placeholder }: any) {
  const [show, setShow] = useState<any>(false);
  return (
    <div className="zpass">
      <input id={id} type={show ? "text" : "password"} value={value} placeholder={placeholder} autoComplete="new-password" onChange={(e) => onChange(e.target.value)} />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
    </div>
  );
}

/**
 * Pass newPath / editPath(row) to add & edit on a full page (route) instead of the side drawer.
 * columns: [{ key, label, icon, primary?, badge?, money?, id? }]
 * fields:  [{ key, label, type?, options?, optionsFn?(form), autofill?(value), required?, half?, default?, placeholder? }]
 * type: text | number | tel | email | date | select | checkbox | rich | file | password
 */
export default function DataPage({
  title, singular, subtitle, columns, fields = [], initial, idPrefix = "ID", tabs = [], readOnly = false, trackOf,
  headActions, barFilters, /* barFilters: extra controls inside the search bar */ onRefresh, /* onRefresh: clears the page's own filters (e.g. date range) and reloads */ transform, store, newPath, editPath, viewPath, noDuplicate, noFilter, statusFilter, searchOnly, /* searchOnly: the filter bar is just the search input */ rowFilter, /* rowFilter(row): page-level filter, e.g. Leaves "Select Date" */
  validate: extraValidate, quickFilters, onlyFilters, listKeys, maxCols = 7, rowActions, onNew, onEdit, noEdit, canEdit, /* canEdit(row) -> false hides Edit + Delete for that row (Trips: only before the trip starts) */ noNew, viewOnly, /* viewOnly: list API only – no add / edit / delete, the View icon stays */ loadRow, /* loadRow(row) -> Promise<row>: fetch the full record (getById) before View / Edit */ viewFields, /* extra read-only fields shown only in the View popup */ master, /* master = Redux slice name in store.ts (redux/masterActions.ts) -> rows come from the API */ /* extraValidate(form, editId, rows) -> { key: message } : optional custom validation */
}: any) {
  /* optional shared store (Master Data) – otherwise rows live in local state */
  const shared = useStore(store || NO_STORE);
  const [localRows, setLocalRows] = useState<any>(initial);
  /* API-backed Master Data: rows + loading state come from Redux */
  const dispatch = useDispatch();
  const ms = useSelector((st) => (master ? (st as any)[master] : NO_MASTER));
  const acts = master ? masterActions[master] : null;
  const rows = master ? ms.items : store ? shared : localRows;
  const setRows = store ? store.set : setLocalRows;
  const loading = !!master && !ms.loaded && !ms.error;      // first load
  const refreshing = !!master && ms.fetching && ms.loaded;  // reloading after a change
  const loadErr = master ? ms.error : "";
  const busy = !!master && ms.saving;                       // add / update in progress
  const busyId = master ? ms.busyId : null;                 // row being deleted / cancelled / restored
  const [tab, setTab] = useState<any>(0);
  const [q, setQ] = useState<any>("");
  const [sortMode, setSortMode] = useState<any>("all"); // all | az | za
  const [dense, setDense] = useState<any>(false);
  const [fv, setFv] = useState<any>({}); // filter-panel values: { key: value, key__from, key__to }
  const [showFilters, setShowFilters] = useState<any>(false);
  const [fMode, setFMode] = useState<any>("all");
  const [stSel, setStSel] = useState<any>("");
  const [fav, setFav] = useState<any>(() => localStorage.getItem(`fav_${title}`) === "1");
  const [drawer, setDrawer] = useState<any>(false);
  const [editId, setEditId] = useState<any>(null);
  const [form, setForm] = useState<any>({});
  const [errors, setErrors] = useState<any>({});
  const [viewRow, setViewRow] = useState<any>(null);
  const [confirm, setConfirm] = useState<any>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const idCol = columns.find((c) => c.id);
  const primary = columns.find((c) => c.primary) || columns.find((c) => !c.id);
  const allTabs = tabs.length ? tabs : [{ label: `All ${title}` }];

  const withComputed = (o) => { const n = { ...o }; fields.forEach((f) => { if (f.compute) n[f.key] = f.compute(n); }); return n; };
  const blank = () => withComputed(Object.fromEntries(fields.map((f) => [f.key, f.type === "checkbox" ? false : f.type === "file" || f.type === "multiselect" ? [] : f.default ?? ""])));
  const flash = (m) => toast.success(m);
  /* API mode: load the rows from the server when the page opens (changes refresh the list inside the thunks) */
  const reload = () => acts && dispatch((acts as any).fetchAll());
  useEffect(() => { if (master && !ms.loaded) reload(); }, []); // eslint-disable-line
  const toggleFav = () => { const n = !fav; setFav(n); localStorage.setItem(`fav_${title}`, n ? "1" : "0"); };

  /* filter panel = every field of the add form that can be filtered (selects, dates, text) */
  const filterDefs = useMemo(() => fields
    .filter((f) => !f.compute && !f.noFilter && !["rich", "file", "image", "password", "checkbox", "multiselect", "textarea", "number", "time"].includes(f.type))
    .map((f) => {
      const label = String(f.label).replace(/\s*\(.*?\)/g, "");
      if (f.type === "date") return { key: f.key, label, kind: "date" };
      if (f.type === "select" || f.type === "search" || f.filterSelect) {
        const fromRows = [...new Set(rows.map((r) => r[f.key]).filter((v) => v !== undefined && v !== ""))].map(String);
        const opts = Array.isArray(f.options) && f.options.length && !f.filterSelect ? f.options : fromRows;
        return { key: f.key, label, kind: "select", options: opts };
      }
      return { key: f.key, label, kind: "text" };
    })
    /* the name / primary column is already covered by the search box – no duplicate "Company Name" text filter */
    .filter((d) => !(d.kind === "text" && d.key === primary?.key)), [fields, rows]); // eslint-disable-line
  /* "Select Name" dropdown (distinct names of the primary column) – shown first, unless that field is already a dropdown */
  const nameDef = useMemo(() => {
    if (!primary || primary.id || filterDefs.some((d) => d.key === primary.key)) return null;
    const opts = [...new Set(rows.map((r) => r[primary.key]).filter((v) => v !== undefined && v !== null && String(v).trim() !== "").map(String) as string[])].sort((a, b) => a.localeCompare(b));
    return opts.length ? { key: primary.key, label: primary.label, kind: "select", options: opts } : null;
  }, [rows, primary, filterDefs]);
  const allDefs = useMemo(() => {
    const all = nameDef ? [nameDef, ...filterDefs] : filterDefs;
    return onlyFilters ? all.filter((d) => onlyFilters.includes(d.key)) : all; /* onlyFilters: show just these keys, no filter button */
  }, [nameDef, filterDefs, onlyFilters]);
  /* inline filter inputs: name first, then dropdowns (State, Branch …), then other text filters. Status has its own dropdown when statusFilter is set */
  const quick = (() => {
    const base = quickFilters || [...allDefs.filter((d) => d.kind === "select"), ...allDefs.filter((d) => d.kind === "text")].map((d) => d.key);
    const keys = onlyFilters || [...(nameDef ? [nameDef.key] : []), ...base].filter((k, i, a) => a.indexOf(k) === i && !(statusFilter && k === "status"));
    return keys.slice(0, statusFilter ? 3 : 4);
  })();
  const activeFilters = countFilters(allDefs, fv);

  const list = useMemo(() => {
    let r = rows.filter((x) => (allTabs[tab].test ? allTabs[tab].test(x) : true));
    r = applyFilters(r, allDefs, fv, fMode, toInput);
    if (statusFilter && stSel) r = r.filter((x) => String(x.status ?? "") === stSel);
    const t = q.trim().toLowerCase();
    if (t) r = r.filter((x) => JSON.stringify(x).toLowerCase().includes(t));
    if (rowFilter) r = r.filter(rowFilter);
    if (sortMode === "all") r = [...r].sort(byId);
    else if (primary) {
      r = [...r].sort((a, b) => String(a[primary.key]).localeCompare(String(b[primary.key])) * (sortMode === "az" ? 1 : -1));
    }
    return r;
  }, [rows, tab, q, sortMode, fv, fMode, allDefs, stSel, statusFilter, rowFilter]); // eslint-disable-line

  /* the table shows only the key columns (no sideways scrolling) – everything else is in the View page / popup */
  const tableCols = useMemo(() => {
    if (listKeys) return listKeys.map((k) => columns.find((c) => c.key === k)).filter(Boolean);
    const must = columns.filter((c) => c.id || c === primary);
    const badges = columns.filter((c) => c.badge);
    const status = badges.find((c) => c.key === "status") || badges[badges.length - 1];
    const rest = columns.filter((c) => !must.includes(c) && c !== status && !c.files && !c.rich && !c.masked && !c.badge && !clipLimit(c));
    const room = Math.max(0, maxCols - must.length - (status ? 1 : 0));
    const keep = new Set([...must, ...rest.slice(0, room), ...(status ? [status] : [])]);
    return columns.filter((c) => keep.has(c));
  }, [columns, listKeys, maxCols, primary]); // eslint-disable-line

  const { rows: pageRows, pager } = usePagination(list);

  /* ---- drawer ---- */
  const openNew = () => {
    if (onNew) { onNew(); return; }
    if (newPath) { navigate(newPath); return; }
    setEditId(null); setForm(blank()); setErrors({}); setDrawer(true);
  };
  useEffect(() => {
    if (location.state?.openNew && !readOnly && !newPath) { openNew(); navigate(location.pathname, { replace: true, state: null }); }
  }, [location.state]); // eslint-disable-line
  const full = async (r) => {
    if (!loadRow) return r;
    try { return { ...r, ...(await loadRow(r)), id: r.id }; }
    catch (e: any) { toast.error(e?.response?.data?.message || `Could not load ${singular.toLowerCase()} details`); return null; }
  };
  const openView = async (r) => { const x = await full(r); if (x) setViewRow(x); };
  const openEdit = async (r0) => {
    if (onEdit) { onEdit(r0); return; }
    if (editPath) { navigate(editPath(r0)); return; }
    const r = await full(r0);
    if (!r) return;
    const f = blank();
    fields.forEach((fl) => { const v = r[fl.key]; f[fl.key] = fl.type === "date" ? toInput(v) : fl.type === "tel" ? toMobile(v) : v ?? f[fl.key]; });
    setEditId(r.id); setForm(withComputed(f)); setErrors({}); setDrawer(true);
  };
  const close = () => { setDrawer(false); setEditId(null); setErrors({}); };
  const set = (k, v) => {
    const extra = fields.find((f) => f.key === k)?.autofill?.(v) || {};
    setForm((p) => withComputed({ ...p, [k]: v, ...extra }));
    setErrors((p) => ({ ...p, [k]: undefined, ...Object.fromEntries(Object.keys(extra).map((x) => [x, undefined])) }));
  };

  const validate = () => {
    const err: any = {};
    fields.forEach((f) => {
      const raw = form[f.key];
      const v = typeof raw === "string" ? raw.trim() : raw;
      const empty = Array.isArray(v) && !v.length;
      const emptyRich = f.type === "rich" && !String(v || "").replace(/<[^>]*>/g, "").trim();
      if (f.required && (f.type === "rich" ? emptyRich : empty || (!v && v !== 0))) err[f.key] = `${f.label} is required`;
      else if (f.type === "tel" && v && String(v).replace(/\D/g, "").length !== 10) err[f.key] = "Enter a valid 10 digit number";
      else if (f.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) err[f.key] = "Enter a valid email address";
      else if (f.type === "password" && v && String(v).length < 6) err[f.key] = "Password must be at least 6 characters";
      else if (f.maxLength && textLen(f, v) > f.maxLength) err[f.key] = `${f.label} cannot exceed ${f.maxLength} characters`;
      else if (f.type === "number" && v !== "" && Number(v) < 0) err[f.key] = f.compute ? "Paid, advance and discount cannot exceed the amount" : "Must be 0 or more";
    });
    return err;
  };

  const save = (another = false) => async (e) => {
    e?.preventDefault?.();
    const err = { ...validate() };
    if (extraValidate) Object.entries(extraValidate(form, editId, rows) || {}).forEach(([k, m]) => { if (m) err[k] = m; });
    setErrors(err);
    const bad = Object.keys(err).filter((k) => err[k]);
    if (bad.length) {
      const firstKey = fields.find((f) => err[f.key])?.key || bad[0];
      setTimeout(() => {
        const el = document.getElementById(`f_${firstKey}`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        el?.focus?.({ preventScroll: true });
      }, 0);
      return;
    }
    const data: any = {};
    fields.forEach((f) => {
      const v = form[f.key];
      data[f.key] = f.type === "number" ? Number(v || 0) : f.type === "date" ? (f.iso ? v : fromInput(v)) : typeof v === "string" ? v.trim() : v;
    });
    if (transform) Object.assign(data, transform(data));
    if (master) {
      if (busy) return;
      try {
        if (editId !== null) {
          const res = await dispatch(acts.update({ id: editId, form: data })).unwrap();
          flash(res?.message || `${singular} updated successfully`);
          close();
        } else {
          const res = await dispatch(acts.create(data)).unwrap();
          flash(res?.message || `${singular} added successfully`);
          if (another) { setForm(blank()); setErrors({}); } else close();
        }
      } catch (err) {
        toast.error(typeof err === "string" ? err : `Could not save ${singular.toLowerCase()}`);
      }
      return;
    }
    if (editId !== null) {
      setRows((p) => p.map((r) => (r.id === editId ? { ...r, ...data } : r)));
      flash(`${singular} updated successfully`);
      close();
    } else {
      setRows((p) => [{ id: nextId(p, idPrefix), ...data }, ...p]);
      flash(`${singular} added successfully`);
      if (another) { setForm(blank()); setErrors({}); } else close();
    }
  };

  const remove = (r) => setConfirm({
    tone: "danger", title: `Delete ${singular.toLowerCase()}?`,
    message: `This ${singular.toLowerCase()} will be permanently removed. This action cannot be undone.`,
    confirmLabel: "Yes, delete",
    run: async () => {
      if (master) {
        try { const res = await dispatch(acts.remove(r.id)).unwrap(); flash(res?.message || `${singular} deleted`); }
        catch (err) { toast.error(typeof err === "string" ? err : `Could not delete ${singular.toLowerCase()}`); }
        return;
      }
      setRows((p) => p.filter((x) => x.id !== r.id)); flash(`${singular} deleted`);
    },
  });

  const exportCsv = () => {
    const cols = columns.filter((c) => !c.id || true);
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [cols.map((c) => esc(c.id ? "SL No" : c.label)).join(","), ...list.map((r, i) => cols.map((c) => esc(c.id ? i + 1 : statusText(r[c.key]))).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = csvName(title);
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const duplicate = (r) => {
    setRows((p) => [{ ...r, id: nextId(p, idPrefix) }, ...p]);
    flash(`${singular} duplicated`);
  };
  const viewVal = (f, v) => {
    if (f.display) return f.display(v);
    if (f.type === "file") return Array.isArray(v) && v.length ? <span className="zfiles">{v.map((x, i) => <a key={i} href={x.url} target="_blank" rel="noreferrer"><Paperclip size={12} />{x.name}</a>)}</span> : "N/A";
    if (f.type === "password") return "••••••••";
    if (f.type === "rich") return stripHtml(v) || "N/A";
    if (f.type === "date" && /^\d{4}-\d{2}-\d{2}$/.test(v || "")) return fromInput(v);
    if (f.type === "time") return v ? fmtTime(v) : "N/A";
    if (f.type === "number" && f.label.includes("₹") && v !== "" && v != null) return money(v);
    if (f.type === "checkbox") return v ? "Yes" : "No";
    if (f.display) return f.display(v);
    if (Array.isArray(v)) return v.length ? v.join(", ") : "N/A";
    if (f.type === "number" && f.label.includes("₹")) return money(v);
    return v === undefined || v === "" ? "N/A" : statusText(String(v));
  };
  const reset = () => { setStSel(""); setQ(""); setFv({}); setFMode("all"); setSortMode("all"); setTab(0); onRefresh?.(); };

  const cell = (c, r) => {
    const v = r[c.key];
    if (c.render) return c.render(r); // custom cell (e.g. Bookings status dropdown)
    if (!c.id && !c.masked && !c.primary && isEmpty(v)) return NA;
    if (c.id) return <span className="zchip">{list.indexOf(r) + 1}</span>; // SL No runs on across pages
    if (c.badge) return v ? <span className={`zpill ${tone(v)}`}>{statusText(v)}</span> : NA;
    if (c.masked) return <span className="zmuted" style={{ letterSpacing: 2 }}>••••••••</span>;
    if (c.files) {
      const n = Array.isArray(v) ? v.length : 0;
      return n ? (
        <span className="zfiles">{v.map((f, i) => <a key={i} href={f.url} target="_blank" rel="noreferrer" title={f.name}><Paperclip size={12} />{f.name.length > 14 ? f.name.slice(0, 12) + "…" : f.name}</a>)}</span>
      ) : NA;
    }
    const lim = clipLimit(c); /* address / description / narration / notes / remarks columns: max 50 characters (utils/clip.js) */
    if (lim && !Array.isArray(v)) { const t = stripHtml(v); if (t) return <span title={t}>{clipText(t, lim)}</span>; }
    if (c.money) return isEmpty(v) ? NA : money(v);
    if (c.time) return fmtTime(v);
    if (c.date) return /^\d{4}-\d{2}-\d{2}$/.test(v || "") ? fromInput(v) : v ? v : NA;
    if (Array.isArray(v)) return v.length ? <span className="zclip" title={v.join(", ")}>{v.join(", ")}</span> : NA;
    if (c.rich) { const t = stripHtml(v); return t ? <span className="zclip" title={t}>{t}</span> : NA; }
    if (c.primary) return readOnly || viewOnly || (canEdit && !canEdit(r)) ? <b>{v || "N/A"}</b> : <button type="button" className="zlink" onClick={() => openEdit(r)}>{v || "N/A"}</button>;
    return v === undefined || v === "" ? NA : statusText(v);
  };

  /* group fields: consecutive half-width fields share a row */
  const makeGroups = (list) => {
    const g = [];
    for (let i = 0; i < list.length; i++) {
      if (list[i].third && list[i + 1]?.third && list[i + 2]?.third) { g.push([list[i], list[i + 1], list[i + 2]]); i += 2; }
      else if (list[i].half && list[i + 1]?.half) { g.push([list[i], list[i + 1]]); i++; }
      else g.push([list[i]]);
    }
    return g;
  };
  const groups = makeGroups(fields);
  const viewGroups = viewFields?.length ? makeGroups([...fields, ...viewFields]) : groups;
  const renderField = (f, autoFocus) => (
    <div className={`zf ${f.type === "checkbox" ? "zf-check" : ""} ${f.type === "custom" ? "zf-custom" : ""} ${errors[f.key] ? "vf-err" : ""}`} key={f.key}>
      {f.type === "custom" ? (
        <>
          <label>{f.label}</label>
          {f.render(form[f.key], (v) => set(f.key, v), !!errors[f.key])}
        </>
      ) : f.type === "checkbox" ? (
        <label className="zcheck"><input type="checkbox" checked={!!form[f.key]} onChange={(e) => set(f.key, e.target.checked)} />{f.label}</label>
      ) : (
        <>
          <label htmlFor={`f_${f.key}`}>{f.label}{f.required && <span className="zreq">*</span>}</label>
          {f.type === "select" && isStatusField(f) ? (
            <select id={`f_${f.key}`} value={form[f.key]} onChange={(e) => set(f.key, e.target.value)}>
              <option value="">{f.placeholder || `Select ${labelText(f)}`}</option>
              {f.options.map((o) => <option key={o} value={o}>{statusText(o)}</option>)}
            </select>
          ) : f.type === "select" ? (
            <SearchSelect id={`f_${f.key}`} value={form[f.key]} options={f.optionsFn ? f.optionsFn(form) : f.options} placeholder={f.placeholder || `Search ${labelText(f)}`} onChange={(v) => set(f.key, v)} />
          ) : f.type === "place" ? (
            /* text box with place suggestions – picking one fills the other fields returned by f.onPlace(place, form) (e.g. latitude / longitude) */
            <PlaceSearch id={`f_${f.key}`} value={form[f.key]} placeholder={f.placeholder || `Search ${labelText(f)}`} maxLength={f.maxLength} invalid={!!errors[f.key]}
              bias={f.placeBias ? f.placeBias(form) : ""} onChange={(v) => set(f.key, v)}
              onPick={(p) => {
                const extra = f.onPlace?.(p, form) || {};
                setForm((prev) => withComputed({ ...prev, [f.key]: p.name, ...extra }));
                setErrors((prev) => ({ ...prev, [f.key]: undefined, ...Object.fromEntries(Object.keys(extra).map((x) => [x, undefined])) }));
              }} />
          ) : f.type === "date" ? (
            <DateField id={`f_${f.key}`} value={form[f.key]} onChange={(v) => set(f.key, v)} max={f.maxToday ? todayIso() : undefined}
              /* minToday: old dates are greyed out (a saved older date stays selectable while editing); minKey: not before that field's date */
              min={f.minToday ? (form[f.key] && form[f.key] < todayIso() ? form[f.key] : todayIso()) : f.minKey ? form[f.minKey] || undefined : undefined} />
          ) : f.type === "time" ? (
            <TimeField id={`f_${f.key}`} value={form[f.key]} onChange={(v) => set(f.key, v)} />
          ) : f.type === "multiselect" ? (
            <div className="zmulti">
              {f.options.length ? f.options.map((o) => {
                const on = (form[f.key] || []).includes(o);
                return (
                  <button type="button" key={o} className={on ? "on" : ""} aria-pressed={on}
                    onClick={() => set(f.key, on ? form[f.key].filter((x) => x !== o) : [...(form[f.key] || []), o])}>
                    {on && <Check size={13} />}{o}
                  </button>
                );
              }) : <small className="zmuted">No options available</small>}
            </div>
          ) : f.type === "file" ? (
            <FilePicker id={`f_${f.key}`} value={form[f.key]} accept={f.accept} single={f.single} onChange={(v) => set(f.key, v)} />
          ) : f.type === "textarea" ? (
            <textarea id={`f_${f.key}`} rows={f.rows || 3} maxLength={f.maxLength} aria-invalid={!!errors[f.key]} value={form[f.key]} placeholder={f.placeholder || `Enter ${labelText(f)}`} onChange={(e) => set(f.key, e.target.value)} />
          ) : f.type === "password" ? (
            <PasswordInput id={`f_${f.key}`} value={form[f.key]} placeholder={f.placeholder || `Enter ${labelText(f)}`} onChange={(v) => set(f.key, v)} />
          ) : f.type === "rich" ? (
            <RichText key={`${editId}-${drawer}`} value={form[f.key]} placeholder={f.placeholder || `Enter ${labelText(f)}`} onChange={(h) => set(f.key, h)} />
          ) : (
            <input id={`f_${f.key}`} type={f.type || "text"} maxLength={f.type === "number" ? undefined : f.maxLength} aria-invalid={!!errors[f.key]} value={form[f.key]} min={f.type === "number" ? 0 : undefined}
              inputMode={f.type === "tel" ? "numeric" : undefined}
              placeholder={f.compute ? "Auto calculated" : f.placeholder || `Enter ${labelText(f)}`} autoFocus={autoFocus} readOnly={!!(f.compute || f.readOnly)} className={f.compute || f.readOnly ? "zro" : undefined} onChange={(e) => set(f.key, f.type === "tel" ? toMobile(e.target.value) : e.target.value)} />
          )}
        </>
      )}
      {errors[f.key] && <small className="zerr" role="alert">{errors[f.key]}</small>}
    </div>
  );

  return (
    <div className="zpage">
      <div className="zhead">
        <p>{subtitle}</p>
        <div className="zhead-r">
          {headActions}
          {!readOnly && !viewOnly && !noNew && <button className="zbtn" onClick={openNew}><Plus size={15} /> New {singular}</button>}
        </div>
      </div>

      <div className="zcard">
        {/* tabs */}
        <div className="ztabs">
          {allTabs.map((t, i) => {
            const Icon = t.icon;
            return (
              <button key={t.label} className={tab === i ? "on" : ""} onClick={() => setTab(i)}>
                {Icon && <Icon size={16} />}{t.label}<span className="ztab-count">{rows.filter((x) => (t.test ? t.test(x) : true)).length}</span>
              </button>
            );
          })}
        </div>

        {/* view bar */}
        <div className="zbar">
          <div className="zbar-l">
            <Menu trigger={(open) => (
              <button className="zview">{sortMode === "all" ? `All ${title}` : sortMode === "az" ? `${title} A – Z` : `${title} Z – A`}<ChevronDown size={16} style={{ transform: open ? "rotate(180deg)" : "none" }} /></button>
            )}>
              {[["all", `All ${title}`], ["az", "Name A – Z"], ["za", "Name Z – A"]].map(([k, l]) => (
                <button key={k} className={sortMode === k ? "on" : ""} onClick={() => setSortMode(k)}>{l}{sortMode === k && <Check size={15} />}</button>
              ))}
            </Menu>
            <button className={`zstar ${fav ? "on" : ""}`} onClick={toggleFav} title="Mark as default view" aria-label="Favourite view"><Star size={17} /></button>
          </div>
          <div className="zbar-r">
            <SearchBar value={q} onSearch={setQ} placeholder={`Search ${title.toLowerCase()}`} defs={noFilter || searchOnly ? [] : allDefs} searchOnly={searchOnly} fv={fv} onFv={setFv} mode={fMode} onMode={setFMode} quick={quick}
              onRefresh={() => { setStSel(""); onRefresh?.(); }}>
              {barFilters}
              {statusFilter && (
                <select className="zsb-status" value={stSel} onChange={(e) => setStSel(e.target.value)} aria-label="Filter by status">
                  <option value="">Select Status</option>
                  {statusFilter.map((o) => <option key={o} value={o}>{statusText(o)}</option>)}
                </select>
              )}
            </SearchBar>
            <Menu align="right" trigger={() => <button className="zicon" title="More" aria-label="More"><MoreHorizontal size={17} /></button>}>
              <button onClick={exportCsv}><Download size={15} /> Export as CSV</button>
              <button onClick={reset}><RefreshCw size={15} /> Reset view</button>
            </Menu>
          </div>
        </div>


        {/* table */}
        <div className={`zscroll zscroll-fit ${refreshing && !loading ? "zrefreshing" : ""}`} role="region" aria-label={`${title} table`} aria-busy={loading || refreshing}>
          <table className={`ztable mcards ${dense ? "dense" : ""}`} >
            <thead>
              <tr>
                {tableCols.map((c) => {
                  const Icon = c.icon || (c.id ? Hash : null);
                  return <th key={c.key} className={c.id ? "idcol" : ""}>{Icon && <Icon size={15} />}{c.id ? "SL No" : c.label}</th>;
                })}
                {!readOnly && <th className="actcol"><Settings2 size={15} />Actions</th>}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((r) => {
                return (
                  <tr key={r.id} className={`${r.cancelled ? "row-cancelled" : ""} ${busyId === r.id ? "row-busy" : ""}`}>
                    {tableCols.map((c) => (
                      <td key={c.key} data-label={c.id ? "SL No" : c.label} className={c.badge ? "zst" : c.id ? "idcol" : c.primary ? "prim" : ""}>{cell(c, r)}</td>
                    ))}
                    {!readOnly && (
                      <td className="actcol" data-label="Actions">
                        <span className="zacts">
                          {busyId === r.id && <span className="zspinner" role="status" aria-label="Please wait" />}
                          <button onClick={() => (viewPath ? navigate(viewPath(r)) : openView(r))} title="View" aria-label={`View ${singular.toLowerCase()}`}><Eye size={16} /></button>
                          {!viewOnly && (<>
                            {!noEdit && (!canEdit || canEdit(r)) && <button onClick={() => openEdit(r)} disabled={busyId === r.id} title="Edit" aria-label={`Edit ${singular.toLowerCase()}`}><Pencil size={16} /></button>}
                            {(!canEdit || canEdit(r)) && <button className="del" onClick={() => remove(r)} disabled={busyId === r.id} title="Delete" aria-label={`Delete ${singular.toLowerCase()}`}><Trash2 size={16} /></button>}
                            {!rowActions?.some((a) => !a.inline) && !noDuplicate && (
                              <Menu align="right" fixed trigger={() => <button title="More" aria-label="More"><MoreHorizontal size={16} /></button>}>
                                <button onClick={() => duplicate(r)}><Copy size={15} /> Duplicate</button>
                              </Menu>
                            )}
                          </>)}
                          {/* rowActions: [{ label, icon, onClick(row), when?(row), inline? (icon button in the Actions column instead of the ⋯ menu), className? }] – also shown on view-only pages (e.g. Leaves: Accept / Reject) */}
                          {(rowActions || []).filter((a) => a.inline && (!a.when || a.when(r))).map((a) => (
                            <button key={a.label} className={a.className || ""} onClick={() => a.onClick(r)} disabled={busyId === r.id} title={a.label} aria-label={`${a.label} ${singular.toLowerCase()}`}>{a.icon && <a.icon size={16} />}</button>
                          ))}
                          {(() => {
                            const acts = (rowActions || []).filter((a) => !a.inline && (!a.when || a.when(r)));
                            if (!rowActions?.some((a) => !a.inline) || (!acts.length && (viewOnly || noDuplicate))) return null;
                            return (
                              <Menu align="right" fixed trigger={() => <button title="More" aria-label="More"><MoreHorizontal size={16} /></button>}>
                                {acts.map((a) => (
                                  <button key={a.label} onClick={() => a.onClick(r)}>{a.icon && <a.icon size={15} />} {a.label}</button>
                                ))}
                                {!viewOnly && !noDuplicate && <button onClick={() => duplicate(r)}><Copy size={15} /> Duplicate</button>}
                              </Menu>
                            );
                          })()}
                        </span>
                      </td>
                    )}
                  </tr>
                );
              })}
              {!list.length && <tr><td className="zempty" colSpan={tableCols.length + 1}>{loading ? <><span className="zspinner" /> Loading {title.toLowerCase()}…</>
                : loadErr ? <>{loadErr} <button type="button" className="zlink" onClick={reload}>Retry</button></>
                  : "No records found"}</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="zfoot">Total Count: <b>{list.length}</b></div>
        {pager}
      </div>

      {/* New / Edit drawer */}
      {drawer && (
        <RecordFormModal title={editId !== null ? `Edit ${singular}` : `New ${singular}`} isEdit={editId !== null}
          onSubmit={save(false)} onSaveAndNew={save(true)} onClose={close} busy={busy}>
          {groups.map((g, gi) => (
            <div className={g.length === 3 ? "zrow3" : g.length === 2 ? "zrow2" : "zrow1"} key={gi}>{g.map((f, fi) => renderField(f, gi === 0 && fi === 0))}</div>
          ))}
        </RecordFormModal>
      )}

      <ConfirmDialog cfg={confirm} onClose={() => setConfirm(null)} />

      {viewRow && (
        <RecordViewModal row={viewRow} groups={viewGroups} singular={singular} idPrefix={idPrefix} readOnly={readOnly || viewOnly || (canEdit && !canEdit(viewRow))}
          tone={tone} viewVal={viewVal} onClose={() => setViewRow(null)} onEdit={(r) => { setViewRow(null); openEdit(r); }} />
      )}

    </div>
  );
}