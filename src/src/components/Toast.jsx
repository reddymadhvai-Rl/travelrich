import { useEffect, useRef, useState } from "react";
import { CircleCheck, CircleAlert, Info, X } from "lucide-react";

/* ONE toast for the whole app.
   1) <Toaster /> is rendered once in main.jsx.
   2) Anywhere else:  import { toast } from "../components/Toast.jsx";
        toast.success("Saved");   toast.error("Something went wrong");   toast.info("FYI");  */
const subs = new Set();
let uid = 0;
const push = (type, message) => {
  if (!message) return;
  const t = { id: ++uid, type, message: String(message) };
  subs.forEach((f) => f(t));
};

export const toast = {
  success: (m) => push("success", m),
  error: (m) => push("error", m),
  info: (m) => push("info", m),
};

const ICON = { success: CircleCheck, error: CircleAlert, info: Info };

export function Toaster() {
  const [items, setItems] = useState([]);
  const timers = useRef({}); // one timer per visible message

  useEffect(() => {
    const add = (t) => {
      const key = `${t.type}|${t.message}`;
      /* same message already on screen -> show it only once (just restart its timer) */
      clearTimeout(timers.current[key]);
      timers.current[key] = setTimeout(() => {
        delete timers.current[key];
        setItems((a) => a.filter((x) => `${x.type}|${x.message}` !== key));
      }, t.type === "error" ? 4500 : 3000);
      setItems((a) => (a.some((x) => `${x.type}|${x.message}` === key) ? a : [...a.slice(-2), t]));
    };
    subs.add(add);
    return () => { subs.delete(add); Object.values(timers.current).forEach(clearTimeout); };
  }, []);

  return (
    <div className="ztoasts" aria-live="polite">
      {items.map((t) => {
        const Icon = ICON[t.type];
        return (
          <div key={t.id} className={`ztoast ${t.type}`} role={t.type === "error" ? "alert" : "status"}>
            <Icon size={18} />
            <span>{t.message}</span>
            <button type="button" aria-label="Close" onClick={() => setItems((a) => a.filter((x) => x.id !== t.id))}><X size={15} /></button>
          </div>
        );
      })}
    </div>
  );
}
