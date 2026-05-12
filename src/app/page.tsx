import accounts from "../../accounts.json";
import type { TargetAccount } from "@/types/account";
import { GtmDashboard } from "@/components/gtm-dashboard";
import { ModeToggle } from "@/components/mode-toggle";
import { Badge } from "@/components/ui/badge";

const data = accounts as TargetAccount[];

export default function HomePage() {
  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,hsl(var(--chart-1)/0.12),transparent_55%),radial-gradient(ellipse_at_bottom_right,hsl(var(--chart-3)/0.1),transparent_50%)]" />
      <header className="border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="font-normal">
                GTM Intelligence
              </Badge>
              <span className="text-xs text-muted-foreground">Updated from accounts.json</span>
            </div>
            <div>
              <h1 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
                ANZ Cursor target accounts
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                Prioritised enterprise shortlist with fit scoring, industry context, and executive-ready
                visuals.
              </p>
            </div>
          </div>
          <ModeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <GtmDashboard accounts={data} />
      </main>
    </div>
  );
}
