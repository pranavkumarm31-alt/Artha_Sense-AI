"use client";

import { ChartCard } from "@/components/data/chart-card";
import { useChartTheme } from "@/components/ui/chart-tooltip";
import type { EconomicIntelligenceOverviewResponse } from "@/lib/types";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface TrendsTabProps {
  overview: EconomicIntelligenceOverviewResponse | null;
}

export function TrendsTab({ overview }: TrendsTabProps) {
  const { grid, axis, tick, tooltipStyle } = useChartTheme();

  const chartData =
    overview?.indicators.map((ind) => ({
      name: ind.name,
      Current: ind.value ?? 0,
      Previous: ind.previous_value ?? 0,
    })) ?? [];

  return (
    <div className="space-y-6">
      <ChartCard
        title="Macroeconomic Trajectory & Comparative Trends"
        subtitle="Trailing observations across official quarterly GDP growth, monthly retail CPI, wholesale WPI, and industrial production (IIP)."
        sourceFooter="MoSPI National Accounts & Price Statistics"
      >
        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
              <XAxis dataKey="name" stroke={axis} tick={{ fill: tick, fontSize: 11 }} />
              <YAxis stroke={axis} tick={{ fill: tick, fontSize: 11 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
              <Bar dataKey="Current" fill="#38bdf8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Previous" fill="#64748b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>
    </div>
  );
}
