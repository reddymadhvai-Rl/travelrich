/* Shared by VehicleForm (edit) and VehicleDetails (tabs). */
export const IS_TOP_MANAGEMENT = true;

/* Tools & equipment (Yes/No + date of handover) */
export const TOOLS = [
  ["stepney", "Stepney / Spare Tyre"], ["stepneyRod", "Stepney Rod"], ["jack", "Jack"],
  ["jackRod", "Jack Rod"], ["spanner", "Wheel Spanner"], ["towRod", "Tow Rod"],
  ["toolKit", "Tool Kit"], ["torch", "Torch"], ["triangle", "Reflective Warning Triangle"],
  ["extinguisher", "Fire Extinguisher"], ["hammer", "Safety Hammer"], ["umbrella", "Umbrella"],
];

/* Tool keys that are NOT mandatory */
export const OPTIONAL_TOOLS = ["umbrella"];

/* First aid kit items (Yes/No + validity) */
export const FIRST_AID = [
  ["bandages", "Adhesive Bandages (Band-Aids)"], ["gauze", "Sterile Gauze Pads"], ["cotton", "Cotton Roll"],
  ["roller", "Roller Bandage"], ["crepe", "Crepe Bandage"], ["antisepticSol", "Antiseptic Solution"],
  ["tape", "Medical Adhesive Tape"], ["scissors", "Scissors"], ["burn", "Burn Dressing / Burn Gel"],
  ["antisepticCream", "Antiseptic Cream"],
];

/* Maintenance items – date of provision */
export const MAINT_PROVIDED = [
  ["docsFile", "Vehicle Documents File"], ["cloths", "Cleaning Cloths"], ["mop", "Mop"],
  ["bucket", "Bucket"], ["brush", "Cleaning Brush"],
];
/* Maintenance items that are mandatory (the rest are optional) */
export const MAINT_REQUIRED = ["docsFile"];

/* Maintenance items – last washed date */
export const MAINT_WASH = [
  ["seatWash", "Seat Washing", "Quarterly"],
  ["seatCoverWash", "Seat Cover Washing", "Monthly"],
  ["curtainWash", "Curtains Washing", "Once every 2 months"],
];

