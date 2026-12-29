import { useEffect } from "react";
import { X } from "lucide-react";

/* Generic centred dialog (scrim + panel). Closes on Escape and on scrim click.
   For confirmations / record drawers see ./modals/. */
export default function Modal({ open, title, onClose, children, footer }: any) {
  useEffect(() => {
    if (!open) return;
    const h = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <>
      <div className="zscrim" onClick={onClose} />
      <div className="zconfirm" role="dialog" aria-modal="true" aria-label={title} style={{ textAlign: "left" }}>
        <button type="button" className="zconfirm-x" onClick={onClose} aria-label="Close"><X size={18} /></button>
        {title && <h4>{title}</h4>}
        <div>{children}</div>
        {footer && <div className="zconfirm-btns">{footer}</div>}
      </div>
    </>
  );
}
