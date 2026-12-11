import { ShieldCheck, TriangleAlert, UserX, Wrench, Wallet, Gift, Megaphone, Bell } from "lucide-react";
import { createStore } from "./masterStore.js";

/* Shared by the top-bar bell, the sidebar badge and the Notifications page (DUMMY data – replace with an API). */
export const notifStore = createStore([
  { id: 1, tone: "red", icon: ShieldCheck, kind: "Alert", to: "Admin", title: "Insurance expired", text: "TS 10 UC 3344 insurance expired 3 days ago.", time: "10 min ago", unread: true },
  { id: 2, tone: "red", icon: TriangleAlert, kind: "Alert", to: "Admin", title: "Vehicle breakdown", text: "TS 06 UH 1100 – engine overheating at Shamshabad ORR.", time: "35 min ago", unread: true },
  { id: 3, tone: "pink", icon: UserX, kind: "Reminder", to: "Admin", title: "Employee on leave", text: "Anil Yadav and Kiran Kumar are on leave today.", time: "2 hrs ago", unread: true },
  { id: 4, tone: "amber", icon: Wrench, kind: "Reminder", to: "Admin", title: "Fitness certificate due", text: "TS 08 UB 4521 fitness expires in 4 days.", time: "3 hrs ago", unread: false },
  { id: 5, tone: "emerald", icon: Wallet, kind: "Reminder", to: "Admin", title: "Payment pending", text: "BK-1023 – TechNova Pvt Ltd ₹4,200 is pending.", time: "Yesterday", unread: false },
]);
export const markRead = (id) => notifStore.set((l) => l.map((n) => (n.id === id ? { ...n, unread: false } : n)));
export const markAllRead = () => notifStore.set((l) => l.map((n) => ({ ...n, unread: false })));
export const removeNotif = (id) => notifStore.set((l) => l.filter((n) => n.id !== id));
export const clearNotifs = () => notifStore.set([]);

/* Notification types that can be sent from the Notifications page */
export const NOTIF_TYPES = {
  Wishes: { tone: "pink", icon: Gift },
  Announcement: { tone: "amber", icon: Megaphone },
  Reminder: { tone: "emerald", icon: Bell },
  Alert: { tone: "red", icon: TriangleAlert },
};
export const NOTIF_AUDIENCE = ["Everyone", "Drivers", "Staff", "Companies"];
export const WISH_TEMPLATES = [
  { label: "Birthday", title: "Happy Birthday! 🎂", text: "Wishing you a very happy birthday and a wonderful year ahead." },
  { label: "Diwali", title: "Happy Diwali! 🪔", text: "Wishing you and your family a bright and prosperous Diwali." },
  { label: "New Year", title: "Happy New Year! 🎉", text: "Wishing you health, happiness and success in the new year." },
  { label: "Good Luck", title: "Best Wishes! 🍀", text: "Wishing you all the best for your upcoming trip. Drive safe!" },
];
/* Sidebar → Notifications: notifications SENT by the admin (separate from the top-bar inbox above) */
export const sentStore = createStore([
  { id: 2, kind: "Announcement", to: "Drivers", tone: "amber", icon: Megaphone, title: "Duty roster updated", text: "Next week's duty roster is now available. Please check your trips.", time: "Yesterday" },
  { id: 1, kind: "Wishes", to: "Everyone", tone: "pink", icon: Gift, title: "Happy Diwali! 🪔", text: "Wishing you and your family a bright and prosperous Diwali.", time: "3 days ago" },
]);
export const sendNotif = ({ type, to, title, text }) => {
  const t = NOTIF_TYPES[type] || NOTIF_TYPES.Announcement;
  sentStore.set((l) => [{ id: Math.max(0, ...l.map((n) => n.id)) + 1, kind: type, to, tone: t.tone, icon: t.icon, title, text, time: "Just now" }, ...l]);
};
export const removeSent = (id) => sentStore.set((l) => l.filter((n) => n.id !== id));
export const clearSent = () => sentStore.set([]);
