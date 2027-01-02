import PlaceSearch from "./PlaceSearch";

export const locationText = (v: any) => v?.site || "N/A";

/* Company location site: Google place search (uses GOOGLE_MAPS_API_KEY from config) + map preview */
export default function LocationPicker({ value, onChange, bias, invalid }: any) {
    const v = value?.site !== undefined ? value : { site: "", lat: "", lon: "" };
    return (
        <div>
            <PlaceSearch id="ef_location" value={v.site} bias={bias} maxLength={100} invalid={invalid && !v.lat} placeholder="Search company location"
                onChange={(site: string) => onChange({ site, lat: "", lon: "" })}
                onPick={(p: any) => onChange({ site: p.name, lat: p.lat, lon: p.lon })} />
            {v.lat && (
                <>
                    <iframe title="Company location map" src={`https://maps.google.com/maps?q=${v.lat},${v.lon}&z=15&output=embed`} loading="lazy"
                        style={{ width: "100%", height: 220, border: 0, borderRadius: 10, marginTop: 8 }} />
                    <small>Latitude {v.lat}, Longitude {v.lon}</small>
                </>
            )}
        </div>
    );
}