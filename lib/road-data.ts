import raw from "@/data/road-deaths.json";

export type CountrySeries = {
  rate: (number | null)[];
  male: (number | null)[];
  female: (number | null)[];
  deaths: number | null;
  users: (number | null)[] | null;
  userYear: number | null;
};

export type RoadData = {
  source: string;
  indicators: { rate: string; deaths: string; users: string };
  years: number[];
  deathYear: number;
  userYear: number;
  deathsTotal: number;
  countries: Record<string, CountrySeries>;
};

export const roadData = raw as RoadData;

export function rateIn(iso: string, year: number): number | null {
  const index = roadData.years.indexOf(year);
  const series = roadData.countries[iso];
  if (index < 0 || !series) return null;
  return series.rate[index] ?? null;
}

export function sexIn(
  iso: string,
  year: number,
  sex: "male" | "female",
): number | null {
  const index = roadData.years.indexOf(year);
  const series = roadData.countries[iso];
  if (index < 0 || !series) return null;
  return series[sex][index] ?? null;
}

export function formatCount(value: number | null): string {
  if (value == null) return "—";
  return value.toLocaleString("en-US");
}

export function formatRate(value: number | null): string {
  if (value == null) return "—";
  return value.toLocaleString("en-US", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

export function formatShare(value: number | null): string {
  if (value == null) return "—";
  return `${Math.round(value)}%`;
}
