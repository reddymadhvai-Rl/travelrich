import { useEffect, useState } from "react";
import { X } from "lucide-react";

/* popup that asks for a required text (reject reason / remarks) before running an action.
   cfg: { title, message?, label, placeholder?, confirmLabel?, max?, run(text) -> Promise }   (null = closed) */
export default function ReasonDialog({ cfg, onClose }: any) {
  const [text, setText] = useState<any>("");
  const [err, setErr] = useState<any>("");
  const [busy, setBusy] = useState<any>(false);
  useEffect(() => { setText(""); setErr(""); setBusy(false); }, [cfg]);
  useEffect(() => {
    if (!cfg) return;
    const h = (e) => e.key === "Escape" && !busy && onClose();
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [cfg, busy, onClose]);
  if (!cfg) return null;

  const max = cfg.max || 250;
  const close = () => { if (!busy) onClose(); };
  const submit = async (e) => {
    e.preventDefault();
    const v = text.trim();
    if (!v) { setErr(`${cfg.label} is required`); return; }
    if (v.length > max) { setErr(`${cfg.label} cannot exceed ${max} characters`); return; }
    setBusy(true);
    try { await cfg.run(v); onClose(); } catch { setBusy(false); }
  };
  return (
    <>
      <div className="zscrim" onClick={close} />
      <form className="zconfirm tone-danger" role="dialog" aria-modal="true" aria-label={cfg.title} onSubmit={submit} noValidate>
        <button type="button" className="zconfirm-x" onClick={close} aria-label="Close"><X size={18} /></button>
        <div className="zconfirm-ico"><X size={26} /></div>
        <h4>{cfg.title}</h4>
        {cfg.message && <p>{cfg.message}</p>}
        <div className="zf" style={{ textAlign: "left", width: "100%" }}>
          <label htmlFor="f_reasonText">{cfg.label}<span className="zreq">*</span></label>
          <textarea id="f_reasonText" rows={3} maxLength={max} autoFocus value={text} aria-invalid={!!err}
            placeholder={cfg.placeholder || `Enter ${cfg.label.toLowerCase()}`} onChange={(e) => { setText(e.target.value); setErr(""); }} />
          {err && <small className="zerr" role="alert">{err}</small>}
        </div>
        <div className="zconfirm-btns">
          <button type="button" className="zbtn ghost" onClick={close} disabled={busy}>Cancel</button>
          <button type="submit" className="zbtn zconfirm-ok danger" disabled={busy}>{busy ? "Please wait…" : cfg.confirmLabel || "Confirm"}</button>
        </div>
      </form>
    </>
  );
}
