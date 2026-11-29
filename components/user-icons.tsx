// Outline icons from Tabler Icons (https://github.com/tabler/tabler-icons), MIT.

const common = {
  viewBox: "0 0 24 24",
  width: 24,
  height: 24,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const PATHS: Record<string, string[]> = {
  Car: [
    "M5 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
    "M15 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
    "M5 17h-2v-6l2 -5h9l4 5h1a2 2 0 0 1 2 2v4h-2m-4 0h-6m-6 -6h15m-6 0v-5",
  ],
  Motorcycle: [
    "M2 16a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
    "M16 16a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
    "M7.5 14h5l4 -4h-10.5m1.5 4l4 -4",
    "M13 6h2l1.5 3l2 4",
  ],
  Bicycle: [
    "M2 18a3 3 0 1 0 6 0a3 3 0 0 0 -6 0",
    "M16 18a3 3 0 1 0 6 0a3 3 0 0 0 -6 0",
    "M12 19v-4l-3 -3l5 -4l2 3h3",
    "M13.007 5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
  ],
  "On foot": [
    "M10 16v5",
    "M14 16v5",
    "M9 9h6l-1 7h-4l-1 -7",
    "M5 11c1.333 -1.333 2.667 -2 4 -2",
    "M19 11c-1.333 -1.333 -2.667 -2 -4 -2",
    "M10 4a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
  ],
  Other: ["M8 8a3.5 3 0 0 1 3.5 -3h1a3.5 3 0 0 1 3.5 3a3 3 0 0 1 -2 3a3 4 0 0 0 -2 4", "M12 19l0 .01"],
};

export function UserIcon({ name }: { name: string }) {
  const paths = PATHS[name] ?? PATHS.Other;
  return (
    <svg {...common}>
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
