import { createCrudSlice } from "./createCrudSlice";
import { bookingApi } from "../api/bookingApi";

/* Bookings slice (state.bookings). API: redux/api/bookingApi.ts */
const booking = createCrudSlice("bookings", bookingApi, "bookings");
export const { fetchAll: getAllBookings, create: createBooking, update: updateBooking, remove: deleteBooking } = booking.actions;
export default booking.reducer;
