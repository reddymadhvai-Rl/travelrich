import { useEffect } from "react";
import { Trash2, X, RotateCcw, Ban } from "lucide-react";

/* popup confirmation dialog (replaces browser alerts) */
export default function ConfirmDialog({ cfg, onClose }: any) {
  useEffect(() => {
    if (!cfg) return;
    const h = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [cfg, onClose]);
  if (!cfg) return null;
  const Icon = cfg.tone === "danger" ? Trash2 : cfg.tone === "info" ? RotateCcw : Ban;
  return (
    <>
      <div className="zscrim" onClick={onClose} />
      <div className={`zconfirm tone-${cfg.tone || "warn"}`} role="alertdialog" aria-modal="true" aria-label={cfg.title}>
        <button type="button" className="zconfirm-x" onClick={onClose} aria-label="Close"><X size={18} /></button>
        <div className="zconfirm-ico"><Icon size={26} /></div>
        <h4>{cfg.title}</h4>
        <p>{cfg.message}</p>
        <div className="zconfirm-btns">
          <button type="button" className="zbtn ghost" onClick={onClose}>{cfg.cancelLabel || "No, keep it"}</button>
          <button type="button" className={`zbtn zconfirm-ok ${cfg.tone || "warn"}`} autoFocus onClick={() => { cfg.run(); onClose(); }}>{cfg.confirmLabel || "Yes, confirm"}</button>
        </div>
      </div>
    </>
  );
}
