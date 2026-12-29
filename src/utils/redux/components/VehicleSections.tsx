import { useEffect, useState } from "react";
import { UserRound, Landmark, FileCheck2, Camera, ClipboardList, Wrench, HeartPulse, Sparkles, Fuel } from "lucide-react";
import { vehicleSectionApi, SECTION_DEFS, TOOL_KEYS, AID_KEYS } from "../redux/api/vehicleSectionApi";
import { showDate } from "../redux/stores/vehicleStore";
import FilePreview from "./FilePreview";
import FuelLogs from "./FuelLogs";

/* Read-only view of the saved sections, shown under Basic Vehicle Information on the vehicle details page. */
const TITLES: Record<string, [string, any]> = {
  ownership: ["Ownership Details", UserRound],
  finance: ["Finance & Hypothecation Details", Landmark],
  docs: ["Vehicle Documents & Validity", FileCheck2],
  maint: ["Maintenance Checklist", Sparkles],
  photos: ["Vehicle Photographs", Camera],
  office: ["Internal Office Use", ClipboardList],
  tools: ["Tools & Equipment", Wrench],
  aid: ["First Aid Kit", HeartPulse],
};

/* "tool_jackRod" -> "Jack Rod" */
const labelOf = (name: string) => name.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase());

/* section id -> { values } | { error } ; missing = still loading */
export function useVehicleSections(id?: string) {
  const [data, setData] = useState<Record<string, any>>({});
  useEffect(() => {
    if (!id) return;
    let live = true;
    setData({});
    Object.keys(SECTION_DEFS).forEach(async (s) => {
      let result: any;
      try { result = { values: await vehicleSectionApi.get(id, s) }; }
      catch { result = { error: true }; }
      if (live) setData((p) => ({ ...p, [s]: result }));
    });
    return () => { live = false; };
  }, [id]);
  return data;
}

export default function VehicleSections({ vehicleId, sections }: { vehicleId: string; sections: Record<string, any> }) {
  return (
    <>
      {Object.entries(TITLES).map(([sid, [title, Icon]]) => {
        const state = sections[sid];
        return (
          <section className="vf-sec" key={sid}>
            <h3><Icon size={17} /> {title}</h3>
            {!state ? <p className="zmuted">Loading…</p> : state.error ? <p className="zmuted">Could not load these details.</p> : (
              <div className="vf-grid">
                {SECTION_DEFS[sid].fields.map(([key, name, kind]) => {
                  const v = state.values[key];
                  const empty = v === undefined || v === "";
                  return (
                    <div className="vd-item" key={key}>
                      <span className="vd-label">{labelOf(name)}</span>
                      <span className={`vd-value ${empty ? "vd-empty" : ""}`}>
                        {empty ? "—"
                          : kind === "date" ? showDate(v)
                          : kind === "file" ? (
                            <a href={v} target="_blank" rel="noreferrer">{sid === "photos" ? <FilePreview file={v} alt={labelOf(name)} /> : "View file"}</a>
                          ) : v}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
      <section className="vf-sec">
        <h3><Fuel size={17} /> Fuel Entries</h3>
        <FuelLogs vehicleId={vehicleId} readOnly />
      </section>
    </>
  );
}
