import { useState } from "react";
import { LayoutDashboard, Car, Briefcase, Users, ShieldCheck, FileText, Activity, Hash, CalendarDays, CalendarCheck, UserRound, IndianRupee, Wallet, ArrowDownToLine } from "lucide-react";
import DataPage from "../../components/DataPage";
import { toast } from "../../components/Toast";
import { useStore } from "../../redux/stores/masterStore";
import { roleStore, accessStore, advanceStore, APP_PAGES, ACCESS_TYPES, PAGE_GROUPS } from "../../redux/stores/teamStore";
import "../../assets/styles/page-access.css";
import { addDays, fmtDate } from "../../utils/helpers";
import { vUnique, vText, vMaxLen, vParty, vPerson, vAmount, vRef, vNotFuture } from "../../common/validation";

/* ---- form rules (DataPage already checks required fields; these add format / range rules) ---- */
const validateRole = (f, editId, all) => ({
  name: vText(f.name, "Role name", { min: 2, max: 40, re: /^[A-Za-z][A-Za-z &/-]*$/, reMsg: "Role name may contain only letters, spaces, & / and -" })
    || vUnique(f.name, all.filter((x) => x.id !== editId).map((x) => x.name), "Role"),
  description: vMaxLen(f.description, 150, "Description"),
});
const validateAdvance = (f) => {
  const b = bookings.find((x) => x.id === f.booking);
  const amt = vAmount(f.amount, "Advance amount", { required: true, positive: true });
  return {
    customer: vParty(f.customer, "Customer name"),
    date: vNotFuture(f.date, "Advance date"),
    amount: amt || (b && Number(f.amount) > b.amount ? `Advance cannot exceed the booking amount (₹${b.amount.toLocaleString("en-IN")})` : ""),
    reference: vRef(f.reference, "Reference no"),
    receivedBy: vPerson(f.receivedBy, "Received by", false),
  };
};

/* ---- sample data ---- */
const bk = (id, customer, from, to, vehicle, driver, d, travelTime, amount, advance, paid, discount, status, notes) => ({
  id, customer, from, to, route: `${from} → ${to}`, vehicle, driver, date: fmtDate(addDays(d)), travelTime,
  amount, advance, paid, discount, balance: amount - discount - advance - paid, status, notes,
});

const bookings = [
  bk("BK-1021", "Sri Lakshmi Travels", "Hyderabad", "Tirupati", "TS 09 UA 1234", "Ramesh Kumar", 0, "9 hrs", 18500, 5000, 13500, 0, "Ongoing", "2 days, night halt at Tirupati"),
  bk("BK-1022", "Rao Family", "Hyderabad", "Srisailam", "TS 07 UD 9012", "Venkat Rao", 1, "5 hrs", 9800, 2000, 3000, 300, "Confirmed", "Family of 6, early morning pickup"),
  bk("BK-1023", "TechNova Pvt Ltd", "Hyderabad", "Airport (Shamshabad)", "TS 12 UG 6070", "Naresh B", 2, "1 hr", 4200, 0, 0, 0, "Confirmed", "Corporate invoice required"),
  bk("BK-1024", "Green Valley School", "Hyderabad", "Ramoji Film City", "AP 28 TC 7788", "Mahesh Goud", -1, "1 hr 30 min", 32000, 10000, 22000, 0, "Completed", "School picnic, 40 students"),
  bk("BK-1025", "Mr. Prakash", "Hyderabad", "Vijayawada", "AP 09 TF 2210", "Prasad N", 0, "6 hrs", 14500, 3000, 4000, 500, "Ongoing", "One-way drop"),
  bk("BK-1026", "Anitha Weddings", "Hyderabad", "Local Wedding Package", "TS 08 UB 4521", "Suresh Reddy", 0, "10 hrs", 21000, 6000, 15000, 0, "Ongoing", "Decorated vehicle, 10 hours"),
];



/* ---------------- Team → Roles ---------------- */
export const RolesPage = () => (
  <DataPage
    title="Roles" singular="Role" idPrefix="RL" store={roleStore} noDuplicate validate={validateRole}
    subtitle="Create roles, then give each role its pages under Team → Page Access"
    columns={[
      { key: "id", label: "ID", id: true },
      { key: "name", label: "Role Name", icon: ShieldCheck, primary: true },
      { key: "description", label: "Description", icon: FileText },
      { key: "status", label: "Status", icon: Activity, badge: true },
    ]}
    fields={[
      { key: "name", label: "Role Name", required: true, placeholder: "e.g. Dispatcher" },
      { key: "description", label: "Description", placeholder: "What can this role do?" },
      { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], default: "Active" },
    ]}
  />
);

/* ---------------- Team → Page Access (role dropdown → that role's pages, grouped, with switches) ---------------- */
const GROUP_ICON = { Overview: LayoutDashboard, Fleet: Car, Business: Briefcase, Finance: Wallet, Team: Users };

function Switch({ on, onChange, label }: any) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className={`pa-sw ${on ? "on" : ""}`} onClick={() => onChange(!on)} />;
}

export function PageAccessPage() {
  const roles = useStore(roleStore).filter((r) => r.status !== "Inactive");
  const access = useStore(accessStore);
  const [role, setRole] = useState<any>(roles[0]?.name || "");
  const [q, setQ] = useState<any>("");
  const perms = access[role] || {};
  const get = (page, a) => !!perms[page]?.[a];

  const set = (page, a, v) => accessStore.set((s) => {
    const cur = s[role]?.[page] || {};
    const next = { ...cur, [a]: v };
    if (a === "view" && !v) ACCESS_TYPES.forEach((x) => { next[x] = false; }); // no view → no access at all
    if (a !== "view" && v) next.view = true;                                   // add / edit / delete need view
    return { ...s, [role]: { ...(s[role] || {}), [page]: next } };
  });
  const setPages = (pages, a, v) => pages.forEach((p) => set(p.key, a, v));
  const setAll = (v) => APP_PAGES.forEach((p) => ACCESS_TYPES.forEach((a) => set(p.key, a, v)));

  const enabled = APP_PAGES.filter((p) => get(p.key, "view")).length;
  const pct = Math.round((enabled / APP_PAGES.length) * 100);
  const t = q.trim().toLowerCase();
  const groups = PAGE_GROUPS.map((g) => ({ name: g, pages: APP_PAGES.filter((p) => p.group === g && (!t || p.label.toLowerCase().includes(t))) })).filter((g) => g.pages.length);

  return (
    <div className="zpage pa">
      <div className="zhead"><p>Choose a role, then switch on the pages and actions it is allowed to use.</p></div>

      <div className="zcard pa-top">
        <div className="pa-bar">
          <div className="pa-field">
            <label htmlFor="pa-role">Role</label>
            <select id="pa-role" value={role} onChange={(e) => setRole(e.target.value)}>
              {roles.map((r) => <option key={r.id} value={r.name}>{r.name}</option>)}
            </select>
          </div>
          <div className="pa-field">
            <label htmlFor="pa-q">Search page</label>
            <input id="pa-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pages..." />
          </div>
          <div className="pa-actions">
            <button className="zbtn ghost" onClick={() => setAll(true)}>Allow all</button>
            <button className="zbtn ghost" onClick={() => setAll(false)}>Clear all</button>
            <button className="zbtn" onClick={() => toast.success(`Page access saved for ${role}`)}>Save changes</button>
          </div>
        </div>
        <div className="pa-meter">
          <small><b>{role || "—"}</b> can open {enabled} of {APP_PAGES.length} pages ({pct}%)</small>
          <div className="pa-track"><i style={{ width: `${pct}%` }} /></div>
        </div>
      </div>

      {groups.length === 0 && <div className="zcard pa-empty">No pages match “{q}”.</div>}
      {groups.map((g) => {
        const Icon = GROUP_ICON[g.name] || LayoutDashboard;
        const on = g.pages.filter((p) => get(p.key, "view")).length;
        return (
          <div className="zcard pa-group" key={g.name}>
            <div className="pa-ghead">
              <h3><Icon size={16} /> {g.name} <span>{on}/{g.pages.length}</span></h3>
              {ACCESS_TYPES.map((a) => (
                <div className="pa-col" key={a}>
                  <div>{a}</div>
                  <div className="pa-cell"><Switch on={g.pages.every((p) => get(p.key, a))} onChange={(v) => setPages(g.pages, a, v)} label={`${g.name} – all ${a}`} /></div>
                </div>
              ))}
            </div>
            {g.pages.map((p) => (
              <div className="pa-row" key={p.key}>
                <span className={`pa-name ${get(p.key, "view") ? "" : "off"}`}>{p.label}</span>
                {ACCESS_TYPES.map((a) => (
                  <div className="pa-cell" key={a}><Switch on={get(p.key, a)} onChange={(v) => set(p.key, a, v)} label={`${p.label} – ${a}`} /></div>
                ))}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- Payments → Advance Payments ---------------- */
export const AdvancePaymentsPage = () => (
  <DataPage
    title="Advance Payments" singular="Advance Payment" idPrefix="ADV" store={advanceStore} noDuplicate validate={validateAdvance}
    subtitle="Advances received against bookings"
    tabs={[
      { label: "All Advances", icon: ArrowDownToLine },
      { label: "Received", icon: Wallet, test: (r) => r.status === "Received" },
      { label: "Pending", icon: Activity, test: (r) => r.status === "Pending" },
    ]}
    columns={[
      { key: "id", label: "Advance ID", id: true },
      { key: "date", label: "Date", icon: CalendarDays },
      { key: "booking", label: "Booking", icon: CalendarCheck },
      { key: "customer", label: "Customer", icon: UserRound, primary: true },
      { key: "amount", label: "Advance Amount", icon: IndianRupee, money: true },
      { key: "mode", label: "Mode", icon: Wallet },
      { key: "reference", label: "Reference No", icon: Hash },
      { key: "receivedBy", label: "Received By", icon: UserRound },
      { key: "status", label: "Status", icon: Activity, badge: true },
    ]}
    fields={[
      { key: "booking", label: "Booking", type: "select", options: bookings.map((b) => b.id), required: true, half: true,
        autofill: (id) => { const b = bookings.find((x) => x.id === id); return b ? { customer: b.customer } : {}; } },
      { key: "customer", label: "Customer Name", required: true, half: true },
      { key: "date", label: "Date", type: "date", required: true, half: true, maxToday: true },
      { key: "amount", label: "Advance Amount (₹)", type: "number", required: true, half: true },
      { key: "mode", label: "Payment Mode", type: "select", options: ["UPI", "Cash", "Bank Transfer", "Cheque", "Card"], required: true, half: true },
      { key: "reference", label: "Reference No", placeholder: "UPI / cheque / txn no", half: true },
      { key: "receivedBy", label: "Received By", half: true },
      { key: "status", label: "Status", type: "select", options: ["Received", "Pending"], default: "Received", half: true },
    ]}
  />
);
