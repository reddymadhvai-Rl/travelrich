import { createCrudSlice } from "../createCrudSlice";
import { seatingCapacityApi } from "../../api/masterApi";

/* seating capacities slice (state.seatingCapacity). API: redux/api/masterApi.ts */
const slice = createCrudSlice("seatingCapacity", seatingCapacityApi, "seating capacities");

export const { fetchAll: getAllSeatingCapacities, create: createSeatingCapacity, update: updateSeatingCapacity, remove: deleteSeatingCapacity } = slice.actions;
export default slice.reducer;
