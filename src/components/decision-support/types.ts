import type { ScenarioAssumptions, ScenarioType } from "@/lib/types";

export type DecisionSubTab =
  | "overview"
  | "trends"
  | "risks"
  | "predictive"
  | "sectors"
  | "states"
  | "insights"
  | "simulator";

export const DEFAULT_ASSUMPTIONS: ScenarioAssumptions = {
  gdp_growth_change: 0.0,
  cpi_inflation_change: 0.0,
  wpi_inflation_change: 0.0,
  iip_growth_change: 0.0,
  interest_rate_change: 0.0,
};

export const PRESETS: Record<ScenarioType, ScenarioAssumptions> = {
  baseline: { ...DEFAULT_ASSUMPTIONS },
  optimistic: {
    gdp_growth_change: 1.5,
    cpi_inflation_change: -0.8,
    wpi_inflation_change: -0.8,
    iip_growth_change: 1.5,
    interest_rate_change: -0.25,
  },
  pessimistic: {
    gdp_growth_change: -1.5,
    cpi_inflation_change: 1.5,
    wpi_inflation_change: 1.5,
    iip_growth_change: -1.5,
    interest_rate_change: 0.5,
  },
  custom: { ...DEFAULT_ASSUMPTIONS },
};

export const SUGGESTED_AI_QUESTIONS = [
  {
    title: "India's Current Macroeconomic Condition",
    query:
      "What is India's current economic condition based on the latest GDP, CPI, WPI, and IIP data?",
    badge: "Macro Overview",
    description:
      "Holistic evaluation of latest headline figures, growth resilience, and price stability.",
  },
  {
    title: "Consumer Inflation Pressure",
    query:
      "Why is consumer inflation increasing or staying elevated in India, and what are the main drivers?",
    badge: "Price Stability",
    description:
      "Detailed dissection of food indices, core inflation components, and fuel transmission.",
  },
  {
    title: "Industrial & Manufacturing Trajectory",
    query:
      "Is industrial growth slowing down according to the latest IIP releases and manufacturing trends?",
    badge: "Industrial Health",
    description:
      "Factory output, capital goods momentum, mining, and electricity generation cadence.",
  },
  {
    title: "Visible Macroeconomic Risks",
    query:
      "What are the major economic risks currently visible in India across inflation, growth, and sectors?",
    badge: "Risk Intelligence",
    description: "Empirical risks, statutory upper-band breaches, and CPI-WPI price divergence.",
  },
  {
    title: "Sectors Showing Economic Improvement",
    query:
      "Which Indian economic sectors show the strongest signs of improvement and acceleration?",
    badge: "Sector Outlook",
    description:
      "Comparative resilience between agriculture, manufacturing, services, and construction.",
  },
  {
    title: "GDP Trend Over Last Four Quarters",
    query:
      "How has India's GDP growth changed over the last four quarters, and what does the trend signify?",
    badge: "National Accounts",
    description:
      "Quarter-on-quarter and year-on-year growth trajectory, domestic consumption, and capex.",
  },
  {
    title: "WPI Movement & Cost-Push Implications",
    query:
      "What does the latest WPI movement indicate for producer costs and future consumer inflation?",
    badge: "Wholesale Prices",
    description: "Input commodity costs, wholesale price index trajectory, and margin pressures.",
  },
];
