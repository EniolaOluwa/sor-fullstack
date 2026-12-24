"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { ChartNoAxesColumnIncreasing } from "lucide-react";
import { formatDateOnly } from "@/lib/gatekeeper/dates";
import {
  sumDailyCounts,
  type GatekeeperActivitySeries,
  type GatekeeperDailyPoint,
} from "@/lib/gatekeeper/overview";
import styles from "./ActivityChart.module.css";

type ActivityMode = keyof GatekeeperActivitySeries;

type ActivityChartProps = {
  series: GatekeeperActivitySeries;
  today: string;
  className?: string;
};

type ChartGeometry = {
  linePath: string;
  areaPath: string;
  baselineY: number;
  xForIndex: (index: number) => number;
  yForCount: (count: number) => number;
  yTicks: number[];
};

const CHART_HEIGHT = 204;
const PADDING = { top: 18, right: 14, bottom: 30, left: 34 };

const MODES: Array<{
  id: ActivityMode;
  label: string;
  noun: string;
  emptyTitle: string;
  emptyCopy: string;
}> = [
  {
    id: "registrations",
    label: "Registrations",
    noun: "registrations",
    emptyTitle: "No registrations yet",
    emptyCopy: "Daily submissions will appear here as participants register.",
  },
  {
    id: "arrivals",
    label: "Arrivals",
    noun: "arrivals",
    emptyTitle: "No arrivals recorded yet",
    emptyCopy: "Daily arrivals will appear once participants choose a date.",
  },
];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function pickTickIndexes(count: number, maxTicks: number): number[] {
  if (count <= 0) return [];
  if (count === 1) return [0];
  if (maxTicks <= 2) return [0, count - 1];

  const indexes = new Set<number>();
  for (let tick = 0; tick < maxTicks; tick += 1) {
    indexes.add(Math.round((tick * (count - 1)) / (maxTicks - 1)));
  }
  return [...indexes].sort((a, b) => a - b);
}

function formatTickDate(date: string, today: string): string {
  if (date === today) return "Today";
  return formatDateOnly(date, { day: "numeric", month: "short" });
}

function formatTooltipDate(date: string, today: string): string {
  const label = formatDateOnly(date, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  return date === today ? `Today · ${label}` : label;
}

function formatAccessibleDate(date: string, today: string): string {
  return date === today
    ? "today"
    : formatDateOnly(date, { weekday: "long", day: "numeric", month: "long" });
}

function buildGeometry(
  series: GatekeeperDailyPoint[],
  width: number,
): ChartGeometry | null {
  if (series.length === 0) return null;

  const plotWidth = Math.max(1, width - PADDING.left - PADDING.right);
  const plotHeight = CHART_HEIGHT - PADDING.top - PADDING.bottom;
  const baselineY = PADDING.top + plotHeight;
  const maxCount = Math.max(1, ...series.map((point) => point.count));

  const xForIndex = (index: number) =>
    series.length === 1
      ? PADDING.left + plotWidth / 2
      : PADDING.left + (index / (series.length - 1)) * plotWidth;
  const yForCount = (count: number) =>
    PADDING.top + (1 - count / maxCount) * plotHeight;

  const points = series.map((point, index) => ({
    x: xForIndex(index),
    y: yForCount(point.count),
  }));

  const linePath = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`,
    )
    .join(" ");

  const first = points[0];
  const last = points[points.length - 1];
  const areaPath =
    points.length > 1
      ? `${linePath} L ${last.x.toFixed(2)} ${baselineY.toFixed(2)} L ${first.x.toFixed(2)} ${baselineY.toFixed(2)} Z`
      : "";

  const midCount = Math.round(maxCount / 2);
  const yTicks = [maxCount, ...(midCount > 0 && midCount < maxCount ? [midCount] : []), 0];

  return { linePath, areaPath, baselineY, xForIndex, yForCount, yTicks };
}

export default function ActivityChart({
  series,
  today,
  className,
}: ActivityChartProps) {
  const [mode, setMode] = useState<ActivityMode>("registrations");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [width, setWidth] = useState(680);
  const plotRef = useRef<HTMLDivElement>(null);

  const activeSeries = series[mode];
  const modeMeta = MODES.find((item) => item.id === mode) ?? MODES[0];
  const hasData = activeSeries.length > 0;
  const total = sumDailyCounts(activeSeries);
  const todayCount =
    activeSeries.find((point) => point.date === today)?.count ?? 0;
  const peak = activeSeries.reduce<GatekeeperDailyPoint>(
    (best, point) => (point.count > best.count ? point : best),
    { date: today, count: 0 },
  );

  useEffect(() => {
    const element = plotRef.current;
    if (!element) return;

    const measure = () => {
      const next = Math.max(280, Math.round(element.clientWidth));
      setWidth((current) => (current === next ? current : next));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const geometry = useMemo(
    () => buildGeometry(activeSeries, width),
    [activeSeries, width],
  );
  const tickIndexes = useMemo(
    () =>
      pickTickIndexes(
        activeSeries.length,
        width < 430 ? 3 : width < 640 ? 4 : 6,
      ),
    [activeSeries.length, width],
  );

  const activePoint =
    activeIndex !== null && activeIndex < activeSeries.length
      ? activeSeries[activeIndex]
      : null;
  const activeX =
    activePoint && geometry && activeIndex !== null
      ? geometry.xForIndex(activeIndex)
      : null;

  const selectMode = (nextMode: ActivityMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setActiveIndex(null);
  };

  const indexFromClientX = (clientX: number): number | null => {
    const element = plotRef.current;
    if (!element || !hasData) return null;

    const rect = element.getBoundingClientRect();
    if (rect.width <= 0) return null;

    const chartX = ((clientX - rect.left) / rect.width) * width;
    const plotWidth = Math.max(1, width - PADDING.left - PADDING.right);
    const ratio = (chartX - PADDING.left) / plotWidth;
    return clamp(
      Math.round(ratio * (activeSeries.length - 1)),
      0,
      activeSeries.length - 1,
    );
  };

  const handlePointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const nextIndex = indexFromClientX(event.clientX);
    if (nextIndex !== null) setActiveIndex(nextIndex);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!hasData) return;

    const current =
      activeIndex !== null && activeIndex < activeSeries.length
        ? activeIndex
        : activeSeries.length - 1;

    let next: number | null = null;
    switch (event.key) {
      case "ArrowLeft":
        next = Math.max(0, current - 1);
        break;
      case "ArrowRight":
        next = Math.min(activeSeries.length - 1, current + 1);
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = activeSeries.length - 1;
        break;
      case "Escape":
        setActiveIndex(null);
        return;
      default:
        return;
    }

    event.preventDefault();
    setActiveIndex(next);
  };

  const todaySummaryLabel =
    activePoint !== null
      ? `${modeMeta.label} on ${formatAccessibleDate(activePoint.date, today)}: ${activePoint.count}`
      : "";
  const chartLabel = hasData
    ? `${modeMeta.label} by day: ${todayCount} today, ${total} total, peak ${peak.count} on ${formatAccessibleDate(peak.date, today)}. Use left and right arrow keys to read each day.`
    : `${modeMeta.label} by day: no data yet.`;

  const peakLabel =
    peak.count > 0
      ? formatDateOnly(peak.date, { day: "numeric", month: "short" })
      : "No peak yet";

  return (
    <article
      className={[styles.card, className].filter(Boolean).join(" ")}
      aria-labelledby="activity-chart-heading"
    >
      <header className={styles.head}>
        <div className={styles.headText}>
          <p className={styles.kicker}>Trends</p>
          <h2 id="activity-chart-heading" className={styles.title}>
            Daily activity
          </h2>
        </div>

        <div
          className={styles.tabs}
          role="group"
          aria-label="Activity series"
        >
          {MODES.map((item) => {
            const selected = item.id === mode;
            return (
              <button
                key={item.id}
                type="button"
                className={`${styles.tab} ${selected ? styles.tabActive : ""}`}
                aria-pressed={selected}
                onClick={() => selectMode(item.id)}
              >
                <span>{item.label}</span>
                <span className={styles.tabCount}>
                  {sumDailyCounts(series[item.id])}
                </span>
              </button>
            );
          })}
        </div>
      </header>

      <div className={styles.summary}>
        <p className={styles.todayStat}>
          <strong>{todayCount}</strong>
          <span>today</span>
        </p>
        <p className={styles.secondaryStat}>
          <span>
            <strong>{total}</strong> total
          </span>
          {peak.count > 0 ? (
            <>
              <span aria-hidden="true" className={styles.summaryDot} />
              <span>
                <strong>{peak.count}</strong> peak · {peakLabel}
              </span>
            </>
          ) : null}
        </p>
      </div>

      <div
        ref={plotRef}
        className={`${styles.plot} ${hasData ? styles.plotInteractive : ""}`}
        role="group"
        aria-label={chartLabel}
        tabIndex={hasData ? 0 : undefined}
        onPointerMove={handlePointer}
        onPointerDown={handlePointer}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setActiveIndex(null);
        }}
        onFocus={(event) => {
          if (
            hasData &&
            activeIndex === null &&
            event.currentTarget.matches(":focus-visible")
          ) {
            setActiveIndex(activeSeries.length - 1);
          }
        }}
        onBlur={() => setActiveIndex(null)}
        onKeyDown={handleKeyDown}
      >
        {hasData && geometry ? (
          <>
            <svg
              key={mode}
              className={styles.svg}
              style={{ height: `${CHART_HEIGHT}px` }}
              viewBox={`0 0 ${width} ${CHART_HEIGHT}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="gatekeeper-activity-area"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    className={styles.gradientStart}
                  />
                  <stop offset="100%" className={styles.gradientEnd} />
                </linearGradient>
              </defs>

              {geometry.yTicks.map((tick) => {
                const y = geometry.yForCount(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={PADDING.left}
                      x2={width - PADDING.right}
                      y1={y}
                      y2={y}
                      className={styles.gridLine}
                    />
                    <text
                      x={PADDING.left - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      className={styles.yTick}
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              {activeSeries.length > 1 ? (
                <>
                  <path d={geometry.areaPath} className={styles.area} />
                  <path
                    d={geometry.linePath}
                    pathLength={1}
                    className={styles.line}
                  />
                </>
              ) : (
                <>
                  <line
                    x1={geometry.xForIndex(0)}
                    x2={geometry.xForIndex(0)}
                    y1={geometry.yForCount(activeSeries[0].count)}
                    y2={geometry.baselineY}
                    className={styles.stem}
                  />
                  <circle
                    cx={geometry.xForIndex(0)}
                    cy={geometry.yForCount(activeSeries[0].count)}
                    r={5}
                    className={styles.endDot}
                  />
                </>
              )}

              {activePoint && activeX !== null ? (
                <>
                  <line
                    x1={activeX}
                    x2={activeX}
                    y1={PADDING.top}
                    y2={geometry.baselineY}
                    className={styles.guide}
                  />
                  <circle
                    cx={activeX}
                    cy={geometry.yForCount(activePoint.count)}
                    r={5.5}
                    className={styles.activeDot}
                  />
                </>
              ) : activeSeries.length > 1 ? (
                <circle
                  cx={geometry.xForIndex(activeSeries.length - 1)}
                  cy={geometry.yForCount(activeSeries[activeSeries.length - 1].count)}
                  r={3.5}
                  className={styles.endDot}
                />
              ) : null}
            </svg>

            {tickIndexes.map((index) => {
              const point = activeSeries[index];
              const x = clamp(
                geometry.xForIndex(index),
                28,
                Math.max(28, width - 28),
              );
              return (
                <span
                  key={`${mode}-${point.date}`}
                  className={styles.xTick}
                  style={{ left: `${x}px`, top: `${CHART_HEIGHT - 17}px` }}
                  aria-hidden="true"
                >
                  {formatTickDate(point.date, today)}
                </span>
              );
            })}

            {activePoint && activeX !== null ? (
              <div
                className={styles.tooltip}
                style={{
                  left: `${clamp(activeX, 80, Math.max(80, width - 80))}px`,
                  top: `${geometry.yForCount(activePoint.count)}px`,
                }}
                aria-hidden="true"
              >
                <span className={styles.tooltipDate}>
                  {formatTooltipDate(activePoint.date, today)}
                </span>
                <span className={styles.tooltipValue}>
                  <strong>{activePoint.count}</strong> {modeMeta.noun}
                </span>
              </div>
            ) : null}
          </>
        ) : (
          <div className={styles.empty}>
            <span className={styles.emptyIcon} aria-hidden="true">
              <ChartNoAxesColumnIncreasing size={20} strokeWidth={2} />
            </span>
            <div>
              <p className={styles.emptyTitle}>{modeMeta.emptyTitle}</p>
              <p className={styles.emptyCopy}>{modeMeta.emptyCopy}</p>
            </div>
          </div>
        )}
      </div>

      <span className={styles.srOnly} aria-live="polite">
        {todaySummaryLabel}
      </span>
    </article>
  );
}
