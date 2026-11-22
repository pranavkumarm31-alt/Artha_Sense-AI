"use client";

import { CPIChart, GDPChart, IIPChart, WPIChart } from "@/components/charts";
import { type Column, DataTable } from "@/components/data/data-table";
import { EmptyState } from "@/components/data/empty-state";
import { SourceBadge } from "@/components/data/source-badge";
import { useIndicatorData } from "@/components/providers/indicator-data-provider";
import { ChartSkeleton } from "@/components/skeletons";
import type { CPIDataPoint, GDPDataPoint, IIPDataPoint, WPIDataPoint } from "@/lib/types";
import { formatIndianNumber } from "@/lib/utils";
import { notFound } from "next/navigation";
import { use } from "react";

interface IndicatorPageProps {
  params: Promise<{ indicator: string }>;
}

const INDICATOR_DETAILS: Record<
  string,
  {
    title: string;
    subtitle: string;
    frequency: string;
    baseYear: string;
    source: string;
    inflationSource?: string;
  }
> = {
  gdp: {
    title: "Gross Domestic Product (GDP)",
    subtitle:
      "Quarterly real GDP growth rate and sectoral Gross Value Added (GVA) breakdown at constant 2011-12 prices.",
    frequency: "Quarterly (Q1 = Apr–Jun)",
    baseYear: "2011-12",
    source: "MoSPI National Accounts Division (NAD)",
  },
  cpi: {
    title: "Consumer Price Index (CPI)",
    subtitle:
      "Monthly retail inflation measured by the Consumer Price Index (Combined) against the RBI 4% ± 2% target band.",
    frequency: "Monthly",
    baseYear: "2024=100 (Official Revision)",
    source: "MoSPI Price Statistics Division (PSD)",
  },
  wpi: {
    title: "Wholesale Price Index (WPI)",
    subtitle:
      "Monthly wholesale price inflation across All Commodities, Primary Articles, Fuel & Power, and Manufactured Products.",
    frequency: "Monthly",
    baseYear: "2022-23=100",
    source: "Office of the Economic Adviser, Ministry of Commerce & Industry",
  },
  iip: {
    title: "Index of Industrial Production (IIP)",
    subtitle:
      "Monthly volume index tracking industrial performance across Mining, Manufacturing, and Electricity sectors.",
    frequency: "Monthly",
    baseYear: "2011-12=100",
    source: "MoSPI Industrial Statistics Wing (ISW)",
  },
};

export default function IndicatorDetailPage({ params }: IndicatorPageProps) {
  const resolvedParams = use(params);
  const indKey = resolvedParams.indicator.toLowerCase();

  if (!["gdp", "cpi", "wpi", "iip"].includes(indKey)) {
    notFound();
  }

  const { data, loading } = useIndicatorData();
  const info = INDICATOR_DETAILS[indKey];

  return (
    <div className="space-y-6">
      {/* Header & Methodology Overview */}
      <div className="rounded border border-border bg-surface-1 p-5 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-fg tracking-tight">{info.title}</h1>
              {indKey === "cpi" && <SourceBadge source="official" />}
              {indKey === "wpi" && <SourceBadge source="calculated" />}
            </div>
            <p className="text-xs text-fg-muted mt-0.5">{info.subtitle}</p>
          </div>
        </div>

        {/* Methodology Notes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
          <div className="p-2.5 rounded bg-surface-2 border border-border">
            <span className="text-2xs text-fg-subtle uppercase block">Frequency</span>
            <span className="font-semibold text-fg">{info.frequency}</span>
          </div>
          <div className="p-2.5 rounded bg-surface-2 border border-border">
            <span className="text-2xs text-fg-subtle uppercase block">Base Year</span>
            <span className="font-semibold text-fg">{info.baseYear}</span>
          </div>
          <div className="p-2.5 rounded bg-surface-2 border border-border">
            <span className="text-2xs text-fg-subtle uppercase block">Reporting Authority</span>
            <span className="font-semibold text-fg truncate block">{info.source}</span>
          </div>
        </div>
      </div>

      {/* Main Chart */}
      <section>
        {loading ? (
          <ChartSkeleton />
        ) : indKey === "gdp" && data.gdp ? (
          <GDPChart data={data.gdp} />
        ) : indKey === "cpi" && data.cpi ? (
          <CPIChart data={data.cpi} />
        ) : indKey === "wpi" && data.wpi ? (
          <WPIChart data={data.wpi} />
        ) : indKey === "iip" && data.iip ? (
          <IIPChart data={data.iip} />
        ) : (
          <EmptyState
            title={`${info.title} observations unavailable`}
            description="No saved records for this series. Check synchronization status in top bar."
          />
        )}
      </section>

      {/* Observations Data Table */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-fg">Historical Observations Series</h2>
        {indKey === "gdp" && data.gdp && (
          <DataTable<GDPDataPoint>
            data={[...data.gdp].reverse()}
            keyExtractor={(item) => `${item.year}-${item.quarter}`}
            columns={[
              { key: "period", header: "Period", accessor: (d) => d.period },
              {
                key: "growth",
                header: "GDP Growth (%)",
                accessor: (d) => d.gdpGrowth,
                align: "right",
              },
              {
                key: "agri",
                header: "Agri GVA (%)",
                accessor: (d) => d.gvaAgriculture,
                align: "right",
              },
              {
                key: "ind",
                header: "Industry GVA (%)",
                accessor: (d) => d.gvaIndustry,
                align: "right",
              },
              {
                key: "serv",
                header: "Services GVA (%)",
                accessor: (d) => d.gvaServices,
                align: "right",
              },
              {
                key: "status",
                header: "Estimate",
                accessor: (d) => d.estimateStatus || "Provisional",
              },
            ]}
          />
        )}

        {indKey === "cpi" && data.cpi && (
          <DataTable<CPIDataPoint>
            data={[...data.cpi].reverse()}
            keyExtractor={(item) => `${item.year}-${item.month}`}
            columns={[
              { key: "period", header: "Period", accessor: (d) => d.period },
              {
                key: "index",
                header: "CPI General Index",
                accessor: (d) => formatIndianNumber(d.cpiGeneral, 2),
                align: "right",
              },
              {
                key: "inflation",
                header: "Inflation Rate (%)",
                accessor: (d) => formatIndianNumber(d.inflationRate, 2),
                align: "right",
              },
              {
                key: "source",
                header: "Calculation Source",
                accessor: (d) => d.inflationSource || "Official",
              },
            ]}
          />
        )}

        {indKey === "wpi" && data.wpi && (
          <DataTable<WPIDataPoint>
            data={[...data.wpi].reverse()}
            keyExtractor={(item) => `${item.year}-${item.month}`}
            columns={[
              { key: "period", header: "Period", accessor: (d) => d.period },
              {
                key: "index",
                header: "WPI All Index",
                accessor: (d) => formatIndianNumber(d.wpiAll, 2),
                align: "right",
              },
              {
                key: "inflation",
                header: "YoY Inflation (%)",
                accessor: (d) => formatIndianNumber(d.wpiInflation, 2),
                align: "right",
              },
            ]}
          />
        )}

        {indKey === "iip" && data.iip && (
          <DataTable<IIPDataPoint>
            data={[...data.iip].reverse()}
            keyExtractor={(item) => `${item.year}-${item.month}`}
            columns={[
              { key: "period", header: "Period", accessor: (d) => d.period },
              {
                key: "growth",
                header: "IIP Growth Rate (%)",
                accessor: (d) => formatIndianNumber(d.growthRate, 2),
                align: "right",
              },
              {
                key: "general",
                header: "General Index",
                accessor: (d) => formatIndianNumber(d.iipGeneral, 2),
                align: "right",
              },
              {
                key: "mfg",
                header: "Manufacturing",
                accessor: (d) => formatIndianNumber(d.iipManufacturing, 2),
                align: "right",
              },
              {
                key: "mining",
                header: "Mining",
                accessor: (d) => formatIndianNumber(d.iipMining, 2),
                align: "right",
              },
              {
                key: "elec",
                header: "Electricity",
                accessor: (d) => formatIndianNumber(d.iipElectricity, 2),
                align: "right",
              },
            ]}
          />
        )}
      </section>
    </div>
  );
}
