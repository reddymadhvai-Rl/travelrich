import { IdCard } from "lucide-react";
import TypeMaster from "../../components/TypeMaster";

/* License Types – Master Data (API: /admin/licenseTypes), used as Driving Licence Type */
export default function LicenseTypesPage() {
  return (
    <TypeMaster title="License Types" singular="License Type" idPrefix="LT" master="licenseTypes" icon={IdCard}
      subtitle="Driving licence types used in driver and employee profiles" />
  );
}
