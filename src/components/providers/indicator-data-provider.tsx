"use client";

import {
  formatFiscalQuarter,
  formatMonthlyObservation,
  getFiscalYear,
  getMonthIndex,
  isFiscalQuarter,
  isFiscalYear,
} from "@/lib/date-utils";
import { buildSummaryStats } from "@/lib/summary-stats";
import type {
  APIResponse,
  CPIDataPoint,
  DatasetStatus,
  GDPDataPoint,
  IIPDataPoint,
  SummaryStats,
  WPIDataPoint,
} from "@/lib/types";
import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export interface DashboardData {
  gdp: GDPDataPoint[] | null;
  cpi: CPIDataPoint[] | null;
  wpi: WPIDataPoint[] | null;
  iip: IIPDataPoint[] | null;
  summary: SummaryStats | null;
}

export type DashboardDataset = keyof DashboardData;
export type IndicatorDataset = Exclude<DashboardDataset, "summary">;

export interface DatasetFetch<T> {
  data: T | null;
  status: DatasetStatus;
  lastSuccessfulFetch: string | null;
  error?: string;
}

export interface StoredDashboard {
  data: DashboardData;
  lastSuccessfulFetches: Partial<Record<IndicatorDataset, string>>;
  refreshIntervalMinutes: number;
}

export const STORAGE_KEY = "artha-sense-mospi-dashboard-v3";
export const REFRESH_INTERVALS = [15, 60, 360] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isNumberOrNull(value: unknown): value is number | null {
  return value === null || (typeof value === "number" && Number.isFinite(value));
}

export function isDatasetPayload(key: "gdp", value: unknown): value is GDPDataPoint[];
export function isDatasetPayload(key: "cpi", value: unknown): value is CPIDataPoint[];
export function isDatasetPayload(key: "wpi", value: unknown): value is WPIDataPoint[];
export function isDatasetPayload(key: "iip", value: unknown): value is IIPDataPoint[];
export function isDatasetPayload(key: "summary", value: unknown): value is SummaryStats;
export function isDatasetPayload(key: DashboardDataset, value: unknown): boolean;
export function isDatasetPayload(key: DashboardDataset, value: unknown): boolean {
  if (key === "summary") {
    if (!isRecord(value)) return false;
    return ["gdpGrowth", "cpiInflation", "wpiInflation", "iipGrowth"].every((indicator) => {
      const item = value[indicator];
      return (
        isRecord(item) &&
        isNumberOrNull(item.value) &&
        typeof item.trend === "string" &&
        typeof (item.quarter ?? item.month) === "string"
      );
    });
  }

  if (!Array.isArray(value)) return false;
  const requiredPeriodKey = key === "gdp" ? "quarter" : "month";
  const valueKeys: Record<Exclude<DashboardDataset, "summary">, string[]> = {
    gdp: ["gdpGrowth", "gvaAgriculture", "gvaIndustry", "gvaServices", "gdpNominal"],
    cpi: ["cpiGeneral", "inflationRate"],
    wpi: ["wpiAll", "wpiInflation"],
    iip: ["iipGeneral", "growthRate"],
  };

  return value.every((row) => {
    if (
      !isRecord(row) ||
      typeof row[requiredPeriodKey] !== "string" ||
      typeof row.year !== "string" ||
      typeof row.period !== "string" ||
      (key !== "gdp" &&
        (typeof row.month !== "string" ||
          !/^\d{4}$/.test(row.year) ||
          getMonthIndex(row.month) < 0 ||
          typeof row.fiscalYear !== "string" ||
          getFiscalYear(row.year, row.month) !== row.fiscalYear ||
          formatMonthlyObservation(row.month, row.year) !== row.period)) ||
      (key === "gdp" &&
        (!isFiscalYear(row.year) ||
          !isFiscalQuarter(String(row.quarter)) ||
          formatFiscalQuarter(String(row.quarter), row.year) !== row.period ||
          (row.estimateStatus !== null && typeof row.estimateStatus !== "string"))) ||
      (key === "cpi" &&
        row.inflationSource !== "official" &&
        row.inflationSource !== "calculated" &&
        row.inflationSource !== null) ||
      (key === "wpi" &&
        row.wpiInflationSource !== "calculated" &&
        row.wpiInflationSource !== null) ||
      !valueKeys[key].every((field) => isNumberOrNull(row[field]))
    ) {
      return false;
    }

    return true;
  });
}

function offlineResult<T>(): DatasetFetch<T> {
  return {
    data: null,
    status: "OFFLINE",
    lastSuccessfulFetch: null,
    error: "Request failed; showing the latest saved observations when available.",
  };
}

async function fetchDataset<T>(
  endpoint: string,
  key: DashboardDataset,
  refresh: boolean
): Promise<DatasetFetch<T>> {
  try {
    const url = refresh ? `${endpoint}?refresh=true` : endpoint;
    const res = await fetch(url, { cache: "no-store" });
    const json: APIResponse<T> = await res.json();
    if (
      !isRecord(json) ||
      !["LIVE", "STALE", "UPDATING", "OFFLINE"].includes(String(json.status)) ||
      (json.data !== null && !isDatasetPayload(key, json.data))
    ) {
      console.error(`Invalid ${key.toUpperCase()} API response schema.`);
      return {
        ...offlineResult<T>(),
        error: `Invalid ${key.toUpperCase()} API response schema.`,
      };
    }

    return {
      data: json.data ?? null,
      status: json.status,
      lastSuccessfulFetch:
        typeof json.lastSuccessfulFetch === "string" ? json.lastSuccessfulFetch : null,
      ...(typeof json.error === "string" ? { error: json.error } : {}),
    };
  } catch (error) {
    console.warn(`${key.toUpperCase()} request failed:`, error);
    return offlineResult<T>();
  }
}

function getStoredDashboard(): StoredDashboard | null {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!isRecord(stored) || !isRecord(stored.data)) return null;
    const storedData = stored.data;

    const indicatorKeys: IndicatorDataset[] = ["gdp", "cpi", "wpi", "iip"];
    const data: DashboardData = {
      gdp: isDatasetPayload("gdp", storedData.gdp) ? storedData.gdp : null,
      cpi: isDatasetPayload("cpi", storedData.cpi) ? storedData.cpi : null,
      wpi: isDatasetPayload("wpi", storedData.wpi) ? storedData.wpi : null,
      iip: isDatasetPayload("iip", storedData.iip) ? storedData.iip : null,
      summary: isDatasetPayload("summary", storedData.summary) ? storedData.summary : null,
    };
    const lastSuccessfulFetches = isRecord(stored.lastSuccessfulFetches)
      ? Object.fromEntries(
          Object.entries(stored.lastSuccessfulFetches).filter(
            ([key, value]) =>
              indicatorKeys.includes(key as IndicatorDataset) && typeof value === "string"
          )
        )
      : {};
    const interval = Number(stored.refreshIntervalMinutes);

    return {
      data,
      lastSuccessfulFetches,
      refreshIntervalMinutes: (REFRESH_INTERVALS as readonly number[]).includes(interval)
        ? interval
        : 60,
    };
  } catch (error) {
    console.warn("Could not restore the saved official-data snapshot:", error);
    return null;
  }
}

export interface IndicatorDataContextType {
  data: DashboardData;
  loading: boolean;
  refreshing: boolean;
  status: DatasetStatus;
  lastSuccessfulFetch: string | null;
  datasetWarnings: string[];
  refreshIntervalMinutes: number;
  setRefreshIntervalMinutes: (interval: number) => void;
  loadData: (force?: boolean) => Promise<void>;
  pythonServiceHealthy: boolean | null;
}

const IndicatorDataContext = createContext<IndicatorDataContextType>({
  data: { gdp: null, cpi: null, wpi: null, iip: null, summary: null },
  loading: true,
  refreshing: true,
  status: "UPDATING",
  lastSuccessfulFetch: null,
  datasetWarnings: [],
  refreshIntervalMinutes: 60,
  setRefreshIntervalMinutes: () => {},
  loadData: async () => {},
  pythonServiceHealthy: null,
});

export function IndicatorDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<DashboardData>({
    gdp: null,
    cpi: null,
    wpi: null,
    iip: null,
    summary: null,
  });
  const dataRef = useRef(data);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(true);
  const [status, setStatus] = useState<DatasetStatus>("UPDATING");
  const [lastSuccessfulFetch, setLastSuccessfulFetch] = useState<string | null>(null);
  const [datasetWarnings, setDatasetWarnings] = useState<string[]>([]);
  const [refreshIntervalMinutes, setRefreshIntervalMinutes] = useState(60);
  const [pythonServiceHealthy, setPythonServiceHealthy] = useState<boolean | null>(null);
  const refreshIntervalRef = useRef(refreshIntervalMinutes);
  refreshIntervalRef.current = refreshIntervalMinutes;
  const lastSuccessfulFetchesRef = useRef<Partial<Record<IndicatorDataset, string>>>({});
  const requestRef = useRef<Promise<void> | null>(null);

  const checkPythonHealth = useCallback(async () => {
    try {
      const res = await fetch("/api/forecasts?indicator=gdp_real_growth&limit=1", {
        cache: "no-store",
      });
      setPythonServiceHealthy(res.status !== 503);
    } catch {
      setPythonServiceHealthy(false);
    }
  }, []);

  const loadData = useCallback(
    (force = true): Promise<void> => {
      if (requestRef.current) return requestRef.current;

      const operation = (async () => {
        const hasExistingData = Object.values(dataRef.current).some((value) => value !== null);
        setLoading(!hasExistingData);
        setRefreshing(true);
        setStatus("UPDATING");

        const [gdp, cpi, wpi, iip] = await Promise.all([
          fetchDataset<GDPDataPoint[]>("/api/gdp", "gdp", force),
          fetchDataset<CPIDataPoint[]>("/api/cpi", "cpi", force),
          fetchDataset<WPIDataPoint[]>("/api/wpi", "wpi", force),
          fetchDataset<IIPDataPoint[]>("/api/iip", "iip", force),
        ]);
        const results: Array<[IndicatorDataset, DatasetFetch<unknown>]> = [
          ["gdp", gdp],
          ["cpi", cpi],
          ["wpi", wpi],
          ["iip", iip],
        ];
        setDatasetWarnings(
          results.flatMap(([key, result]) =>
            result.error ? [`${key.toUpperCase()}: ${result.error}`] : []
          )
        );
        const indicatorData = {
          gdp: gdp.data ?? dataRef.current.gdp,
          cpi: cpi.data ?? dataRef.current.cpi,
          wpi: wpi.data ?? dataRef.current.wpi,
          iip: iip.data ?? dataRef.current.iip,
        };
        const hasIndicatorData = Object.values(indicatorData).some((value) => value !== null);
        const nextData: DashboardData = {
          ...indicatorData,
          summary: hasIndicatorData
            ? buildSummaryStats(
                indicatorData.gdp ?? [],
                indicatorData.cpi ?? [],
                indicatorData.wpi ?? [],
                indicatorData.iip ?? []
              )
            : null,
        };
        const nextFetchTimes = { ...lastSuccessfulFetchesRef.current };
        for (const [key, result] of results) {
          if (result.lastSuccessfulFetch) nextFetchTimes[key] = result.lastSuccessfulFetch;
        }

        dataRef.current = nextData;
        lastSuccessfulFetchesRef.current = nextFetchTimes;
        setData(nextData);
        setLoading(false);

        const fullyFresh = results.every(
          ([, result]) => result.status === "LIVE" && result.data !== null
        );
        const hasUsableData = Object.values(nextData).some((value) => value !== null);
        setStatus(fullyFresh ? "LIVE" : hasUsableData ? "STALE" : "OFFLINE");

        const usableFetchTimes = Object.entries(nextFetchTimes)
          .filter(([key]) => nextData[key as IndicatorDataset] !== null)
          .map(([, timestamp]) => Date.parse(timestamp))
          .filter(Number.isFinite);
        const latestCommonFetch =
          usableFetchTimes.length > 0
            ? new Date(Math.min(...usableFetchTimes)).toISOString()
            : null;
        setLastSuccessfulFetch(latestCommonFetch);

        try {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
              data: nextData,
              lastSuccessfulFetches: nextFetchTimes,
              refreshIntervalMinutes: refreshIntervalRef.current,
            } satisfies StoredDashboard)
          );
        } catch (error) {
          console.warn("Could not save the official-data snapshot:", error);
        }

        void checkPythonHealth();
      })().finally(() => {
        setRefreshing(false);
        requestRef.current = null;
      });

      requestRef.current = operation;
      return operation;
    },
    [checkPythonHealth]
  );

  useEffect(() => {
    const stored = getStoredDashboard();
    if (stored) {
      dataRef.current = stored.data;
      lastSuccessfulFetchesRef.current = stored.lastSuccessfulFetches;
      setData(stored.data);
      setRefreshIntervalMinutes(stored.refreshIntervalMinutes);
      const previousFetches = Object.values(stored.lastSuccessfulFetches)
        .map((timestamp) => Date.parse(timestamp))
        .filter(Number.isFinite);
      setLastSuccessfulFetch(
        previousFetches.length > 0 ? new Date(Math.min(...previousFetches)).toISOString() : null
      );
      setStatus(Object.values(stored.data).some((value) => value !== null) ? "STALE" : "OFFLINE");
      setLoading(false);
    }

    void loadData(true);
    void checkPythonHealth();
  }, [loadData, checkPythonHealth]);

  useEffect(() => {
    const intervalId = window.setInterval(
      () => void loadData(true),
      refreshIntervalMinutes * 60 * 1000
    );
    return () => window.clearInterval(intervalId);
  }, [loadData, refreshIntervalMinutes]);

  return (
    <IndicatorDataContext.Provider
      value={{
        data,
        loading,
        refreshing,
        status,
        lastSuccessfulFetch,
        datasetWarnings,
        refreshIntervalMinutes,
        setRefreshIntervalMinutes,
        loadData,
        pythonServiceHealthy,
      }}
    >
      {children}
    </IndicatorDataContext.Provider>
  );
}

export function useIndicatorData() {
  return useContext(IndicatorDataContext);
}
