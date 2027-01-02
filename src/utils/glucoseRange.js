// [RANGE] One shared place for the glucose categories used by the Readings and Reports pages.
// The thresholds follow common ADA guidance: hypoglycaemia is under 70 mg/dL, and the
// post-meal target is under 180 mg/dL. This is a tracking aid, not medical advice.
export const LOW_LIMIT = 70;
export const HIGH_LIMIT = 180;

export const GLUCOSE_RANGES = [
  { key: "low", label: "Low", description: "Low <70", className: "range-low" },
  { key: "medium", label: "Medium", description: "Medium 70–180", className: "range-medium" },
  { key: "high", label: "High", description: "High >180", className: "range-high" },
];

// [RANGE] Returns the category for a reading in mg/dL. Example: 65 = Low, 70 and 180 = Medium, 181 = High.
// Empty or missing values (such as the "–" shown when there are no readings) have no category.
export function getRange(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  if (number < LOW_LIMIT) return GLUCOSE_RANGES[0];
  if (number <= HIGH_LIMIT) return GLUCOSE_RANGES[1];
  return GLUCOSE_RANGES[2];
}

// [RANGE] Gives an element its colour class, or no extra class when there is no value.
export function rangeClass(value) {
  const range = getRange(value);
  return range ? "range-coloured " + range.className : "";
}
