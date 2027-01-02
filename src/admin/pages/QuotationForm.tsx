import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import QuotationLetter from "../../components/QuotationLetter";
import { toast } from "../../components/Toast";
import { quotationApi } from "../../redux/api/quotationApi";
import { apiError } from "../../redux/api/masterApi";
import { createQuotation, updateQuotation } from "../../redux/slices/quotationSlice";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { isoDay } from "../../redux/stores/fleetStore";
import PageLoader from "../../components/Loader";

/* loads one quotation by id (getById) */
export function useQuotation(id?: string) {
  const [state, setState] = useState<any>({ id: undefined, data: null, error: "" });
  useEffect(() => {
    if (!id) return;
    let live = true;
    quotationApi.getById(id)
      .then((data) => live && setState({ id, data, error: "" }))
      .catch((e) => live && setState({ id, data: null, error: apiError(e, "Could not load quotation") }));
    return () => { live = false; };
  }, [id]);
  const ready = state.id === id;
  return { data: ready ? state.data : null, error: ready ? state.error : "" };
}

/* /quotations/add and /quotations/:id/edit */
export default function QuotationForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const dispatch = useAppDispatch();
  const saving = useAppSelector((s) => s.quotations.saving);
  const { data, error } = useQuotation(id);

  if (id && !data) return error ? <div className="zpage"><div className="zloader" role="alert"><span>{error}</span><button type="button" className="zbtn" onClick={() => nav("/quotations")}>Back</button></div></div> : <PageLoader label="Loading quotation…" />;

  const onSave = async (f) => {
    try {
      const res: any = await dispatch(id ? updateQuotation({ id, form: f }) : createQuotation(f)).unwrap();
      const savedId = id || res?.id;
      /* a new quotation goes back to Manage Quotations; an edited one opens its view */
      nav(id && savedId ? `/quotations/${savedId}` : "/quotations", { state: { toast: res?.message || (id ? "Quotation updated successfully" : "Quotation created successfully") } });
    } catch (e: any) {
      toast.error(typeof e === "string" ? e : "Could not save quotation");
    }
  };
  return <QuotationLetter key={id || "add"} listPath="/quotations" saving={saving} onSave={onSave} initial={id ? data : { date: isoDay(0) }} />;
}
