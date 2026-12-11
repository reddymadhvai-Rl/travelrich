import { useCallback, useEffect, useRef, useState } from "react";
import api from "../api.js";
import { toast } from "../components/Toast.jsx";
import { LIST_BODY, asRow, apiError, clean, toFormData } from "../masterApi.js";

/**
 * Everything a DataPage needs to work against  /admin/<path>/list | create | update/:id | delete/:id
 *   toRow(apiRow) -> table row          toBody(formData) -> request body
 *   validate(form, editId, rows) -> { field: message }      multipart: send FormData (file uploads)
 *   onLoaded(rows): optional (e.g. sync a shared store)
 * Returns the `remote` prop for <DataPage />.
 */
export function useRemote({ path, singular, toRow = asRow, toBody, validate, multipart = false, onLoaded }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null); // row currently being deleted / toggled
  const cfg = useRef({});
  cfg.current = { toRow, toBody, validate, multipart, onLoaded };
  const name = singular.toLowerCase();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.post(`/admin/${path}/list`, LIST_BODY);
      const list = (data.data || []).map((r) => cfg.current.toRow(r));
      setRows(list);
      cfg.current.onLoaded?.(list);
    } catch (e) {
      toast.error(apiError(e, `Could not load ${name}s`));
    } finally { setLoading(false); }
  }, [path]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [load]);

  const run = async (call, okMsg, failMsg, rowId = null) => {
    setSaving(true);
    setBusyId(rowId);
    try {
      const res = await call();
      toast.success(res?.data?.message || okMsg);
      await load();
      return true;
    } catch (e) {
      toast.error(apiError(e, failMsg));
      return false;
    } finally { setSaving(false); setBusyId(null); }
  };
  const payload = (d) => (cfg.current.multipart ? toFormData(cfg.current.toBody(d)) : clean(cfg.current.toBody(d)));

  return {
    rows, loading, saving, busyId, reload: load,
    validate: (form, editId, all) => cfg.current.validate?.(form, editId, all) || {},
    onSave: (d, editId) => (editId !== null
      ? run(() => api.put(`/admin/${path}/update/${editId}`, payload(d)), `${singular} updated successfully`, `Could not update ${name}`)
      : run(() => api.post(`/admin/${path}/create`, payload(d)), `${singular} added successfully`, `Could not add ${name}`)),
    onDelete: (r) => run(() => api.delete(`/admin/${path}/delete/${r.id}`), `${singular} deleted successfully`, `Could not delete ${name}`, r.id),
    onToggle: (r) => run(() => api.put(`/admin/${path}/update/${r.id}`, payload({ ...r, status: r.status === "Active" ? "Inactive" : "Active" })), `${singular} updated successfully`, `Could not update ${name}`, r.id),
  };
}

/* Dropdown data that lives in its own table (company types, licence types ...). Rows are { id, name }. */
export function useLookup(path) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    let live = true;
    api.post(`/admin/${path}/list`, LIST_BODY)
      .then(({ data }) => { if (live) setItems((Array.isArray(data) ? data : data.data || []).filter((x) => x.status !== false)); })
      .catch(() => {});
    return () => { live = false; };
  }, [path]);
  return { items, names: items.map((x) => x.name), idOf: (n) => items.find((x) => x.name === n)?.id };
}
