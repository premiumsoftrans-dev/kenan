import type { LucideIcon } from "lucide-react";

export function StatsCards({
  items,
}: {
  items: { label: string; value: string | number; icon: LucideIcon; trend?: string }[];
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="rounded-2xl border border-[var(--color-border)] bg-[var(--card-bg)] p-5"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-[var(--color-muted)]">{item.label}</p>
                <p className="mt-1 font-display text-2xl font-bold">{item.value}</p>
                {item.trend && <p className="mt-1 text-xs text-primary">{item.trend}</p>}
              </div>
              <span className="rounded-xl bg-primary/10 p-2 text-primary">
                <Icon className="h-5 w-5" />
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
