import { useState } from "react";
import { Trash2, Send, X, Bell, Tag, Users, Clock, Activity, FileText, Megaphone } from "lucide-react";
import DataPage from "../../components/DataPage";
import { useStore } from "../../redux/stores/masterStore";
import { sentStore, clearSent, NOTIF_TYPES, NOTIF_AUDIENCE } from "../../redux/stores/notificationStore";
import SendNotificationModal from "../components/Modal/SendNotificationModal";
import "../../assets/styles/notify.css";

/* Sidebar → Notifications: send wishes / announcements / reminders / alerts and see everything that was sent.
   (The top-bar bell → "View all notifications" is a different page: /notifications/all) */
export default function NotificationsPage() {
  const list = useStore(sentStore);
  const [sending, setSending] = useState<any>(false);

  return (
    <>
      <DataPage
        title="Notifications" singular="Notification" idPrefix="NT" store={sentStore} noDuplicate noEdit noCancel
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
      {sending && <SendNotificationModal onClose={() => setSending(false)} />}
    </>
  );
}
