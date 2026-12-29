import { Briefcase } from "lucide-react";
import TypeMaster from "../../components/TypeMaster";

/* Company Types – Master Data (API: /admin/companyTypes), used in the Company form */
export default function CompanyTypesPage() {
  return (
    <TypeMaster title="Company Types" singular="Company Type" idPrefix="CT" master="companyTypes" icon={Briefcase}
      subtitle="Company types available when adding a company" />
  );
}
