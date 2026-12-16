import { useEffect } from "react";
import { X, Pencil } from "lucide-react";
import { statusText } from "../../../utils/helpers";

function EscClose({ onClose }: any) {
  useEffect(() => {
    const h = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [onClose]);
  return null;
}

/* Read-only "details" modal opened from a DataPage row */
export default function RecordViewModal({ row, groups, singular, idPrefix, readOnly, tone, viewVal, onClose, onEdit }: any) {
  const idText = typeof row.id === "number" ? `${idPrefix}-${row.id}` : row.id;
  const statusRaw = row.status;
  const showVal = (f) => {
    const raw = row[f.key];
    const empty = raw === undefined || raw === "" || raw === null || (Array.isArray(raw) && !raw.length);
    if (!empty && /status/i.test(f.key) && f.type === "select") return <b className={`zpill ${tone(raw)}`}>{statusText(raw)}</b>;
    return empty ? <span className="zmuted">N/A</span> : viewVal(f, raw);
  };
  const firstF = groups[0]?.[0];
  const titleRaw = row.name || row.title || row.regNo || (firstF ? row[firstF.key] : "") || idText;
  const titleText = String(titleRaw);
  const initials = titleText.split(/\s+/).map((w) => w[0]).filter(Boolean).slice(0, 2).join("").toUpperCase() || "#";
  const fields = groups.flat();
  const wide = (f) => f.type === "textarea" || f.type === "rich" || f.type === "file";
  return (
    <>
      <div className="zscrim" onClick={onClose} />
      <EscClose onClose={onClose} />
    <div className="vw-modal" role="dialog" aria-modal="true" aria-label={`${singular} details`}>
      <div className="vw-banner">
        <div className="vw-av">{initials}</div>
        <div className="vw-ttl">
          <small>{singular} details</small>
          <h4>{titleText}</h4>
          <p><span className="vw-id">{idText}</span></p>
        </div>
        <div className="vw-tags">
          {row.cancelled && <span className="vw-tag bad">Cancelled</span>}
          {statusRaw && !row.cancelled && <span className={`zpill ${tone(statusRaw)}`}>{statusText(statusRaw)}</span>}
        </div>
        <button type="button" className="vw-x" onClick={onClose} aria-label="Close"><X size={18} /></button>
      </div>
      <dl className="vw-body">
        {fields.map((f) => (
          <div className={`vw-item ${wide(f) ? "wide" : ""}`} key={f.key}>
            <dt>{String(f.label).replace(/\s*\(.*?\)/g, "")}</dt>
            <dd>{showVal(f)}</dd>
          </div>
        ))}
      </dl>
      <div className="vw-foot">
        <button type="button" className="zbtn ghost" onClick={onClose}>Close</button>
        {!readOnly && <button type="button" className="zbtn" onClick={() => onEdit(row)}><Pencil size={14} /> Edit {singular}</button>}
      </div>
    </div>
    </>
  );
}
