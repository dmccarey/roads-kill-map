"use client";

import { Button, Slider, Statistic, Tooltip } from "antd";
import type { CountryCollection } from "@/lib/geo";
import { countryName } from "@/lib/geo";
import { formatShare, roadData, sexIn } from "@/lib/road-data";
import { NO_DATA_COLOR, RATE_STEPS, legendGradient } from "@/lib/scale";
import { USER_GROUPS, userNote } from "@/lib/users";
import { UserIcon } from "@/components/user-icons";

export function TourLaunch({ onClick }: { onClick: () => void }) {
  return (
    <Button className="rk-tour-launch" onClick={onClick}>
      Tour
    </Button>
  );
}

function RateChart({
  rates,
  years,
  year,
}: {
  rates: (number | null)[];
  years: number[];
  year: number;
}) {
  const count = Math.min(rates.length, years.length);
  const values = rates.slice(0, count).filter((value): value is number => value != null);
  if (values.length < 2) return null;

  const width = 324;
  const height = 78;
  const padX = 1;
  const padTop = 8;
  const padBottom = 16;
  const max = Math.max(...values) * 1.08 || 1;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;
  const xAt = (index: number) => padX + (index / (count - 1)) * plotW;
  const yAt = (value: number) => padTop + (1 - value / max) * plotH;

  let line = "";
  let drawing = false;
  for (let index = 0; index < count; index += 1) {
    const value = rates[index];
    if (value == null) {
      drawing = false;
      continue;
    }
    line += `${drawing ? "L" : "M"}${xAt(index).toFixed(1)} ${yAt(value).toFixed(1)} `;
    drawing = true;
  }

  const selectedIndex = years.indexOf(year);
  const selected =
    selectedIndex >= 0 && selectedIndex < count ? rates[selectedIndex] : null;
  const first = years[0];
  const last = years[count - 1];
  const baseline = padTop + plotH;

  return (
    <figure className="rk-trend">
      <figcaption>
        Per 100,000, {first}–{last}
      </figcaption>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Death rate per 100,000 from ${first} to ${last}`}
      >
        <line className="rk-trend-base" x1={padX} x2={width - padX} y1={baseline} y2={baseline} />
        <path className="rk-trend-line" d={line.trim()} />
        {selected != null ? (
          <>
            <line
              className="rk-trend-mark"
              x1={xAt(selectedIndex)}
              x2={xAt(selectedIndex)}
              y1={yAt(selected)}
              y2={baseline}
            />
            <circle
              className="rk-trend-dot"
              cx={xAt(selectedIndex)}
              cy={yAt(selected)}
              r="3.2"
            >
              <title>
                {year}: {selected.toFixed(1)} per 100,000
              </title>
            </circle>
          </>
        ) : null}
        <text x={padX} y={height - 2}>
          {first}
        </text>
        <text x={width - padX} y={height - 2} textAnchor="end">
          {last}
        </text>
      </svg>
    </figure>
  );
}

export function CountryPanel({
  geo,
  iso,
  year,
}: {
  geo: CountryCollection;
  iso: string | null;
  year: number;
}) {
  const series = iso ? roadData.countries[iso] : undefined;
  const index = roadData.years.indexOf(year);
  const rate = series && index >= 0 ? series.rate[index] : null;
  const note = userNote(series?.users ?? null);

  return (
    <section className="rk-country-panel" aria-label="Country estimates">
      <h2>{countryName(geo, iso)}</h2>
      {rate == null ? (
        <p className="rk-unit">No WHO estimate for {year}.</p>
      ) : (
        <>
          <Statistic className="rk-hero" value={rate} precision={1} />
          <p className="rk-unit">per 100,000 people</p>
        </>
      )}
      <div className="rk-stats">
        <Statistic
          className="rk-substat"
          title={`Deaths, ${roadData.deathYear}`}
          value={series?.deaths ?? "—"}
          groupSeparator=","
        />
        <Statistic
          className="rk-substat"
          title="Male"
          value={iso ? (sexIn(iso, year, "male") ?? "—") : "—"}
          precision={typeof sexIn(iso ?? "", year, "male") === "number" ? 1 : 0}
        />
        <Statistic
          className="rk-substat"
          title="Female"
          value={iso ? (sexIn(iso, year, "female") ?? "—") : "—"}
          precision={typeof sexIn(iso ?? "", year, "female") === "number" ? 1 : 0}
        />
      </div>
      {series?.users ? (
        <>
          <div className="rk-users">
            {USER_GROUPS.map((group, groupIndex) => (
              <Tooltip key={group.label} title={group.hint}>
                <div>
                  <UserIcon name={group.label} />
                  <b>{formatShare(series.users?.[groupIndex] ?? null)}</b>
                  <span>{group.label}</span>
                </div>
              </Tooltip>
            ))}
          </div>
          <p className="rk-fine">
            Road users · {series.userYear ?? roadData.userYear}
            {note ? ` · ${note}` : ""}
          </p>
        </>
      ) : (
        <p className="rk-fine">No road-user breakdown published for this country.</p>
      )}
      {series ? <RateChart rates={series.rate} years={roadData.years} year={year} /> : null}
    </section>
  );
}

export function Legend({
  year,
  onYear,
}: {
  year: number;
  onYear: (year: number) => void;
}) {
  const first = roadData.years[0];
  const last = roadData.years[roadData.years.length - 1];
  return (
    <section className="rk-legend" aria-label="Death rate legend">
      <p>Road deaths per 100,000 people ({year})</p>
      <div className="rk-ramp" style={{ background: legendGradient() }} />
      <div className="rk-ramp-labels">
        {RATE_STEPS.map((step) => (
          <span key={step.min}>{step.label}</span>
        ))}
      </div>
      <p className="rk-nodata">
        <i className="rk-nodata-mark" style={{ backgroundColor: NO_DATA_COLOR }} />
        No data
      </p>
      <Slider
        min={first}
        max={last}
        step={1}
        value={year}
        onChange={onYear}
        tooltip={{ formatter: (value) => value ?? year }}
        aria-label="Year"
      />
      <p className="rk-fine">
        <a href="https://www.who.int/data" target="_blank" rel="noreferrer">
          WHO estimates
        </a>
      </p>
    </section>
  );
}

export function StoryProgress({ index, count }: { index: number; count: number }) {
  const progress = count > 1 ? (index / (count - 1)) * 100 : 0;
  return (
    <div
      className="rk-story-progress"
      role="progressbar"
      aria-label="Tour progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
    >
      <span style={{ width: `${progress}%` }} />
    </div>
  );
}

export function StoryNav({
  index,
  count,
  onPrev,
  onNext,
  onSelect,
}: {
  index: number;
  count: number;
  onPrev: () => void;
  onNext: () => void;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="rk-story-nav">
      <button type="button" className="rk-story-step" onClick={onPrev}>
        « Previous
      </button>
      <div className="rk-dots" role="tablist" aria-label="Stories">
        {Array.from({ length: count }, (_, dot) => (
          <button
            key={dot}
            type="button"
            role="tab"
            className={dot === index ? "is-active" : undefined}
            aria-label={`Story ${dot + 1}`}
            aria-selected={dot === index}
            onClick={() => onSelect(dot)}
          />
        ))}
      </div>
      <button type="button" className="rk-story-step" onClick={onNext}>
        Next »
      </button>
    </div>
  );
}

export function StorySheet({
  title,
  body,
  more,
  index,
  count,
  onPrev,
  onNext,
  onClose,
  onSelect,
}: {
  title: string;
  body: string;
  more: string;
  index: number;
  count: number;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
  onSelect: (index: number) => void;
}) {
  return (
    <section className="rk-story-sheet" aria-label="Story">
      <StoryProgress index={index} count={count} />
      <div className="rk-story-head">
        <h2>{title}</h2>
        <button type="button" className="rk-story-close" onClick={onClose} aria-label="Close">
          ×
        </button>
      </div>
      <div className="rk-story-body">
        <p>{body}</p>
        <p>{more}</p>
      </div>
      <StoryNav
        index={index}
        count={count}
        onPrev={onPrev}
        onNext={onNext}
        onSelect={onSelect}
      />
    </section>
  );
}

export function Footer() {
  return (
    <footer className="rk-footer">
      <div className="rk-brand">
        <h1>Roads Kill</h1>
        <span className="rk-footer-rule" aria-hidden="true" />
        <a
          className="rk-pc-logo-link"
          href="https://pulitzercenter.org"
          target="_blank"
          rel="noreferrer"
        >
          <img
            className="rk-pc-logo"
            src="/pc-logo.png"
            alt="Pulitzer Center"
            width={1569}
            height={217}
          />
        </a>
      </div>
    </footer>
  );
}
