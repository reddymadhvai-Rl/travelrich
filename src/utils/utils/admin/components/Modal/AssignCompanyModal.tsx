import { useEffect, useState } from "react";
import Modal from "../../../components/Modal";
import { toast } from "../../../components/Toast";
import { useAppDispatch, useAppSelector } from "../../../redux/hooks";
import { getAllCompanies, getAssignedCompanies, assignCompanies } from "../../../redux/slices/companySlice";

/* Manage Profiles -> Assign Companies (supervisors) */
export default function AssignCompanyModal({ user, onClose }: any) {
  const dispatch = useAppDispatch();
  const { items, assigning } = useAppSelector((st) => st.companies);
  const [picked, setPicked] = useState<number[] | null>(null); // null until the saved list arrives
  const [error, setError] = useState("");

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

  return (
    <Modal open title={`Assign Companies – ${user.name}`} onClose={onClose}
      footer={<>
        <button type="button" className="zbtn ghost" onClick={onClose}>Cancel</button>
        {/* disabled until the saved list is loaded, so a failed load cannot remove assignments */}
        <button type="button" className="zbtn" disabled={picked === null || !!error || assigning} onClick={save}>{assigning ? "Saving..." : "Save"}</button>
      </>}>
      {error ? <p role="alert">{error}</p> : picked === null ? <p>Loading…</p> : (
        <div style={{ maxHeight: 300, overflowY: "auto", display: "grid", gap: 8 }}>
          {items.map((c) => (
            <label key={c.id} style={{ display: "flex", gap: 8, alignItems: "center", cursor: "pointer" }}>
              <input type="checkbox" checked={picked.includes(Number(c.id))} onChange={() => toggle(Number(c.id))} />
              {c.name}
            </label>
          ))}
          {!items.length && <p>No companies found</p>}
        </div>
      )}
    </Modal>
  );
}
