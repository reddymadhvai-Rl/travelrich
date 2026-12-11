import { createStore } from "./masterStore.js";

/* Vehicle Checklist items + Response Types (Master Data).
 * Both lists live in a small localStorage-backed store – swap for API calls later. */

const persisted = (key, seed) => {
  let initial = seed;
  try { const s = JSON.parse(localStorage.getItem(key)); if (Array.isArray(s)) initial = s; } catch { /* ignore */ }
  const st = createStore(initial);
  st.subscribe(() => { try { localStorage.setItem(key, JSON.stringify(st.get())); } catch { /* storage unavailable */ } });
  return st;
};

/* ---- Response Types (Master Data) ---- */
const rt = (n, name) => ({ id: `RT-${n}`, name, status: "Active" });
export const responseTypeStore = persisted("vc_response_types_v3", [
  rt(1, "Good / Suspect / Bad"),
  rt(2, "Yes / No"),
  rt(3, "Full / Medium / End"),
  rt(4, "Points (1-10)"),
  rt(5, "While Driving"),
  rt(6, "Text"),
]);

/* ---- Vehicle Checklist items (from the Vehicle Checklist sheet; rear side has 4 tyres) ---- */
const GSB = "Good / Suspect / Bad", YN = "Yes / No", FME = "Full / Medium / End", DRV = "While Driving", AFTER = "After trip completion he will add";
const seed = [
  ["Tyres Condition", "Front Left Tyre", GSB], ["Tyres Condition", "Front Right Tyre", GSB],
  ["Tyres Condition", "Rear Left Tyre (1)", GSB], ["Tyres Condition", "Rear Left Tyre (2)", GSB],
  ["Tyres Condition", "Rear Right Tyre (1)", GSB], ["Tyres Condition", "Rear Right Tyre (2)", GSB],
  ["Brake Condition", "Brake Check", DRV, AFTER], ["Steering Condition", "Steering Check", DRV, AFTER],
  ["Lights", "Headlights", GSB], ["Lights", "Tail Lights", GSB], ["Lights", "Brake Lights", GSB], ["Lights", "Indicators", GSB],
  ["Horn", "Horn Check", GSB], ["Reverse Alarm", "Reverse Alarm Check", GSB], ["Windshield / Front Glass", "Front Glass Check", GSB],
  ["Wipers", "Wiper Check", GSB], ["Side Mirrors", "Mirror Check", GSB],
  ...["Stepney", "Stepney Rod", "Jack", "Jack Rod", "Wheel Spanner", "Tow Rod", "Tool Kit", "Reflective Warning Triangle", "Fire Extinguisher", "Safety Hammer", "Medical Kit"].map((d) => ["Tools", d, YN]),
  ["Cleaning", "Interior", YN], ["Cleaning", "Front Glass and Side Mirrors", YN], ["Cleaning", "Full Exterior Washing", YN],
  ["Front Glass and Side Mirrors Cleaning", "Cleaning Check", YN], ["Vehicle Documentation File", "Document Check", YN], ["Dashboard Warnings", "Warning Check", YN],
  ["Engine Oil Level", "Engine Oil", FME], ["Coolant Level", "Coolant", FME], ["Diesel Level", "Diesel", FME],
  ["AdBlue Level", "AdBlue", "Points (1-10)", "Based on vehicle make, the pointers differ"], ["Raksha (Lemon & Mirchi)", "Raksha Check", YN, "Every Friday"],
];
export const checklistItemStore = persisted("vc_checklist_items_v2", seed.map(([particulars, details, responseType, remarks = ""], i) => ({
  id: `VC-${i + 1}`, particulars, details, responseType, remarks, displayOrder: i + 1, status: "Active",
})));
