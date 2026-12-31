import { createCrudSlice } from "../createCrudSlice";
import { bookingStatusApi } from "../../api/masterApi";

/* Booking status slice (state.bookingStatus) - list only */
const bookingStatus = createCrudSlice("bookingStatus", bookingStatusApi, "booking statuses");
export const { fetchAll: getAllBookingStatuses } = bookingStatus.actions;
export default bookingStatus.reducer;
