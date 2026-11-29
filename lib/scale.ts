/** Colors sampled from the Roads Kill phone reference (olive, not gold). */
export const OCEAN = "#FDCC04";
export const NO_DATA_COLOR = "#D4D4D4";
export const PANEL = "#111111";
export const FOOTER = "#111111";
export const MARKER = "#2F80ED";
export const HIGHLIGHT = "#F94CCF";

/** Discrete bins: >0, >10, >20, >30, >40. */
export const RATE_STEPS: { min: number; color: string; label: string }[] = [
  { min: 0, color: "#D2CFA0", label: ">0" },
  { min: 10, color: "#C4B56A", label: ">10" },
  { min: 20, color: "#A08828", label: ">20" },
  { min: 30, color: "#6E5C1C", label: ">30" },
  { min: 40, color: "#2A2610", label: ">40" },
];

export const WORLD_BOUNDS: [[number, number], [number, number]] = [
  [-132, -52],
  [155, 74],
];

export function legendGradient(): string {
  const n = RATE_STEPS.length;
  const parts = RATE_STEPS.flatMap((step, index) => {
    const start = (index / n) * 100;
    const end = ((index + 1) / n) * 100;
    return [`${step.color} ${start}%`, `${step.color} ${end}%`];
  });
  return `linear-gradient(90deg, ${parts.join(", ")})`;
}

export function fillColorExpression(): unknown[] {
  const step: unknown[] = ["step", ["get", "rate"], RATE_STEPS[0].color];
  for (const item of RATE_STEPS.slice(1)) {
    step.push(item.min, item.color);
  }
  return ["case", ["<", ["get", "rate"], 0], NO_DATA_COLOR, step];
}
