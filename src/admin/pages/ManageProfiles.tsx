import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MoreHorizontal, Plus, Pencil, Eye, Trash2, UsersRound, UserRound, UserCheck, UserX } from "lucide-react";
import { toast } from "../../components/Toast";
import { Menu } from "../../components/DataPage";
import ConfirmDialog from "../components/Modal/ConfirmDialog";
import { usePagination } from "../../components/Pagination";
import SearchBar from "../../components/SearchBar";
import { applyFilters, countFilters } from "../../components/FilterPanel";
import { useStore, driverStore } from "../../redux/stores/masterStore";
import { supervisorStore } from "../../redux/stores/teamStore";
import { day } from "../../utils/driverShared";

/* Profiles → Manage Profiles: drivers and supervisors in one list, laid out like Manage Vehicles. */
const showDate = (v) => (v ? day(v).split("-").reverse().join("/") : "");
const money = (v) => (v === "" || v == null ? "" : "₹" + Number(v).toLocaleString("en-IN", { maximumFractionDigits: 0 }));
const statusTone = (s) => (s === "Active" ? "st-teal" : "st-gray");
const typeTone = (t) => (t === "Driver" ? "st-blue" : t === "Admin" ? "st-teal" : "st-orange");

export default function ManageProfiles() {
  const nav = useNavigate();
  const drivers = useStore(driverStore);
  const supervisors = useStore(supervisorStore);
  const [tab, setTab] = useState<any>(0);
  const [q, setQ] = useState<any>("");
  const [fv, setFv] = useState<any>({});
  const [fMode, setFMode] = useState<any>("all");
  const [confirm, setConfirm] = useState<any>(null);

  const all = useMemo(() => [
    ...drivers.map((d) => ({ ...d, userType: "Driver", shownId: `DR${d.id}` })),
    ...supervisors.map((s) => ({ ...s, userType: s.userType || "Supervisor", shownId: s.id })),
  ], [drivers, supervisors]);

  const tabs = [
    { label: "All Profiles", icon: UsersRound, test: () => true },
    { label: "Drivers", icon: UserRound, test: (r) => r.userType === "Driver" },
    { label: "Supervisors", icon: UserRound, test: (r) => r.userType === "Supervisor" },
    { label: "Admins", icon: UserRound, test: (r) => r.userType === "Admin" },
    { label: "Active", icon: UserCheck, test: (r) => r.status === "Active" },
    { label: "Inactive", icon: UserX, test: (r) => r.status === "Inactive" },
  ];

  const optionsOf = (k) => [...new Set(all.map((r) => r[k]).filter(Boolean))].map(String);
  const filterDefs = [["userType", "User Type"], ["gender", "Gender"], ["maritalStatus", "Marital Status"], ["workLocation", "Work Location"], ["status", "Status"]]
    .map(([key, label]) => ({ key, label, kind: "select", options: optionsOf(key) }));
  const activeFilters = countFilters(filterDefs, fv); // eslint-disable-line no-unused-vars

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return applyFilters(all.filter(tabs[tab].test), filterDefs, fv, fMode)
      .filter((r) => !t || [r.shownId, r.name, r.mobileNumber, r.email, r.workLocation, r.userType].some((v) => String(v || "").toLowerCase().includes(t))); // eslint-disable-line
  }, [all, tab, q, fv, fMode]); // eslint-disable-line

  const { rows: pageRows, pager } = usePagination(list);

  const remove = (r) => setConfirm({
    tone: "danger", title: "Delete profile?", message: `${r.name} (${r.userType}) will be permanently removed. This action cannot be undone.`,
    confirmLabel: "Yes, delete",
    run: () => {
      if (r.userType !== "Driver") { supervisorStore.set((l) => l.filter((x) => x.id !== r.id)); toast.success(`${r.userType} deleted successfully`); return; }
      driverStore.remove(r.id);
      toast.success("Driver deleted successfully");
    },
  });

  return (
    <div className="zpage">
      <div className="zhead">
        <p>Manage driver, supervisor and admin profiles. Click a name to open the profile.</p>
        <button className="zbtn" onClick={() => nav("/profiles/new")}><Plus size={15} /> Add Profile</button>
      </div>

      <div className="zcard">
        <div className="ztabs">
          {tabs.map((t, i) => (
            <button key={t.label} className={tab === i ? "on" : ""} onClick={() => setTab(i)}>
              <t.icon size={16} />{t.label}
              <span style={{ marginLeft: 6, opacity: 0.7 }}>({all.filter(t.test).length})</span>
            </button>
          ))}
        </div>

        <div className="zbar">
          <div className="zbar-l" />
          <div className="zbar-r">
            <SearchBar value={q} onSearch={setQ} placeholder="Search profiles" defs={filterDefs} fv={fv} onFv={setFv} mode={fMode} onMode={setFMode} />
          </div>
        </div>

        <div className="zscroll zscroll-fit">
          <table className="ztable">
            <thead>
              <tr>
                <th className="idcol">ID</th><th>Full Name</th><th>User Type</th><th>Mobile Number</th><th>Gender</th>
                <th>Work Location</th><th>Date of Joining</th><th style={{ textAlign: "right" }}>Salary</th><th>Status</th>
                <th className="actcol">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((r) => (
                <tr key={r.shownId}>
                  <td className="idcol"><span className="zchip">{r.shownId}</span></td>
                  <td className="prim">
                    <button type="button" className="zlink" onClick={() => nav(r.userType === "Driver" ? `/drivers/${r.id}` : `/profiles/${r.id}/edit`)}>{r.name}</button>
                  </td>
                  <td className="zst"><span className={`zpill ${typeTone(r.userType)}`}>{r.userType}</span></td>
                  <td>{r.mobileNumber || <span className="zmuted">N/A</span>}</td>
                  <td>{r.gender || <span className="zmuted">N/A</span>}</td>
                  <td>{r.workLocation || <span className="zmuted">N/A</span>}</td>
                  <td>{showDate(r.dateOfJoining) || <span className="zmuted">N/A</span>}</td>
                  <td style={{ textAlign: "right" }}>{money(r.salary) || <span className="zmuted">N/A</span>}</td>
                  <td className="zst"><span className={`zpill ${statusTone(r.status)}`}>{r.status || "Active"}</span></td>
                  <td className="actcol">
                    <span className="zacts">
                      <button onClick={() => nav(`/profiles/${r.id}/edit`)} title="Edit" aria-label="Edit"><Pencil size={16} /></button>
                      <button className="del" onClick={() => remove(r)} title="Delete" aria-label="Delete"><Trash2 size={16} /></button>
                      {r.userType === "Driver" && (
                        <Menu align="right" fixed trigger={() => <button title="More" aria-label="More"><MoreHorizontal size={16} /></button>}>
                          <button onClick={() => nav(`/drivers/${r.id}`)}><Eye size={15} /> View</button>
                        </Menu>
                      )}
                    </span>
                  </td>
                </tr>
              ))}
              {!list.length && <tr><td className="zempty" colSpan={10}>No profiles found</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="zfoot">Total Count: <b>{list.length}</b></div>
        {pager}
      </div>
      <ConfirmDialog cfg={confirm} onClose={() => setConfirm(null)} />
    </div>
  );
}
