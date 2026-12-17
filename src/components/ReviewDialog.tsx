import { useEffect, useState } from "react";
import { X, Check, ClipboardCheck } from "lucide-react";

/* One popup to Approve or Reject a request (expense / leave).
   cfg: { title, rows: [{ label, value }], remarksLabel?, approveLabel?, rejectLabel?, onApprove(), onReject(remarks) -> Promise }   (null = closed)
   Approve works at once. Reject first shows the Remarks box (required), then "Confirm Reject". */
export default function ReviewDialog({ cfg, onClose }: any) {
  const [text, setText] = useState<any>("");
  const [err, setErr] = useState<any>("");
  const [busy, setBusy] = useState<any>(""); // "" | "approve" | "reject"
  const [rejecting, setRejecting] = useState<any>(false); // true = Remarks box is open
  useEffect(() => { setText(""); setErr(""); setBusy(""); setRejecting(false); }, [cfg]);
  useEffect(() => {
    if (!cfg) return;
    const h = (e) => e.key === "Escape" && !busy && onClose();
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [cfg, busy, onClose]);
  if (!cfg) return null;

  const close = () => { if (!busy) onClose(); };
  const approve = async () => {
    setBusy("approve");
    try { await cfg.onApprove(); onClose(); } catch { setBusy(""); }
  };
  const reject = async () => {
    const v = text.trim();
    if (!v) { setErr(`${cfg.remarksLabel || "Remarks"} is required to reject`); return; }
    if (v.length > 250) { setErr(`${cfg.remarksLabel || "Remarks"} cannot exceed 250 characters`); return; }
    setBusy("reject");
    try { await cfg.onReject(v); onClose(); } catch { setBusy(""); }
  };
  return (
    <>
      <div className="zscrim" onClick={close} />
      <div className="zconfirm tone-info zreview" role="dialog" aria-modal="true" aria-label={cfg.title}>
        <button type="button" className="zconfirm-x" onClick={close} aria-label="Close"><X size={18} /></button>
        <div className="zconfirm-ico"><ClipboardCheck size={26} /></div>
        <h4>{cfg.title}</h4>
        <dl className="zreview-rows">
          {cfg.rows.map((r) => (<div key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd></div>))}
        </dl>
        {rejecting && (
          <div className="zf" style={{ textAlign: "left", width: "100%" }}>
            <label htmlFor="f_reviewRemarks">{cfg.remarksLabel || "Remarks"}<span className="zreq">*</span></label>
            <textarea id="f_reviewRemarks" rows={3} maxLength={250} autoFocus value={text} aria-invalid={!!err}
              placeholder="e.g. Bill is not clear" onChange={(e) => { setText(e.target.value); setErr(""); }} />
            {err && <small className="zerr" role="alert">{err}</small>}
          </div>
        )}
        <div className="zconfirm-btns">
          {rejecting ? (
            <>
              <button type="button" className="zbtn ghost" onClick={() => { setRejecting(false); setErr(""); }} disabled={!!busy}>Back</button>
              <button type="button" className="zbtn zconfirm-ok danger" onClick={reject} disabled={!!busy}><X size={15} /> {busy === "reject" ? "Rejecting…" : "Confirm Reject"}</button>
            </>
          ) : (
            <>
              <button type="button" className="zbtn zconfirm-ok danger" onClick={() => setRejecting(true)} disabled={!!busy}><X size={15} /> {cfg.rejectLabel || "Reject"}</button>
              <button type="button" className="zbtn zconfirm-ok ok" onClick={approve} disabled={!!busy}><Check size={15} /> {busy === "approve" ? "Approving…" : cfg.approveLabel || "Approve"}</button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
