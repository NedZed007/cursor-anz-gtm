"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Search } from "lucide-react";
import type { TargetAccount } from "@/types/account";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const CHART_COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

function priorityBadgeVariant(
  priority: string,
): "default" | "secondary" | "success" | "warning" {
  const p = priority.toLowerCase();
  if (p.includes("1")) return "success";
  if (p.includes("2")) return "default";
  if (p.includes("3")) return "warning";
  return "secondary";
}

function fitTone(score: number): string {
  if (score >= 9) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 7) return "text-amber-600 dark:text-amber-400";
  return "text-muted-foreground";
}

export function GtmDashboard({ accounts }: { accounts: TargetAccount[] }) {
  const [query, setQuery] = React.useState("");
  const [industry, setIndustry] = React.useState<string>("all");

  const industries = React.useMemo(() => {
    const set = new Set(accounts.map((a) => a.industry));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [accounts]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return accounts
      .filter((a) => (industry === "all" ? true : a.industry === industry))
      .filter((a) => {
        if (!q) return true;
        return (
          a.company.toLowerCase().includes(q) ||
          a.industry.toLowerCase().includes(q) ||
          a.why_fit.toLowerCase().includes(q) ||
          a.priority.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.rank - b.rank);
  }, [accounts, industry, query]);

  const avgFit =
    accounts.length === 0
      ? 0
      : accounts.reduce((s, a) => s + a.fit_score, 0) / accounts.length;

  const industryCounts = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const a of accounts) {
      map.set(a.industry, (map.get(a.industry) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [accounts]);

  const barData = React.useMemo(
    () =>
      [...accounts]
        .sort((a, b) => b.fit_score - a.fit_score)
        .map((a) => ({ name: a.company, score: a.fit_score })),
    [accounts],
  );

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Target accounts"
          value={String(accounts.length)}
          hint="ANZ Cursor shortlist"
        />
        <KpiCard
          label="Avg fit score"
          value={avgFit.toFixed(1)}
          hint="Weighted opportunity quality"
        />
        <KpiCard label="Industries" value={String(industries.length)} hint="Sector coverage" />
        <KpiCard
          label="Tier 1 focus"
          value={String(accounts.filter((a) => a.priority.toLowerCase().includes("1")).length)}
          hint="Highest priority band"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden border-border/60 shadow-md">
          <CardHeader className="border-b border-border/60 bg-muted/30 pb-4">
            <CardTitle className="text-base">Fit score by account</CardTitle>
            <CardDescription>Executive view of qualification strength</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px] pt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11 }}
                  className="fill-muted-foreground"
                  interval={0}
                  angle={-18}
                  textAnchor="end"
                  height={56}
                />
                <YAxis
                  domain={[0, 10]}
                  tick={{ fontSize: 11 }}
                  className="fill-muted-foreground"
                  width={28}
                />
                <Tooltip
                  cursor={{ fill: "hsl(var(--muted))", opacity: 0.35 }}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid hsl(var(--border))",
                    background: "hsl(var(--popover))",
                    color: "hsl(var(--popover-foreground))",
                  }}
                />
                <Bar dataKey="score" radius={[6, 6, 0, 0]} fill="hsl(var(--chart-1))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-border/60 shadow-md">
          <CardHeader className="border-b border-border/60 bg-muted/30 pb-4">
            <CardTitle className="text-base">Industry mix</CardTitle>
            <CardDescription>Portfolio concentration</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px] pt-6">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={industryCounts}
                  dataKey="value"
                  nameKey="name"
                  cx="42%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={2}
                >
                  {industryCounts.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Legend
                  verticalAlign="middle"
                  align="right"
                  layout="vertical"
                  wrapperStyle={{ fontSize: 12, paddingLeft: 8 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid hsl(var(--border))",
                    background: "hsl(var(--popover))",
                    color: "hsl(var(--popover-foreground))",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/60 shadow-md">
        <CardHeader className="flex flex-col gap-4 border-b border-border/60 bg-muted/20 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">Account pipeline</CardTitle>
            <CardDescription>Search and slice the ANZ target list</CardDescription>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-end">
            <div className="relative w-full sm:w-[220px]">
              <Label htmlFor="search" className="sr-only">
                Search
              </Label>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="search"
                placeholder="Search company, industry, thesis…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="w-full sm:w-[200px]">
              <Label htmlFor="industry" className="sr-only">
                Industry
              </Label>
              <Select value={industry} onValueChange={setIndustry}>
                <SelectTrigger id="industry" aria-label="Filter by industry">
                  <SelectValue placeholder="Industry" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All industries</SelectItem>
                  {industries.map((ind) => (
                    <SelectItem key={ind} value={ind}>
                      {ind}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground">No accounts match your filters.</p>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((a) => (
                <li key={a.company}>
                  <AccountCard account={a} />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function KpiCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <Card className="relative overflow-hidden border-border/60 shadow-md">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-chart-1 via-chart-3 to-chart-5 opacity-90" />
      <CardHeader className="pb-2 pt-5">
        <CardDescription>{label}</CardDescription>
        <CardTitle className="font-mono text-3xl tabular-nums tracking-tight">{value}</CardTitle>
      </CardHeader>
      <CardContent className="pb-5 pt-0">
        <p className="text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}

function AccountCard({ account }: { account: TargetAccount }) {
  return (
    <Card
      className={cn(
        "h-full border-border/60 shadow-sm transition-shadow hover:shadow-md",
        "bg-gradient-to-b from-card to-card/80",
      )}
    >
      <CardHeader className="space-y-3 pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Rank #{account.rank}
            </p>
            <CardTitle className="text-lg leading-tight">{account.company}</CardTitle>
          </div>
          <Badge variant={priorityBadgeVariant(account.priority)}>{account.priority}</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{account.industry}</Badge>
          <span
            className={cn(
              "inline-flex items-center rounded-md border border-border/80 bg-muted/40 px-2 py-0.5 font-mono text-xs tabular-nums font-semibold",
              fitTone(account.fit_score),
            )}
          >
            Fit {account.fit_score}/10
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Why Cursor fits
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">{account.why_fit}</p>
      </CardContent>
    </Card>
  );
}
