import { X } from "lucide-react";

/* New / Edit record drawer used by DataPage – the fields are passed in as children */
export default function RecordFormModal({ title, isEdit, onSubmit, onSaveAndNew, onClose, busy, children }: any) {
  return (
    <>
      <div className="zscrim" onClick={onClose} />
      <form className="zdrawer" onSubmit={onSubmit} noValidate>
        <div className="zdh">
          <b>{title}</b>
          <button type="button" className="zx" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="zdb">{children}</div>
        <div className="zdf">
          <button className="zbtn" type="submit" disabled={busy}>{busy && <span className="zspinner on-btn" aria-hidden="true" />}{busy ? "Saving…" : isEdit ? "Update" : "Add"}</button>
          <button type="button" className="zbtn ghost" onClick={onClose}>Cancel</button>
          {!isEdit && <button type="button" className="zlink-b" onClick={onSaveAndNew} disabled={busy}>Add &amp; New</button>}
        </div>
      </form>
    </>
  );
}
