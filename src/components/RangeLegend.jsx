import { GLUCOSE_RANGES, getRange } from "../utils/glucoseRange";

// [RANGE] Shared colour index, so every page explains the same three categories.
export function RangeLegend() {
  return (
    <div className="range-legend" role="list" aria-label="Glucose colour index in mg/dL">
      {GLUCOSE_RANGES.map((range) => (
        <span key={range.key} role="listitem" className={"range-coloured " + range.className}>
          <i className="range-swatch" aria-hidden="true" />
          {range.description}
        </span>
      ))}
      <small className="range-unit">mg/dL</small>
    </div>
  );
}

// [RANGE] Text label means the category is clear even without relying on colour.
export function RangeBadge({ value }) {
  const range = getRange(value);
  if (!range) return null;
  return (
    <span className={"range-badge range-coloured " + range.className}>
      <i className="range-swatch" aria-hidden="true" />
      {range.label}
    </span>
  );
}
