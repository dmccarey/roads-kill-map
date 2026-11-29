"""Build the map data files from WHO Global Health Observatory downloads.

Expects data/raw/rs198.json, rs196.json, rs246.json, and ne_50m.geojson.
Writes data/road-deaths.json and public/countries.geojson.
"""

import json
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data" / "raw"
YEARS = list(range(2000, 2024))
USER_KEYS = [
    "ROADUSERTYPE_RS-DDC-4WHEELS",
    "ROADUSERTYPE_RS-DDC-2OR3WHEELS",
    "ROADUSERTYPE_RS-DDC-CYCLISTS",
    "ROADUSERTYPE_RS-DDC-PEDESTRIANS",
    "ROADUSERTYPE_RS-DDC-OTHER",
]


def load(name):
    return json.loads((RAW / name).read_text())["value"]


def one_decimal(value):
    if value is None:
        return None
    return round(float(value), 1)


def iso_code(props):
    for key in ("ISO_A3", "ISO_A3_EH", "ADM0_A3"):
        value = props.get(key)
        if value and value != "-99" and len(value) == 3:
            return value
    return None


def round_coords(node):
    if isinstance(node, list):
        if node and isinstance(node[0], (int, float)) and not isinstance(node[0], list):
            return [round(node[0], 3), round(node[1], 3)]
        return [round_coords(child) for child in node]
    return node


def representative_point(geometry):
    polygons = (
        geometry["coordinates"]
        if geometry["type"] == "MultiPolygon"
        else [geometry["coordinates"]]
    )
    ring = max((poly[0] for poly in polygons if poly and poly[0]), key=len)
    lng = sum(point[0] for point in ring) / len(ring)
    lat = sum(point[1] for point in ring) / len(ring)
    return round(lng, 3), round(lat, 3)


def main():
    rates = {}
    for row in load("rs198.json"):
        if row["SpatialDimType"] != "COUNTRY":
            continue
        if row["Dim1"] not in ("SEX_BTSX", "SEX_MLE", "SEX_FMLE"):
            continue
        rates[(row["SpatialDim"], row["TimeDim"], row["Dim1"])] = row["NumericValue"]

    deaths = {}
    for row in load("rs196.json"):
        if row["SpatialDimType"] == "COUNTRY":
            deaths[row["SpatialDim"]] = row["NumericValue"]

    users = defaultdict(dict)
    for row in load("rs246.json"):
        if row["SpatialDimType"] != "COUNTRY":
            continue
        if row["Dim1"] not in USER_KEYS:
            continue
        users[row["SpatialDim"]][(row["TimeDim"], row["Dim1"])] = row["NumericValue"]

    countries = {}
    isos = set(iso for iso, _, _ in rates) | set(deaths) | set(users)
    for iso in sorted(isos):
        def series(sex, iso=iso):
            return [
                one_decimal(rates.get((iso, year, sex)))
                for year in YEARS
            ]

        user_years = {year for year, _ in users.get(iso, {})}
        user_year = 2016 if 2016 in user_years else (max(user_years) if user_years else None)
        user_values = None
        if user_year is not None:
            user_values = [
                one_decimal(users[iso].get((user_year, key)))
                for key in USER_KEYS
            ]
            if all(value is None for value in user_values):
                user_values = None
                user_year = None

        death = deaths.get(iso)
        countries[iso] = {
            "rate": series("SEX_BTSX"),
            "male": series("SEX_MLE"),
            "female": series("SEX_FMLE"),
            "deaths": int(round(death)) if death is not None else None,
            "users": user_values,
            "userYear": user_year,
        }

    deaths_total = sum(row["deaths"] or 0 for row in countries.values())
    payload = {
        "source": "World Health Organization, Global Health Observatory",
        "indicators": {
            "rate": "RS_198",
            "deaths": "RS_196",
            "users": "RS_246",
        },
        "years": YEARS,
        "deathYear": 2021,
        "userYear": 2016,
        "deathsTotal": deaths_total,
        "countries": countries,
    }
    out = ROOT / "data" / "road-deaths.json"
    out.write_text(json.dumps(payload, separators=(",", ":")))

    raw_geo = json.loads((RAW / "ne_50m.geojson").read_text())
    features = []
    seen = defaultdict(int)
    for feature in raw_geo["features"]:
        props = feature["properties"]
        if props.get("ADMIN") == "Antarctica":
            continue
        iso = iso_code(props)
        seen[iso or ""] += 1
        suffix = "" if seen[iso or ""] == 1 else f":{seen[iso or '']}"
        feature_id = f"{iso}{suffix}" if iso else f"x{suffix or seen['']}"
        lng, lat = representative_point(feature["geometry"])
        features.append(
            {
                "type": "Feature",
                "id": feature_id,
                "properties": {
                    "iso3": iso,
                    "name": props.get("ADMIN") or props.get("NAME_LONG") or iso or "Unknown",
                    "lng": lng,
                    "lat": lat,
                },
                "geometry": {
                    "type": feature["geometry"]["type"],
                    "coordinates": round_coords(feature["geometry"]["coordinates"]),
                },
            }
        )

    geo_out = ROOT / "public" / "countries.geojson"
    geo_out.write_text(
        json.dumps({"type": "FeatureCollection", "features": features}, separators=(",", ":"))
    )
    matched = sum(1 for feature in features if feature["properties"]["iso3"] in countries)
    print(
        f"countries {len(countries)} deaths {deaths_total:,} "
        f"features {len(features)} matched {matched} "
        f"json {out.stat().st_size:,} geo {geo_out.stat().st_size:,}"
    )


if __name__ == "__main__":
    main()
