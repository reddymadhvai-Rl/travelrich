/* SearchSelect works with text: show names, keep ids. Repeated names get "(id)" so each stays selectable. */
export function toOptions(rows: any[], getId: (r: any) => any, getName: (r: any) => string) {
  const seen: Record<string, number> = {};
  rows.forEach((r) => { seen[getName(r)] = (seen[getName(r)] || 0) + 1; });
  const list = rows.map((r) => ({ id: getId(r), label: seen[getName(r)] > 1 ? `${getName(r)} (${getId(r)})` : getName(r) }));
  return {
    labels: list.map((o) => o.label),
    idOf: (label: string) => list.find((o) => o.label === label)?.id ?? "",
    /* saved: name returned by the API, used when the record is inactive or still loading */
    labelOf: (id: any, saved = "") => (id === "" || id === undefined || id === null ? "" : list.find((o) => String(o.id) === String(id))?.label ?? saved),
  };
}
