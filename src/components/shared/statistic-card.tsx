import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface StatisticCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number | string;
    isPositive: boolean;
  };
  colorClass?: string;
  bgClass?: string;
  loading?: boolean;
}

export function StatisticCard({
  title,
  value,
  icon: Icon,
  trend,
  colorClass = "text-sd-primary",
  bgClass = "bg-sd-primary/10",
  loading = false
}: StatisticCardProps) {
  return (
    <Card className="border-0 shadow-sm hover:shadow-md transition-shadow h-full">
      <CardContent className="p-6 flex flex-col justify-between h-full">
        <div className="flex items-center justify-between mb-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${bgClass}`}>
            <Icon className={`w-6 h-6 ${colorClass}`} />
          </div>
          {trend && (
            <div className={`flex items-center text-sm font-medium px-2 py-1 rounded-md ${trend.isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
              {trend.isPositive ? '+' : ''}{trend.value}
            </div>
          )}
        </div>
        <div>
          <h3 className="text-sm font-medium text-slate-500 mb-1">{title}</h3>
          {loading ? (
            <Skeleton className="h-8 w-20" />
          ) : (
            <p className="text-3xl font-bold text-slate-900 tracking-tight">{value}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}