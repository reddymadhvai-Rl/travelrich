import SearchSelect from "./Select";
import { useMasterRows } from "../redux/stores/masterHooks";

/* Seating Capacity dropdown from Master Data: shows the names, gives back the id */
export default function SeatingSelect({ id, value, savedName, onChange }: any) {
  const rows = useMasterRows("seatingCapacity");
  /* a saved record that is no longer active still shows its name */
  const label = rows.find((r) => String(r.id) === String(value))?.name ?? (value ? savedName : "");
  return (
    <SearchSelect id={id} value={label} options={rows.map((r) => r.name)} placeholder="Select seating capacity"
      onChange={(name) => onChange(rows.find((r) => r.name === name)?.id ?? "")} />
  );
}
