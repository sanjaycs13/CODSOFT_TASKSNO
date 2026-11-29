import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  /** Only pass a trend when real historical data exists. */
  trend?: { value: string; positive: boolean };
  className?: string;
};

export function StatCard({ label, value, icon: Icon, trend, className }: Props) {
  return (
    <Card className={cn("p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift", className)}>
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-accent text-accent-foreground">
          <Icon className="h-[18px] w-[18px]" aria-hidden />
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight">{value}</p>
      {trend && <p className={cn("mt-1 text-xs font-medium", trend.positive ? "text-success" : "text-destructive")}>{trend.value}</p>}
    </Card>
  );
}
