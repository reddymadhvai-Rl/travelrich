import { useState } from "react";
import { toast } from "../../components/Toast";
import { useAppDispatch } from "../../redux/hooks";
import { updateBooking } from "../../redux/slices/bookingSlice";
import { bookingApi } from "../../redux/api/bookingApi";
import { apiError } from "../../redux/api/masterApi";

/* Active / In-active (API status: true / false). There is no status-only API, so the full booking is read and saved back. */
export default function BookingActiveToggle({ row }: any) {
  const dispatch = useAppDispatch();
  const [saving, setSaving] = useState(false);
  const isActive = row.status !== "Inactive";

  const toggle = async () => {
    setSaving(true);
    try {
      const booking = await bookingApi.getById(row.id);
      const res: any = await dispatch(updateBooking({ id: row.id, form: { ...booking, status: isActive ? "Inactive" : "Active" } })).unwrap();
      toast.success(res?.message || "Booking updated successfully");
    } catch (e: any) {
      toast.error(typeof e === "string" ? e : apiError(e, "Could not update status"));
    }
    setSaving(false);
  };

  return (
    <button type="button" className={`zpill ${isActive ? "st-teal" : "st-gray"}`} style={{ border: 0, cursor: "pointer" }}
      disabled={saving} aria-pressed={isActive} title="Click to change" onClick={toggle}>
      {isActive ? "Active" : "In-active"}
    </button>
  );
}
