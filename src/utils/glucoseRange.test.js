import { getRange } from "./glucoseRange";

// [RANGE] Check the boundary values and values when no readings exist.
test.each([
  [40, "Low"],
  [69, "Low"],
  [70, "Medium"],
  [120, "Medium"],
  ["180", "Medium"],
  [181, "High"],
  [600, "High"],
])("%s mg/dL is %s", (value, label) => {
  expect(getRange(value).label).toBe(label);
});

test("does not categorise missing values", () => {
  expect(getRange("–")).toBeNull();
  expect(getRange("")).toBeNull();
  expect(getRange(null)).toBeNull();
});
