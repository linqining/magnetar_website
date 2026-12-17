import type { BenchmarkRow, MetricKey } from "../../data/siteContent";

interface MetricBarsProps {
  rows: BenchmarkRow[];
  metric: MetricKey;
}

function formatValue(value: number) {
  if (value >= 1000) return value.toLocaleString("en-US");
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function MetricBars({ rows, metric }: MetricBarsProps) {
  const max = Math.max(...rows.map((row) => row[metric.id]), 1);

  return (
    <div className="space-y-4">
      {rows.map((row) => {
        const value = row[metric.id];
        const width = Math.max((value / max) * 100, 2);
        return (
          <div key={row.system}>
            <div className="flex items-baseline justify-between gap-3">
              <span
                className={`text-[12px] ${row.primary ? "text-vm-ink" : "text-vm-dim"}`}
              >
                {row.system}
              </span>
              <span
                className={`font-mono text-[12px] ${
                  row.primary ? "text-vm-signal" : "text-vm-faint"
                }`}
              >
                {formatValue(value)} {metric.unit}
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-[1px] bg-vm-line/60">
              <div
                className="h-full transition-[width] duration-500 ease-out"
                style={{
                  width: `${width}%`,
                  backgroundColor: row.primary ? "#F5B04A" : "transparent",
                  backgroundImage: row.primary
                    ? undefined
                    : "repeating-linear-gradient(90deg, #333C48 0px, #333C48 3px, transparent 3px, transparent 6px)",
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
