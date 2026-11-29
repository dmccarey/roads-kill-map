"use client";

import { useEffect, useRef, useState } from "react";
import type { FilterSpecification, GeoJSONSource, Map } from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import type { CountryCollection, CountryFeature } from "@/lib/geo";
import { roadData } from "@/lib/road-data";
import { loadPaperImages, noDataHatch } from "@/lib/paper-pattern";
import {
  HIGHLIGHT,
  OCEAN,
  RATE_STEPS,
  WORLD_BOUNDS,
  fillColorExpression,
} from "@/lib/scale";
import { stories } from "@/lib/stories";

type Props = {
  geo: CountryCollection;
  year: number;
  selectedIso: string | null;
  activeStoryId: string;
  onSelectIso: (iso: string) => void;
  onSelectStory: (id: string) => void;
};

type MapHit = {
  id?: string | number;
  properties?: Record<string, unknown> | null;
};

function rateFor(iso: string | null, year: number): number {
  if (!iso) return -1;
  const index = roadData.years.indexOf(year);
  const value = index < 0 ? null : roadData.countries[iso]?.rate[index];
  return value ?? -1;
}

function collectionForYear(geo: CountryCollection, year: number): CountryCollection {
  return {
    type: "FeatureCollection",
    features: geo.features.map((feature, index) => ({
      ...feature,
      id: String(index),
      properties: {
        ...feature.properties,
        rate: rateFor(feature.properties.iso3, year),
      },
    })),
  };
}

function roadClassFilter(): FilterSpecification {
  const classes = (names: string[]) => ["match", ["get", "class"], names, true, false];
  return [
    "step",
    ["zoom"],
    classes(["motorway", "trunk", "motorway_link", "trunk_link"]),
    3,
    classes(["motorway", "trunk", "primary", "motorway_link", "trunk_link", "primary_link"]),
    5,
    classes([
      "motorway",
      "trunk",
      "primary",
      "secondary",
      "motorway_link",
      "trunk_link",
      "primary_link",
      "secondary_link",
    ]),
    6.5,
    classes([
      "motorway",
      "trunk",
      "primary",
      "secondary",
      "tertiary",
      "motorway_link",
      "trunk_link",
      "primary_link",
      "secondary_link",
      "tertiary_link",
    ]),
  ] as FilterSpecification;
}

function viewPadding() {
  if (window.innerWidth <= 800) {
    return { top: 28, right: 12, bottom: 248, left: 12 };
  }
  return { top: 24, right: 24, bottom: 24, left: 24 };
}

function storyPoints(activeId: string) {
  return {
    type: "FeatureCollection" as const,
    features: stories
      .filter((story) => story.center)
      .map((story, index) => ({
        type: "Feature" as const,
        id: story.id,
        properties: {
          id: story.id,
          active: story.id === activeId ? 1 : 0,
          n: String(index + 1),
        },
        geometry: {
          type: "Point" as const,
          coordinates: story.center as [number, number],
        },
      })),
  };
}

function applySelection(map: Map, iso: string | null, features: CountryFeature[]) {
  features.forEach((feature, index) => {
    map.setFeatureState(
      { source: "countries", id: index },
      { selected: iso != null && feature.properties.iso3 === iso },
    );
  });
}

export default function RoadsMap({
  geo,
  year,
  selectedIso,
  activeStoryId,
  onSelectIso,
  onSelectStory,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);
  const hoveredRef = useRef<string | number | null>(null);
  const onIsoRef = useRef(onSelectIso);
  const onStoryRef = useRef(onSelectStory);
  const yearRef = useRef(year);
  const isoRef = useRef(selectedIso);
  const storyRef = useRef(activeStoryId);
  const geoRef = useRef(geo);
  const [mapReady, setMapReady] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    onIsoRef.current = onSelectIso;
    onStoryRef.current = onSelectStory;
    yearRef.current = year;
    isoRef.current = selectedIso;
    storyRef.current = activeStoryId;
    geoRef.current = geo;
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let map: Map | null = null;
    let disposed = false;

    (async () => {
      const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
      if (!token) {
        setFailed("Add NEXT_PUBLIC_MAPBOX_TOKEN to .env and restart the dev server.");
        return;
      }

      const mapboxgl = (await import("mapbox-gl")).default;
      const { paper, wrinkle } = await loadPaperImages();
      const hatch = noDataHatch();
      if (disposed || !containerRef.current) return;
      mapboxgl.accessToken = token;

      map = new mapboxgl.Map({
        container,
        accessToken: token,
        attributionControl: false,
        renderWorldCopies: false,
        failIfMajorPerformanceCaveat: false,
        preserveDrawingBuffer: true,
        minZoom: 1,
        maxZoom: 7,
        dragRotate: false,
        pitchWithRotate: false,
        style: {
          version: 8,
          glyphs: "mapbox://fonts/mapbox/{fontstack}/{range}.pbf",
          sources: {
            countries: {
              type: "geojson",
              data: collectionForYear(geoRef.current, yearRef.current),
              generateId: true,
            },
            stories: { type: "geojson", data: storyPoints(storyRef.current) },
            streets: { type: "vector", url: "mapbox://mapbox.mapbox-streets-v8" },
          },
          layers: [
            {
              id: "ocean",
              type: "background",
              paint: { "background-color": OCEAN },
            },
            {
              id: "countries-fill",
              type: "fill",
              source: "countries",
              paint: { "fill-color": fillColorExpression() as never },
            },
            {
              id: "countries-line",
              type: "line",
              source: "countries",
              paint: {
                "line-color": [
                  "case",
                  ["boolean", ["feature-state", "selected"], false],
                  HIGHLIGHT,
                  ["boolean", ["feature-state", "hover"], false],
                  HIGHLIGHT,
                  "#fff4c2",
                ],
                "line-width": [
                  "case",
                  ["boolean", ["feature-state", "selected"], false],
                  4,
                  ["boolean", ["feature-state", "hover"], false],
                  2.5,
                  0.4,
                ],
                "line-opacity": [
                  "case",
                  ["boolean", ["feature-state", "selected"], false],
                  1,
                  ["boolean", ["feature-state", "hover"], false],
                  0.85,
                  0.28,
                ],
              },
            },
            {
              id: "roads-case",
              type: "line",
              source: "streets",
              "source-layer": "road",
              filter: roadClassFilter(),
              layout: { "line-cap": "round", "line-join": "round" },
              paint: {
                "line-color": "#fff4c2",
                "line-opacity": 0.85,
                "line-width": ["interpolate", ["linear"], ["zoom"], 1, 0.4, 4, 1.1, 7, 2.2],
              },
            },
            {
              id: "roads",
              type: "line",
              source: "streets",
              "source-layer": "road",
              filter: roadClassFilter(),
              layout: { "line-cap": "round", "line-join": "round" },
              paint: {
                "line-color": "#2A2610",
                "line-opacity": 0.8,
                "line-width": ["interpolate", ["linear"], ["zoom"], 1, 0.15, 4, 0.45, 7, 1.1],
              },
            },
            {
              id: "stories",
              type: "circle",
              source: "stories",
              paint: {
                "circle-radius": ["case", ["==", ["get", "active"], 1], 12, 10],
                "circle-color": "#2F80ED",
                "circle-stroke-width": 2,
                "circle-stroke-color": [
                  "case",
                  ["==", ["get", "active"], 1],
                  OCEAN,
                  "#ffffff",
                ],
              },
            },
            {
              id: "stories-label",
              type: "symbol",
              source: "stories",
              layout: {
                "text-field": ["get", "n"],
                "text-size": 12,
                "text-font": ["DIN Pro Bold", "Arial Unicode MS Bold"],
                "text-allow-overlap": true,
                "text-ignore-placement": true,
              },
              paint: { "text-color": "#ffffff" },
            },
          ],
        },
      });
      map.touchZoomRotate.disableRotation();
      mapRef.current = map;

      const applyPaper = () => {
        if (!map) return;
        if (!map.hasImage("paper")) map.addImage("paper", paper, { pixelRatio: 1 });
        if (!map.hasImage("paper-wrinkle")) {
          map.addImage("paper-wrinkle", wrinkle, { pixelRatio: 1 });
        }
        if (!map.hasImage("no-data-hatch")) {
          map.addImage("no-data-hatch", hatch.image, { pixelRatio: hatch.pixelRatio });
        }
        map.setPaintProperty("ocean", "background-pattern", "paper");
        if (!map.getLayer("countries-paper")) {
          map.addLayer(
            {
              id: "countries-paper",
              type: "fill",
              source: "countries",
              filter: [">=", ["get", "rate"], 0],
              paint: { "fill-pattern": "paper-wrinkle" },
            },
            "countries-line",
          );
        }
        if (!map.getLayer("countries-nodata")) {
          map.addLayer(
            {
              id: "countries-nodata",
              type: "fill",
              source: "countries",
              filter: ["<", ["get", "rate"], 0],
              paint: { "fill-pattern": "no-data-hatch" },
            },
            "countries-line",
          );
        }
      };
      map.on("style.load", applyPaper);
      map.on("load", () => {
        if (!map) return;
        applyPaper();
        applySelection(map, isoRef.current, geoRef.current.features);
        map.fitBounds(WORLD_BOUNDS, { padding: viewPadding(), duration: 0 });
        setMapReady(true);
      });

      map.on("mousemove", "countries-fill", (event) => {
        if (!map) return;
        map.getCanvas().style.cursor = "pointer";
        const id = (event.features?.[0] as MapHit | undefined)?.id;
        if (id == null || id === hoveredRef.current) return;
        if (hoveredRef.current != null) {
          map.setFeatureState(
            { source: "countries", id: hoveredRef.current },
            { hover: false },
          );
        }
        hoveredRef.current = id;
        map.setFeatureState({ source: "countries", id }, { hover: true });
      });

      map.on("mouseleave", "countries-fill", () => {
        if (!map) return;
        map.getCanvas().style.cursor = "";
        if (hoveredRef.current != null) {
          map.setFeatureState(
            { source: "countries", id: hoveredRef.current },
            { hover: false },
          );
          hoveredRef.current = null;
        }
      });

      map.on("click", (event) => {
        if (!map) return;
        const storyHit = map.queryRenderedFeatures(event.point, {
          layers: ["stories-label", "stories"],
        }) as MapHit[];
        const storyId = storyHit[0]?.properties?.id;
        if (typeof storyId === "string") {
          onStoryRef.current(storyId);
          return;
        }
        const hit = map.queryRenderedFeatures(event.point, {
          layers: ["countries-fill"],
        }) as MapHit[];
        const iso = hit[0]?.properties?.iso3;
        if (typeof iso !== "string") return;
        onIsoRef.current(iso);
        const lng = Number(hit[0]?.properties?.lng);
        const lat = Number(hit[0]?.properties?.lat);
        if (Number.isFinite(lng) && Number.isFinite(lat)) {
          map.easeTo({
            center: [lng, lat],
            zoom: Math.max(map.getZoom(), 3.4),
            duration: 700,
            essential: true,
          });
        }
      });

      map.on("error", (event) => {
        const message = event.error?.message ?? "";
        if (message) setFailed(message);
      });
    })().catch((error: unknown) => {
      if (!disposed) {
        setFailed(error instanceof Error ? error.message : "The map could not start.");
      }
    });

    const observer = new ResizeObserver(() => mapRef.current?.resize());
    observer.observe(container);

    return () => {
      disposed = true;
      observer.disconnect();
      map?.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, [geo]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    map.setPaintProperty(
      "countries-fill",
      "fill-color",
      fillColorExpression() as never,
    );
    const source = map.getSource("countries") as GeoJSONSource | undefined;
    source?.setData(collectionForYear(geoRef.current, year));
  }, [year, mapReady, RATE_STEPS]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    applySelection(map, selectedIso, geoRef.current.features);
  }, [selectedIso, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const source = map.getSource("stories") as GeoJSONSource | undefined;
    source?.setData(storyPoints(activeStoryId));
    const story = stories.find((item) => item.id === activeStoryId);
    if (!story) return;
    if (story.center && story.zoom) {
      map.flyTo({
        center: story.center,
        zoom: story.zoom,
        padding: viewPadding(),
        duration: 1100,
        essential: true,
      });
    } else {
      map.fitBounds(WORLD_BOUNDS, {
        padding: viewPadding(),
        duration: 1100,
        essential: true,
      });
    }
  }, [activeStoryId, mapReady]);

  return (
    <>
      <div ref={containerRef} className="rk-canvas" />
      {failed ? <p className="rk-map-error">{failed}</p> : null}
    </>
  );
}
