import { createCrudSlice } from "../createCrudSlice";
import { taxApi } from "../../api/masterApi";

/* tax statements slice (state.taxStatements). API: redux/api/masterApi.ts */
const slice = createCrudSlice("taxStatements", taxApi, "tax statements");

export const { fetchAll: getAllTaxStatements, create: createTaxStatement, update: updateTaxStatement, remove: deleteTaxStatement } = slice.actions;
export default slice.reducer;
