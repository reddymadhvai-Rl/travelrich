import { useEffect, useState } from "react";
import { Search, Building2 } from "lucide-react";
import Modal from "../../../components/Modal";
import { toast } from "../../../components/Toast";
import { useAppDispatch, useAppSelector } from "../../../redux/hooks";
import { getAllCompanies, getAssignedCompanies, assignCompanies } from "../../../redux/slices/companySlice";

const CSS = `
.zconfirm:has(.asc){width:min(520px,calc(100vw - 32px));max-width:none}
.zconfirm:has(.asc) .zconfirm-btns{margin-top:20px;padding-top:16px;border-top:1px solid var(--zline,#e2e8f0)}
.asc{display:grid;gap:10px;margin-top:12px}
.asc-search{position:relative}
.asc-search svg{position:absolute;left:12px;top:12px;color:#94a3b8}
.asc-search input{width:100%;height:40px;box-sizing:border-box;padding:0 12px 0 36px;border:1px solid var(--zline,#e2e8f0);border-radius:8px;font:inherit}
.asc-search input:focus{outline:2px solid var(--zb,#2563eb);outline-offset:-1px}
.asc-bar{display:flex;justify-content:space-between;align-items:center;font-size:13px;color:#64748b}
.asc-bar button{border:0;background:none;padding:2px 0;font:inherit;font-weight:600;color:var(--zb,#2563eb);cursor:pointer}
.asc-list{display:flex;flex-direction:column;gap:8px;max-height:min(320px,45vh);overflow-y:scroll;overscroll-behavior:contain;padding-right:6px}
.asc-list::-webkit-scrollbar{display:block;width:8px}
.asc-list::-webkit-scrollbar-track{background:#f1f5f9;border-radius:8px}
.asc-list::-webkit-scrollbar-thumb{background:#94a3b8;border-radius:8px}
.asc .asc-row{flex:0 0 auto;display:flex;align-items:center;gap:12px;margin:0;padding:10px 12px;border:1px solid var(--zline,#e2e8f0);border-radius:10px;cursor:pointer}
.asc .asc-row:hover{background:#f8fafc}
.asc .asc-row.on{border-color:var(--zb,#2563eb);background:#eff5ff}
.asc .asc-row input{width:18px;height:18px;flex:none;margin:0 0 0 auto;accent-color:var(--zb,#2563eb)}
.asc-av{width:36px;height:36px;border-radius:8px;display:grid;place-items:center;flex:none;background:#eef2f7;color:#334155}
.asc-txt{min-width:0}
.asc-txt b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.asc-txt small{display:block;color:#64748b;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.asc-empty{text-align:center;color:#64748b;padding:40px 12px}
`;

/* Manage Profiles -> Assign Companies (supervisors) */
export default function AssignCompanyModal({ user, onClose }: any) {
  const dispatch = useAppDispatch();
  const { items, assigning } = useAppSelector((st) => st.companies);
  const [picked, setPicked] = useState<number[] | null>(null); // null until the saved list arrives
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let live = true;
    const fail = (m: any) => live && setError(String(m));
    dispatch(getAllCompanies()).unwrap().catch(fail);
    dispatch(getAssignedCompanies(user.authId)).unwrap().then((d) => live && setPicked((d?.companyIds || []).map(Number))).catch(fail);
    return () => { live = false; };
  }, [user.authId, dispatch]);

  const toggle = (id: number) => setPicked((p) => (p!.includes(id) ? p!.filter((x) => x !== id) : [...p!, id]));
  const save = async () => {
    try {
      const res = await dispatch(assignCompanies({ userId: user.authId, companyIds: picked! })).unwrap();
      toast.success(res?.message || "Companies assigned successfully");
      onClose();
    } catch (m) {
      toast.error(String(m));
    }
  };

  const term = search.trim().toLowerCase();
  const shown = items.filter((c: any) => `${c.name} ${c.location?.site || ""}`.toLowerCase().includes(term));
  const shownIds = shown.map((c: any) => Number(c.id));
  const allOn = !!picked && shownIds.length > 0 && shownIds.every((id) => picked.includes(id));
  /* select / clear only the companies currently listed */
  const toggleAll = () => setPicked((p) => (allOn ? p!.filter((x) => !shownIds.includes(x)) : [...new Set([...p!, ...shownIds])]));

  return (
    <Modal open title={`Assign Companies – ${user.name}`} onClose={onClose}
      footer={<>
        <button type="button" className="zbtn ghost" onClick={onClose}>Cancel</button>
        {/* disabled until the saved list is loaded, so a failed load cannot remove assignments */}
        <button type="button" className="zbtn" disabled={picked === null || !!error || assigning} onClick={save}>{assigning ? "Saving..." : "Save"}</button>
      </>}>
      <style>{CSS}</style>
      <div className="asc">
        {error ? <p role="alert" className="asc-empty">{error}</p> : picked === null ? <p className="asc-empty">Loading companies…</p> : (
          <>
            <div className="asc-search">
              <Search size={16} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search company" aria-label="Search company" />
            </div>
            <div className="asc-bar">
              <span>{picked.length} selected</span>
              {shown.length > 0 && <button type="button" onClick={toggleAll}>{allOn ? "Clear all" : "Select all"}</button>}
            </div>
            <div className="asc-list">
              {shown.map((c: any) => {
                const on = picked.includes(Number(c.id));
                return (
                  <label key={c.id} className={`asc-row ${on ? "on" : ""}`}>
                    <span className="asc-av"><Building2 size={18} /></span>
                    <span className="asc-txt">
                      <b title={c.name}>{c.name}</b>
                      {c.location?.site && <small title={c.location.site}>{c.location.site}</small>}
                    </span>
                    <input type="checkbox" checked={on} onChange={() => toggle(Number(c.id))} />
                  </label>
                );
              })}
              {!shown.length && <p className="asc-empty">No companies found</p>}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}