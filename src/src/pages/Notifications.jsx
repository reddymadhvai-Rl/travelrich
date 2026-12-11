import { useState } from "react";
import { Trash2, Send, X, Bell, Tag, Users, Clock, Activity, FileText, Megaphone } from "lucide-react";
import DataPage from "../components/DataPage.jsx";
import { toast } from "../components/Toast.jsx";
import { useStore } from "../masterStore.js";
import { sentStore, removeSent, clearSent, sendNotif, NOTIF_TYPES, NOTIF_AUDIENCE, WISH_TEMPLATES } from "../notificationStore.js";
import "../notify.css";

/* Send Notification popup (same drawer design as the other add forms) – wishes / announcements / reminders / alerts */
function SendPopup({ onClose }) {
  const [f, setF] = useState({ type: "Wishes", to: "Everyone", title: "", text: "" });
  const [err, setErr] = useState({});
  const set = (k, v) => { setF((p) => ({ ...p, [k]: v })); setErr((p) => ({ ...p, [k]: "" })); };
  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (f.title.trim().length < 3) er.title = "Enter a title (min 3 characters)";
    if (f.text.trim().length < 3) er.text = "Enter a message (min 3 characters)";
    setErr(er);
    if (Object.keys(er).length) return;
    sendNotif({ ...f, title: f.title.trim(), text: f.text.trim() });
    toast.success(`${f.type} sent to ${f.to}`);
    onClose();
  };
  const e1 = (k) => err[k] && <small role="alert" style={{ color: "#e0314b", display: "block", marginTop: 4 }}>{err[k]}</small>;
  return (
    <div className="zpage">
      <div className="zscrim" onClick={onClose} />
      <form className="zdrawer" onSubmit={submit} noValidate role="dialog" aria-modal="true" aria-label="Send notification">
        <div className="zdh"><b>Send Notification</b><button type="button" className="zx" onClick={onClose} aria-label="Close"><X size={18} /></button></div>
        <div className="zdb">
          <div className="zrow2">
            <div className="zf"><label htmlFor="sn_type">Type</label>
              <select id="sn_type" value={f.type} onChange={(e) => set("type", e.target.value)}>{Object.keys(NOTIF_TYPES).map((t) => <option key={t}>{t}</option>)}</select></div>
            <div className="zf"><label htmlFor="sn_to">Send To</label>
              <select id="sn_to" value={f.to} onChange={(e) => set("to", e.target.value)}>{NOTIF_AUDIENCE.map((t) => <option key={t}>{t}</option>)}</select></div>
          </div>
          {f.type === "Wishes" && (
            <div className="zf"><label>Quick wishes</label>
              <div className="nt-chips">{WISH_TEMPLATES.map((w) => <button type="button" key={w.label} onClick={() => { set("title", w.title); set("text", w.text); }}>{w.label}</button>)}</div></div>
          )}
          <div className="zf"><label htmlFor="sn_title">Title<span className="zreq">*</span></label>
            <input id="sn_title" value={f.title} maxLength={80} placeholder="e.g. Happy Birthday!" onChange={(e) => set("title", e.target.value)} />{e1("title")}</div>
          <div className="zf"><label htmlFor="sn_text">Message<span className="zreq">*</span></label>
            <textarea id="sn_text" rows={4} value={f.text} maxLength={250} placeholder="Write your message" onChange={(e) => set("text", e.target.value)} />{e1("text")}</div>
        </div>
        <div className="zdf">
          <button className="zbtn" type="submit"><Send size={15} /> Send</button>
          <button type="button" className="zbtn ghost" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

/* Sidebar → Notifications: send wishes / announcements / reminders / alerts and see everything that was sent.
   (The top-bar bell → "View all notifications" is a different page: /notifications/all) */
export default function NotificationsPage() {
  const list = useStore(sentStore);
  const [sending, setSending] = useState(false);
  const rows = list.map((n) => ({ ...n, status: "Sent" }));

  const remote = {
    rows, loading: false,
    onDelete: (r) => { removeSent(r.id); toast.success("Notification deleted"); },
  };

  return (
    <>
      <DataPage
        title="Notifications" singular="Notification" idPrefix="NT" remote={remote} noDuplicate noEdit noCancel
        subtitle="Send wishes, announcements, reminders and alerts to drivers, staff and companies."
        onNew={() => setSending(true)}
        headActions={<button className="zbtn ghost" onClick={clearSent} disabled={!list.length}><Trash2 size={15} /> Clear all</button>}
        tabs={[
          { label: "All Sent", icon: Send },
          ...Object.keys(NOTIF_TYPES).map((t) => ({ label: t, icon: Megaphone, test: (r) => r.kind === t })),
        ]}
        listKeys={["id", "title", "text", "kind", "to", "time", "status"]}
        quickFilters={["kind", "to"]}
        columns={[
          { key: "id", label: "ID", id: true },
          { key: "title", label: "Title", icon: Bell, primary: true },
          { key: "text", label: "Message", icon: FileText },
          { key: "kind", label: "Type", icon: Tag },
          { key: "to", label: "Sent To", icon: Users },
          { key: "time", label: "Sent", icon: Clock },
          { key: "status", label: "Status", icon: Activity, badge: true },
        ]}
        fields={[
          { key: "kind", label: "Type", type: "select", options: Object.keys(NOTIF_TYPES) },
          { key: "to", label: "Sent To", type: "select", options: NOTIF_AUDIENCE },
        ]}
      />
      {sending && <SendPopup onClose={() => setSending(false)} />}
    </>
  );
}
