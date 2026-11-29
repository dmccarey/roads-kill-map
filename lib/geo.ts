export type CountryFeature = {
  type: "Feature";
  id: string;
  properties: {
    iso3: string | null;
    name: string;
    lng: number;
    lat: number;
    rate?: number;
  };
  geometry: {
    type: "Polygon" | "MultiPolygon";
    coordinates: number[] | number[][] | number[][][] | number[][][][];
  };
};

export type CountryCollection = {
  type: "FeatureCollection";
  features: CountryFeature[];
};

export function countryName(geo: CountryCollection, iso: string | null): string {
  if (!iso) return "Select a country";
  const feature = geo.features.find((item) => item.properties.iso3 === iso);
  return feature?.properties.name ?? iso;
}
