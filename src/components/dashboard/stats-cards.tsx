import { Eye, Activity, Users, Database } from "lucide-react";


function formatNumber(value: number): string {
  if (value >= 1000000) return (value / 1000000).toFixed(1) + "M";
  if (value >= 1000) return value.toLocaleString();
  return value.toString();
}

interface StatsCardsProps {
  stats: {
    users?: { total?: number };
    sessions?: { active?: number; total_sessions?: number };
    watchHistory?: { total?: number };
  } | null | undefined;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const statsConfig = [
    {
      key: "users",
      label: "Total Users",
      icon: Users,
      value: stats?.users?.total || 0,
    },
    {
      key: "active",
      label: "Online Now",
      icon: Activity,
      value: stats?.sessions?.active || 0,
    },
    {
      key: "streams",
      label: "Active Streams",
      icon: Eye,
      value: stats?.sessions?.total_sessions || 0,
    },
    {
      key: "history",
      label: "Watch History",
      icon: Database,
      value: stats?.watchHistory?.total || 0,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {statsConfig.map(({ key, label, icon: Icon, value }) => {
        return (
          <div
            key={key}
            className="rounded-lg border bg-muted/30 p-3 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                {label}
              </span>
              <Icon className="size-3.5 text-muted-foreground" />
            </div>
            <div className="rounded-md border bg-card p-3 flex items-center justify-between">
              <span className="text-2xl font-semibold tracking-tight">
                {formatNumber(value)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
