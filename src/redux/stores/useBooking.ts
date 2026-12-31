import { useEffect, useState } from "react";
import { bookingApi } from "../api/bookingApi";
import { apiError } from "../api/masterApi";

/* one booking by id (getById). No id = nothing to load */
export function useBooking(id?: string) {
  const [state, setState] = useState<any>({ id: undefined, booking: null, error: "" });
  useEffect(() => {
    if (!id) return;
    let live = true;
    bookingApi.getById(id)
      .then((booking) => live && setState({ id, booking, error: "" }))
      .catch((e) => live && setState({ id, booking: null, error: apiError(e, "Could not load booking") }));
    return () => { live = false; };
  }, [id]);
  const ready = state.id === id;
  return { booking: ready ? state.booking : null, error: ready ? state.error : "", loading: !!id && !ready };
}
