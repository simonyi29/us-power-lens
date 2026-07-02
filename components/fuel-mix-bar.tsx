import type { FuelMixItem } from "@/lib/types";

const colors = ["#126b61", "#b9822b", "#315b7d", "#7a6b45", "#9b3d2e", "#66736a"];

export function FuelMixBar({ items }: { items: FuelMixItem[] }) {
  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-sm bg-[#e4e8e0]">
        {items.map((item, index) => (
          <div
            key={item.fuel}
            className="h-full"
            style={{ width: `${item.share}%`, backgroundColor: colors[index % colors.length] }}
            title={`${item.zh} ${item.share}%`}
          />
        ))}
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item, index) => (
          <div key={item.fuel} className="flex items-center justify-between gap-3 text-xs">
            <span className="flex min-w-0 items-center gap-2 text-muted">
              <span
                className="size-2 shrink-0 rounded-sm"
                style={{ backgroundColor: colors[index % colors.length] }}
              />
              <span className="truncate">{item.zh}</span>
            </span>
            <span className="tabular font-medium text-ink">{item.share}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
