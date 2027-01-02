import { byId } from "../../utils/helpers";
import { branchLabel } from "../../redux/stores/useEmployee";
import { useBranchRows } from "../../redux/stores/branchStore";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Pencil, Eye, Trash2, Building2, UsersRound, UserRound, UserCheck, UserX } from "lucide-react";
import { toast } from "../../components/Toast";
import ConfirmDialog from "../components/Modal/ConfirmDialog";
import AssignCompanyModal from "../components/Modal/AssignCompanyModal";
import { usePagination } from "../../components/Pagination";
import SearchBar from "../../components/SearchBar";
import { applyFilters, countFilters } from "../../components/FilterPanel";
import { day } from "../../utils/driverShared";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { getAllEmployees, deleteEmployee } from "../../redux/slices/employeeSlice";

/* Profiles → Manage Profiles: drivers and supervisors in one list, laid out like Manage Vehicles. */
const showDate = (v) => (v ? day(v).split("-").reverse().join("/") : "");
const statusTone = (s) => (s === "Active" ? "st-teal" : "st-gray");
const typeTone = (t) => (t === "Driver" ? "st-blue" : t === "Admin" ? "st-teal" : "st-orange");

export default function ManageProfiles() {
  const nav = useNavigate();
  const branchRows: any[] = useBranchRows(); // every Master Data -> Branch
  const [tab, setTab] = useState<any>(0);
  const [q, setQ] = useState<any>("");
  const [fv, setFv] = useState<any>({});
  const [fMode, setFMode] = useState<any>("all");
  const [confirm, setConfirm] = useState<any>(null);
  const [assignTo, setAssignTo] = useState<any>(null); // supervisor whose companies are being assigned

  const dispatch = useAppDispatch();
  const { items: all, fetching: loading } = useAppSelector((st) => st.employee);
  const load = () => dispatch(getAllEmployees()).unwrap().catch((m) => toast.error(m));
  useEffect(() => { load(); }, []); // eslint-disable-line

  const tabs = [
    { label: "All Profiles", icon: UsersRound, test: () => true },
    { label: "Drivers", icon: UserRound, test: (r) => r.userType === "Driver" },
    { label: "Supervisors", icon: UserRound, test: (r) => r.userType === "Supervisor" },
    { label: "Admins", icon: UserRound, test: (r) => r.userType === "Admin" },
    { label: "Active", icon: UserCheck, test: (r) => r.status === "Active" },
    { label: "In-active", icon: UserX, test: (r) => r.status === "Inactive" },
  ];

  const optionsOf = (k) => [...new Set(all.map((r) => r[k]).filter(Boolean))].map(String);
  const filterDefs = [["userType", "User Type"], ["designationName", "Designation"], ["status", "Status"]]
    .map(([key, label]) => ({ key, label, kind: "select", options: optionsOf(key) }));
  filterDefs.unshift({ key: "branch", label: "Branch", kind: "select", options: branchRows.map((b) => b.name) });
  const activeFilters = countFilters(filterDefs, fv); // eslint-disable-line no-unused-vars

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return applyFilters(all.filter(tabs[tab].test).map((r) => ({ ...r, branch: branchLabel(r) })), filterDefs, fv, fMode)
      .filter((r) => !t || [r.employeeId, r.name, r.mobileNumber, r.email, r.designationName, r.userType].some((v) => String(v || "").toLowerCase().includes(t))).sort((a, b) => byId({ id: a.authId }, { id: b.authId })); // eslint-disable-line
  }, [all, tab, q, fv, fMode, branchRows]); // eslint-disable-line

  const { rows: pageRows, pager } = usePagination(list);

  const remove = (r) => setConfirm({
    tone: "danger", title: "Delete profile?", message: `${r.name} (${r.userType}) will be permanently removed. This action cannot be undone.`,
    confirmLabel: "Yes, delete",
    run: async () => {
      try { const res = await dispatch(deleteEmployee(r.authId)).unwrap(); toast.success(res?.message || "Employee deleted successfully"); }
      catch (m) { toast.error(String(m)); }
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
                <th className="idcol">SL No</th><th>Employee ID</th><th>Full Name</th><th>User Type</th><th>Mobile Number</th><th>Email</th>
                <th>Designation</th><th>Branch</th><th>Site / Work Location</th><th>Is Fixed</th><th>Date of Joining</th><th>Status</th>
                <th className="actcol">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((r) => (
                <tr key={r.authId}>
                  <td className="idcol">{list.indexOf(r) + 1}</td>
                  <td>{r.employeeId ? <span className="zchip">{r.employeeId}</span> : <span className="zmuted">N/A</span>}</td>
                  <td className="prim">
                    {r.id ? <button type="button" className="zlink" onClick={() => nav(`/profiles/${r.authId}`)}>{r.name}</button> : <>{r.name}</>}
                  </td>
                  <td className="zst"><span className={`zpill ${typeTone(r.userType)}`}>{r.userType}</span></td>
                  <td>{r.mobileNumber || <span className="zmuted">N/A</span>}</td>
                  <td>{r.email || <span className="zmuted">N/A</span>}</td>
                  <td>{r.designationName || <span className="zmuted">N/A</span>}</td>
                  <td>{branchLabel(r) || <span className="zmuted">N/A</span>}</td>
                  <td>{r.siteLocationName || <span className="zmuted">N/A</span>}</td>
                  <td>{r.isFixed == null ? <span className="zmuted">N/A</span> : r.isFixed ? "True" : "False"}</td>
                  <td>{showDate(r.dateOfJoining) || <span className="zmuted">N/A</span>}</td>
                  <td className="zst"><span className={`zpill ${statusTone(r.status)}`}>{r.status || "Active"}</span></td>
                  <td className="actcol">
                    {/* users without employee details have no employee id */}

                    <span className="zacts">
                      {r.userType === "Supervisor" && <button onClick={() => setAssignTo(r)} title="Assign Companies" aria-label="Assign Companies"><Building2 size={16} /></button>}
                      <button onClick={() => nav(`/profiles/${r.authId}`)} title="View" aria-label="View"><Eye size={16} /></button>
                      <button onClick={() => nav(`/profiles/${r.authId}/edit`)} title="Edit" aria-label="Edit"><Pencil size={16} /></button>
                      <button className="del" onClick={() => remove(r)} title="Delete" aria-label="Delete"><Trash2 size={16} /></button>
                    </span>

                  </td>
                </tr>
              ))}
              {!list.length && <tr><td className="zempty" colSpan={13}>{loading ? "Loading profiles…" : "No profiles found"}</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="zfoot">Total Count: <b>{list.length}</b></div>
        {pager}
      </div>
      <ConfirmDialog cfg={confirm} onClose={() => setConfirm(null)} />
      {assignTo && <AssignCompanyModal user={assignTo} onClose={() => setAssignTo(null)} />}
    </div>
  );
}
