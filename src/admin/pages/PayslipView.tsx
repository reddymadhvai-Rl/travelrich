import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, FileDown, Pencil } from "lucide-react";
import { useStore } from "../../redux/stores/masterStore";
import { payslipStore } from "../../redux/stores/teamStore";
import { PayslipSheet, typeLabel } from "../../utils/payslipShared";
import "../../assets/styles/payslip-form.css";

/* Payslips → View one saved payslip */
export default function PayslipView() {
  const { id } = useParams();
  const nav = useNavigate();
  const p = useStore(payslipStore).find((x) => x.id === id);
  if (!p) return <div className="zpage"><div className="zcard ps-empty">Payslip not found. <button className="zbtn" onClick={() => nav("/payslips")}>Back to Payslips</button></div></div>;
  return (
    <div className="zpage ps">
      <div className="zhead no-print">
        <button className="zbtn ghost" onClick={() => nav("/payslips")}><ArrowLeft size={15} /> Back to Payslips</button>
        <span style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <small>{p.id} · {typeLabel(p.type)}</small>
          <button className="zbtn ghost" onClick={() => nav(`/payslips/${p.id}/edit`)}><Pencil size={14} /> Edit</button>
          <button className="zbtn" onClick={() => window.print()}><FileDown size={14} /> Generate PDF</button>
        </span>
      </div>
      <div className="ps-sheet-wrap"><PayslipSheet form={p.form} type={p.type} /></div>
    </div>
  );
}
