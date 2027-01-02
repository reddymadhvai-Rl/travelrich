import { createCrudSlice } from "./createCrudSlice";
import { quotationApi } from "../api/quotationApi";

/* Quotations slice (state.quotations). API: redux/api/quotationApi.ts */
const quotation = createCrudSlice("quotations", quotationApi, "quotations");
export const { fetchAll: getAllQuotations, create: createQuotation, update: updateQuotation, remove: deleteQuotation } = quotation.actions;
export default quotation.reducer;
