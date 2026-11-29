"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ConfigProvider, Tour } from "antd";
import type { TourProps } from "antd";
import {
  CountryPanel,
  Footer,
  Legend,
  StoryNav,
  StoryProgress,
  StorySheet,
  TourLaunch,
} from "@/components/map-chrome";
import RoadsMap from "@/components/roads-map";
import type { CountryCollection } from "@/lib/geo";
import { stories } from "@/lib/stories";

export default function MapExperience() {
  const [geo, setGeo] = useState<CountryCollection | null>(null);
  const [geoError, setGeoError] = useState(false);
  const [year, setYear] = useState(2010);
  const [iso, setIso] = useState<string | null>("LBY");
  const [storyIndex, setStoryIndex] = useState(0);
  const [tourOpen, setTourOpen] = useState(true);
  const introAnchorRef = useRef<HTMLDivElement>(null);
  const story = stories[storyIndex];

  useEffect(() => {
    let cancelled = false;
    fetch("/countries.geojson")
      .then((response) => {
        if (!response.ok) throw new Error("countries");
        return response.json();
      })
      .then((data: CountryCollection) => {
        if (!cancelled) setGeo(data);
      })
      .catch(() => {
        if (!cancelled) setGeoError(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function showStory(nextIndex: number) {
    const count = stories.length;
    const index = (nextIndex + count) % count;
    const next = stories[index];
    setStoryIndex(index);
    if (next.year != null) setYear(next.year);
    setIso(next.iso3);
  }

  const tourSteps = useMemo<TourProps["steps"]>(
    () =>
      stories.map((item) => ({
        title: item.title,
        description: (
          <>
            <p>{item.body}</p>
            <p>{item.more}</p>
          </>
        ),
        target: () => introAnchorRef.current ?? document.body,
        placement: "topLeft",
        arrow: false,
        mask: false,
      })),
    [],
  );

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#FDCC04",
          colorLink: "#ffffff",
          colorText: "#ffffff",
          colorTextDescription: "#d0d0d0",
          colorBgContainer: "#111111",
          colorBgElevated: "#111111",
          borderRadius: 0,
          fontFamily: "var(--font-barlow), Helvetica, Arial, sans-serif",
        },
        components: {
          Button: {
            defaultBg: "#171717",
            defaultColor: "#FDCC04",
            defaultBorderColor: "#3a3a3a",
            defaultHoverBg: "#2a2a2a",
            defaultHoverColor: "#FDCC04",
            defaultHoverBorderColor: "#FDCC04",
            defaultActiveBg: "#111111",
            defaultActiveColor: "#FDCC04",
            defaultActiveBorderColor: "#FDCC04",
            borderRadius: 0,
            controlHeight: 28,
            onlyIconSize: 12,
            paddingInline: 0,
            colorLink: "#ffffff",
            colorLinkHover: "#FDCC04",
          },
          Slider: {
            handleColor: "#ffffff",
            handleActiveColor: "#FDCC04",
            trackBg: "transparent",
            trackHoverBg: "transparent",
            railBg: "#4a4a4a",
            railHoverBg: "#6a6a6a",
            handleSize: 12,
            handleSizeHover: 14,
            railSize: 2,
          },
          Tooltip: {
            colorBgSpotlight: "#1b1b1b",
          },
          Tour: {
            closeBtnSize: 20,
          },
        },
      }}
    >
      <div className="rk-app">
        <div className="rk-stage">
          <div className="rk-map">
            {geo ? (
              <RoadsMap
                geo={geo}
                year={year}
                selectedIso={iso}
                activeStoryId={story.id}
                onSelectIso={setIso}
                onSelectStory={(id) => {
                  const index = stories.findIndex((item) => item.id === id);
                  if (index < 0) return;
                  showStory(index);
                  setTourOpen(true);
                }}
              />
            ) : (
              <p className="rk-map-error">
                {geoError ? "Country boundaries failed to load." : "Loading the map…"}
              </p>
            )}
          </div>
          {geo ? (
            <div className="rk-overlay">
              {tourOpen ? null : (
                <TourLaunch
                  onClick={() => {
                    showStory(0);
                    setTourOpen(true);
                  }}
                />
              )}
              <div ref={introAnchorRef} className="rk-tour-anchor" aria-hidden />
              <CountryPanel geo={geo} iso={iso} year={year} />
              <Legend year={year} onYear={setYear} />
              {tourOpen ? (
                <StorySheet
                  title={story.title}
                  body={story.body}
                  more={story.more}
                  index={storyIndex}
                  count={stories.length}
                  onPrev={() => showStory(storyIndex - 1)}
                  onNext={() => showStory(storyIndex + 1)}
                  onClose={() => setTourOpen(false)}
                  onSelect={showStory}
                />
              ) : null}
            </div>
          ) : null}
          {geo ? (
            <Tour
              open={tourOpen}
              current={storyIndex}
              steps={tourSteps}
              onChange={showStory}
              onClose={() => setTourOpen(false)}
              onFinish={() => setTourOpen(false)}
              mask={false}
              gap={{ offset: 8 }}
              scrollIntoViewOptions={false}
              indicatorsRender={() => null}
              actionsRender={() => (
                <StoryNav
                  index={storyIndex}
                  count={stories.length}
                  onPrev={() => showStory(storyIndex - 1)}
                  onNext={() => showStory(storyIndex + 1)}
                  onSelect={showStory}
                />
              )}
            />
          ) : null}
        </div>
        {tourOpen ? <StoryProgress index={storyIndex} count={stories.length} /> : null}
        <Footer />
      </div>
    </ConfigProvider>
  );
}
