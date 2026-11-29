import {
  formatCount,
  formatRate,
  formatShare,
  rateIn,
  roadData,
  sexIn,
} from "@/lib/road-data";

export type Story = {
  id: string;
  title: string;
  body: string;
  more: string;
  iso3: string | null;
  year: number | null;
  center: [number, number] | null;
  zoom: number | null;
};

const deathsTotal = `${(roadData.deathsTotal / 1_000_000).toFixed(2)} million`;
const seconds = Math.round((365.25 * 24 * 3600) / roadData.deathsTotal);

function deaths(iso: string): string {
  return formatCount(roadData.countries[iso]?.deaths ?? null);
}

function share(iso: string, index: number): string {
  return formatShare(roadData.countries[iso]?.users?.[index] ?? null);
}

export const stories: Story[] = [
  {
    id: "intro",
    title: "Introduction",
    iso3: null,
    year: null,
    center: null,
    zoom: null,
    body: `Road crashes killed an estimated ${deathsTotal} people in 2021 in the countries WHO publishes here — about one death every ${seconds} seconds. Darker land means a higher estimated death rate per 100,000 people.`,
    more: "WHO often quotes a global total of 1.19 million deaths. This map uses the country estimates behind that figure. Nine in ten deaths are in low- and middle-income countries, and crashes are a leading cause of death for people aged 5 to 29. The rates are modelled, so they can differ from a national police count. Move the year slider, or step through this tour.",
  },
  {
    id: "ghana",
    title: "Ghana",
    iso3: "GHA",
    year: 2021,
    center: [-1.2, 7.9],
    zoom: 5.2,
    body: `Ghana's estimated rate rose from ${formatRate(rateIn("GHA", 2010))} deaths per 100,000 people in 2010 to ${formatRate(rateIn("GHA", 2021))} in 2021. Pedestrians were ${share("GHA", 3)} of the deaths the country classified in 2016.`,
    more: `WHO estimates ${deaths("GHA")} deaths in 2021. The same series lists ${formatRate(rateIn("GHA", 2023))} per 100,000 in 2023. In 2021 the rate for men was ${formatRate(sexIn("GHA", 2021, "male"))}, against ${formatRate(sexIn("GHA", 2021, "female"))} for women.`,
  },
  {
    id: "kenya",
    title: "Kenya",
    iso3: "KEN",
    year: 2021,
    center: [37.9, 0.5],
    zoom: 5,
    body: `Kenya's estimated rate climbed from ${formatRate(rateIn("KEN", 2010))} in 2010 to ${formatRate(rateIn("KEN", 2021))} in 2021. WHO counts ${deaths("KEN")} deaths that year. Pedestrians were ${share("KEN", 3)} of the deaths classified in 2016.`,
    more: `Riders of motorized two- and three-wheelers were another ${share("KEN", 1)}. The 2023 rate in this series is ${formatRate(rateIn("KEN", 2023))}. The country report leaves some deaths unclassified, so the shares do not cover everyone.`,
  },
  {
    id: "india",
    title: "India",
    iso3: "IND",
    year: 2021,
    center: [79.5, 22.5],
    zoom: 3.8,
    body: `India's rate, ${formatRate(rateIn("IND", 2021))} per 100,000 in 2021, sits near the middle of the map. The count does not: an estimated ${deaths("IND")} deaths, more than any other country.`,
    more: `About ${share("IND", 1)} of reported deaths were people on motorized two- or three-wheelers, and ${share("IND", 4)} fell in the other or unspecified group. The rate was ${formatRate(rateIn("IND", 2010))} in 2010 and ${formatRate(rateIn("IND", 2023))} in 2023.`,
  },
  {
    id: "thailand",
    title: "Thailand",
    iso3: "THA",
    year: 2010,
    center: [101, 13.4],
    zoom: 4.6,
    body: `In 2010 Thailand's estimated rate was ${formatRate(rateIn("THA", 2010))} per 100,000 people, among the highest WHO published that year. Riders of motorized two- and three-wheelers are the largest group in the 2016 report, at ${share("THA", 1)}.`,
    more: `By 2021 the rate had fallen to ${formatRate(rateIn("THA", 2021))}, with ${deaths("THA")} estimated deaths. That 2016 share table sums well above 100, so the percentages are not a clean partition. The 2023 rate in this series is ${formatRate(rateIn("THA", 2023))}.`,
  },
  {
    id: "indonesia",
    title: "Indonesia",
    iso3: "IDN",
    year: 2021,
    center: [118, -2.5],
    zoom: 3.7,
    body: `Indonesia's rate was ${formatRate(rateIn("IDN", 2021))} per 100,000 in 2021, and WHO still estimates ${deaths("IDN")} deaths. ${share("IDN", 1)} of reported deaths were people on motorized two- or three-wheelers.`,
    more: `People in cars were ${share("IDN", 0)} of reported deaths in 2016. The rate was ${formatRate(rateIn("IDN", 2010))} in 2010 and ${formatRate(rateIn("IDN", 2023))} in 2023.`,
  },
  {
    id: "usa",
    title: "United States",
    iso3: "USA",
    year: 2010,
    center: [-98.5, 39.5],
    zoom: 3.3,
    body: `The United States is lighter than much of the map. In 2010 the estimated rate was ${formatRate(rateIn("USA", 2010))} per 100,000 people. It was ${formatRate(rateIn("USA", 2021))} in 2021, when WHO estimates ${deaths("USA")} deaths.`,
    more: `In 2021 the rate was ${formatRate(sexIn("USA", 2021, "male"))} for men and ${formatRate(sexIn("USA", 2021, "female"))} for women. The 2016 road-user report is incomplete, so the icons are not the full picture. The series lists ${formatRate(rateIn("USA", 2023))} per 100,000 in 2023.`,
  },
  {
    id: "sweden",
    title: "Sweden",
    iso3: "SWE",
    year: 2021,
    center: [16.5, 63],
    zoom: 3.6,
    body: `Sweden's estimated rate was ${formatRate(rateIn("SWE", 2021))} per 100,000 in 2021, ${deaths("SWE")} deaths. It is the country most associated with Vision Zero: deaths treated as a failure of the road system, not a price of mobility.`,
    more: `Norway is lower still, at ${formatRate(rateIn("NOR", 2021))} in 2021. Sweden's own rate was ${formatRate(rateIn("SWE", 2010))} in 2010. High-income countries on this map are mostly pale. The count of lives is still not zero.`,
  },
];
