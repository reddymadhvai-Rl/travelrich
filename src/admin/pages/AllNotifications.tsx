import { useState } from "react";
import "../../assets/styles/notify.css";
import { CheckCheck, Clock, Trash2, BellOff } from "lucide-react";
import { useStore } from "../../redux/stores/masterStore";
import { notifStore, markRead, markAllRead, removeNotif, clearNotifs } from "../../redux/stores/notificationStore";

/* Top bar → bell → "View all notifications": the same list design as the bell dropdown, shown as a full page.
   (Sidebar → Notifications is a different page: the notifications you send.) */
export default function AllNotificationsPage() {
  const list = useStore(notifStore);
  const [tab, setTab] = useState<any>("all");
  const unread = list.filter((n) => n.unread).length;
  const shown = tab === "unread" ? list.filter((n) => n.unread) : list;

  return (
    <div className="zpage">
      <div className="zcard" style={{ margin: "0 auto", padding: 0, overflow: "hidden" }}>
        <div className="dd-head">
          <h4>Notifications {unread > 0 && <span className="count">{unread} new</span>}</h4>
          <button className="link-btn" onClick={markAllRead} disabled={!unread}>
            <CheckCheck size={14} style={{ verticalAlign: -3 }} /> Mark all read
          </button>
        </div>
        <div className="nt-tabs" role="tablist">
          <button role="tab" aria-selected={tab === "all"} className={tab === "all" ? "on" : ""} onClick={() => setTab("all")}>All <span>{list.length}</span></button>
          <button role="tab" aria-selected={tab === "unread"} className={tab === "unread" ? "on" : ""} onClick={() => setTab("unread")}>Unread <span>{unread}</span></button>
        </div>
        <div className="notif-list" style={{ maxHeight: "none" }}>
          {shown.length === 0 && (
            <div className="nt-empty"><BellOff size={34} /><b>No notifications</b><span>{tab === "unread" ? "Nothing unread right now." : "New alerts will show up here."}</span></div>
          )}
          {shown.map((n) => (
            <div key={n.id} className={`notif ${n.unread ? "unread" : ""}`} onClick={() => markRead(n.id)}>
              <span className={`mini-ico tone-${n.tone}`}><n.icon size={16} /></span>
              <div className="n-body">
                <b>{n.title}</b>
                <p>{n.text}</p>
                <span><Clock size={11} /> {n.time}</span>
              </div>
              {n.unread && <i className="n-dot" />}
              <button className="nt-x" title="Delete" aria-label="Delete notification" onClick={(e) => { e.stopPropagation(); removeNotif(n.id); }}><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
        <div className="dd-foot">
          <button className="link-btn" onClick={clearNotifs} disabled={!list.length}>Clear all</button>
        </div>
      </div>
    </div>
  );
}
