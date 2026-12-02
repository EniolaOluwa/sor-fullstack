import Link from "next/link";
import type { DateRange, RangeKey } from "@/lib/admin-range";
import styles from "./admin.module.css";

const PRESETS: Array<{ key: RangeKey; label: string }> = [
  { key: "today", label: "Today" },
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
  { key: "all", label: "All time" },
];

type RangePickerProps = {
  basePath: string;
  range: DateRange;
  /** Extra query params to preserve (e.g. the kind tab). */
  preserve?: Record<string, string>;
};

/** Preset links + a custom from/to date form (server-rendered GET form). */
export default function RangePicker({
  basePath,
  range,
  preserve = {},
}: RangePickerProps) {
  function hrefFor(key: RangeKey) {
    const params = new URLSearchParams(preserve);
    params.set("range", key);
    return `${basePath}?${params.toString()}`;
  }

  return (
    <div className={styles.toolbar}>
      <div className={styles.rangeBar} aria-label="Date range">
        {PRESETS.map((preset) => (
          <Link
            key={preset.key}
            href={hrefFor(preset.key)}
            className={`${styles.rangePill}${
              range.key === preset.key ? ` ${styles.rangePillActive}` : ""
            }`}
          >
            {preset.label}
          </Link>
        ))}
      </div>

      <form method="get" action={basePath} className={styles.rangeCustom}>
        {Object.entries(preserve).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        <input type="hidden" name="range" value="custom" />
        <label className={styles.rangeCustom}>
          <span>From</span>
          <input
            className={styles.dateInput}
            type="date"
            name="from"
            defaultValue={range.customFrom ?? ""}
            required
          />
        </label>
        <label className={styles.rangeCustom}>
          <span>To</span>
          <input
            className={styles.dateInput}
            type="date"
            name="to"
            defaultValue={range.customTo ?? ""}
            required
          />
        </label>
        <button type="submit" className={styles.applyButton}>
          Apply
        </button>
      </form>
    </div>
  );
}