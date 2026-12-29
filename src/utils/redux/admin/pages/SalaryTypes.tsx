import { Wallet } from "lucide-react";
import TypeMaster from "../../components/TypeMaster";

/* Salary Types – Master Data (API: /admin/salaryTypes) */
export default function SalaryTypesPage() {
  return (
    <TypeMaster title="Salary Types" singular="Salary Type" idPrefix="SY" master="salaryTypes" icon={Wallet}
      subtitle="How salaries are paid" />
  );
}
