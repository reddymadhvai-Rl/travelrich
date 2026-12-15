import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "../assets/styles/controls.css";

const pad = (n) => String(n).padStart(2, "0");
const timeToDate = (t) => {
  if (!/^\d{1,2}:\d{2}$/.test(t || "")) return null;
  const [h, m] = t.split(":").map(Number);
  const d = new Date(); d.setHours(h, m, 0, 0);
  return d;
};
const dateToTime = (d) => (d ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : "");

/** react-datepicker time picker (same look as DateField). value / onChange use 24h "HH:mm" strings; shown as 09:30 AM. */
export default function TimeField({ id, value, onChange, placeholder = "hh:mm AM/PM", disabled, clearable = true, step = 15 }: any) {
  return (
    <div className="df-wrap">
      <DatePicker
        id={id} selected={timeToDate(value)} onChange={(d: any) => onChange(dateToTime(d))}
        showTimeSelect showTimeSelectOnly timeIntervals={step} timeCaption="Time"
        dateFormat="hh:mm aa" timeFormat="hh:mm aa" placeholderText={placeholder}
        isClearable={clearable && !disabled} disabled={disabled} autoComplete="off" wrapperClassName="vf-dp"
      />
    </div>
  );
}
