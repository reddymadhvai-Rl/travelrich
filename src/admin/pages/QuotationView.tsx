import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, Printer } from "lucide-react";
import { useQuotation } from "./QuotationForm";
import QuotationSheet, { QUOTATION_CSS } from "../../components/QuotationSheet";
import PageLoader from "../../components/Loader";

/* /quotations/:id – preview and PDF of the quotation letterhead */
export default function QuotationView() {
  const { id } = useParams();
  const nav = useNavigate();
  const { data: q, error } = useQuotation(id);

  /* the browser suggests the page title as the PDF file name */
  useEffect(() => {
    if (!q?.quoteNo) return;
    const old = document.title;
    document.title = `Quotation-${q.quoteNo}`;
    return () => { document.title = old; };
  }, [q?.quoteNo]);

  if (!q) return error ? <div className="zpage"><div className="zloader" role="alert"><span>{error}</span><button type="button" className="zbtn" onClick={() => nav("/quotations")}>Back</button></div></div> : <PageLoader label="Loading quotation…" />;

  return (
    <div className="zpage">
      <style>{QUOTATION_CSS}</style>
      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <button type="button" className="zbtn ghost" onClick={() => nav("/quotations")}><ArrowLeft size={15} /> Back</button>
        <button type="button" className="zbtn ghost" onClick={() => nav(`/quotations/${id}/edit`)}><Pencil size={15} /> Edit</button>
        <button type="button" className="zbtn" onClick={() => window.print()}><Printer size={15} /> Generate PDF</button>
      </div>
      <div className="qv-preview"><QuotationSheet q={q} /></div>
      {/* copy outside the app layout – the only thing that is printed */}
      {createPortal(<div className="qv-print"><QuotationSheet q={q} /></div>, document.body)}
    </div>
  );
}
