import { Calculator, CalendarPlus, Car, Euro, type LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/common/components/ui/card";
import type { OverviewStat, OverviewStatId } from "../dashboard-overview.vm";

const STAT_ICONS: Record<OverviewStatId, LucideIcon> = {
  vehicles: Car,
  additions: CalendarPlus,
  inventory: Euro,
  average: Calculator,
};

export function StatsCards({ stats }: { stats: OverviewStat[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map(({ id, title, value, change }) => {
        const Icon = STAT_ICONS[id];
        return (
          <Card key={id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <p className="text-sm font-medium">{title}</p>
              <Icon aria-hidden="true" className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold tabular-nums">{value}</p>
              <p className="text-xs text-muted-foreground">{change}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
