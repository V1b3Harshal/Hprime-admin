import { Card, CardContent } from '../components/ui/card';

export function Analytics() {
  const dashboardUrl = import.meta.env.VITE_POSTHOG_SHARED_DASHBOARD_URL;

  return (
    <div className="flex flex-col gap-6 p-6 h-[calc(100vh-64px)] w-full">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground">
          View user behavior and platform metrics.
        </p>
      </div>

      <div className="flex-1 min-h-0 w-full flex flex-col">
        {dashboardUrl ? (
          <iframe
            src={dashboardUrl}
            className="w-full flex-1 border-none rounded-xl shadow-sm bg-background"
            title="PostHog Analytics Dashboard"
          />
        ) : (
          <Card className="flex-1 flex flex-col items-center justify-center text-center text-muted-foreground">
            <CardContent className="flex flex-col items-center justify-center pt-6">
              <img src="/logo.svg" alt="Hprime Logo" className="h-12 opacity-50" />
              <p className="mt-4">PostHog Analytics Dashboard URL not configured.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
