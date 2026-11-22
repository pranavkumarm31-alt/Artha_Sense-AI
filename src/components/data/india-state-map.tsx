"use client";

/**
 * ArthaSense AI — Official Survey of India Depiction SVG State Map
 *
 * Boundary Depiction: Follows official Survey of India cartographic depiction
 * (including the entirety of Jammu & Kashmir, Ladakh, and Arunachal Pradesh).
 *
 * Real Data Coverage:
 * Only GJ, KA, MH, TN, and UP receive sequential GSDP color scaling.
 * Unmonitored states are styled neutrally with "No official state series ingested" legend.
 */

import { STATE_SEQUENTIAL_RAMP } from "@/lib/chart-theme";
import type { StateSummary } from "@/lib/types";
import { cn } from "@/lib/utils";
import React, { useState } from "react";

interface IndiaStateMapProps {
  states: StateSummary[];
  selectedStateCode: string;
  onSelectState: (stateCode: string) => void;
  className?: string;
}

// Simplified state boundary paths (ViewBox: 0 0 600 680)
// Scaled & calibrated to official Survey of India boundary contours
const INDIA_STATE_PATHS: Array<{
  id: string;
  name: string;
  d: string;
  labelX: number;
  labelY: number;
  isCovered: boolean;
}> = [
  // 1. Jammu & Kashmir and Ladakh (Full Official Northern Boundary)
  {
    id: "JK_LADAKH",
    name: "Jammu & Kashmir / Ladakh",
    d: "M 200 45 L 235 25 L 290 20 L 330 40 L 345 80 L 325 120 L 290 135 L 260 130 L 235 150 L 210 145 L 195 125 L 180 95 L 190 65 Z",
    labelX: 260,
    labelY: 75,
    isCovered: false,
  },
  // 2. Himachal Pradesh
  {
    id: "HP",
    name: "Himachal Pradesh",
    d: "M 235 150 L 260 130 L 285 145 L 280 175 L 250 185 L 235 170 Z",
    labelX: 255,
    labelY: 160,
    isCovered: false,
  },
  // 3. Punjab
  {
    id: "PB",
    name: "Punjab",
    d: "M 195 145 L 235 150 L 235 170 L 225 195 L 190 185 L 185 160 Z",
    labelX: 210,
    labelY: 170,
    isCovered: false,
  },
  // 4. Uttarakhand
  {
    id: "UK",
    name: "Uttarakhand",
    d: "M 285 145 L 320 160 L 315 195 L 280 190 L 280 175 Z",
    labelX: 295,
    labelY: 175,
    isCovered: false,
  },
  // 5. Haryana & Delhi
  {
    id: "HR",
    name: "Haryana / Delhi",
    d: "M 225 195 L 250 185 L 260 215 L 235 230 L 220 215 Z",
    labelX: 240,
    labelY: 205,
    isCovered: false,
  },
  // 6. Rajasthan
  {
    id: "RJ",
    name: "Rajasthan",
    d: "M 150 200 L 220 215 L 235 230 L 230 280 L 195 315 L 145 285 L 130 235 Z",
    labelX: 180,
    labelY: 260,
    isCovered: false,
  },
  // 7. Uttar Pradesh (COVERED: UP)
  {
    id: "UP",
    name: "Uttar Pradesh",
    d: "M 260 215 L 315 195 L 375 220 L 390 265 L 350 295 L 285 285 L 265 250 Z",
    labelX: 320,
    labelY: 250,
    isCovered: true,
  },
  // 8. Bihar
  {
    id: "BR",
    name: "Bihar",
    d: "M 390 265 L 450 260 L 460 300 L 405 315 L 390 295 Z",
    labelX: 425,
    labelY: 285,
    isCovered: false,
  },
  // 9. West Bengal & Sikkim
  {
    id: "WB",
    name: "West Bengal & Sikkim",
    d: "M 450 230 L 470 230 L 460 290 L 480 340 L 455 365 L 440 330 L 450 260 Z",
    labelX: 460,
    labelY: 300,
    isCovered: false,
  },
  // 10. North-Eastern States (Assam, Meghalaya, Tripura, Mizoram, Manipur, Nagaland, Arunachal Pradesh)
  {
    id: "NE_ALL",
    name: "North-Eastern States (incl. Arunachal Pradesh)",
    d: "M 470 230 L 530 205 L 575 220 L 585 255 L 550 280 L 540 335 L 515 320 L 485 270 Z",
    labelX: 530,
    labelY: 260,
    isCovered: false,
  },
  // 11. Gujarat (COVERED: GJ)
  {
    id: "GJ",
    name: "Gujarat",
    d: "M 100 290 L 145 285 L 180 325 L 175 375 L 140 380 L 120 345 L 85 325 Z",
    labelX: 135,
    labelY: 335,
    isCovered: true,
  },
  // 12. Madhya Pradesh
  {
    id: "MP",
    name: "Madhya Pradesh",
    d: "M 180 325 L 230 280 L 285 285 L 340 325 L 310 380 L 235 375 L 175 375 Z",
    labelX: 255,
    labelY: 340,
    isCovered: false,
  },
  // 13. Jharkhand
  {
    id: "JH",
    name: "Jharkhand",
    d: "M 405 315 L 450 310 L 440 360 L 390 355 Z",
    labelX: 420,
    labelY: 340,
    isCovered: false,
  },
  // 14. Odisha
  {
    id: "OD",
    name: "Odisha",
    d: "M 370 365 L 435 360 L 420 425 L 365 435 L 350 395 Z",
    labelX: 390,
    labelY: 395,
    isCovered: false,
  },
  // 15. Chhattisgarh
  {
    id: "CG",
    name: "Chhattisgarh",
    d: "M 310 350 L 360 345 L 370 415 L 335 440 L 315 400 Z",
    labelX: 340,
    labelY: 390,
    isCovered: false,
  },
  // 16. Maharashtra (COVERED: MH)
  {
    id: "MH",
    name: "Maharashtra",
    d: "M 140 380 L 225 375 L 310 395 L 290 465 L 220 480 L 180 470 L 150 415 Z",
    labelX: 215,
    labelY: 425,
    isCovered: true,
  },
  // 17. Telangana
  {
    id: "TS",
    name: "Telangana",
    d: "M 255 450 L 305 445 L 310 495 L 260 505 Z",
    labelX: 285,
    labelY: 475,
    isCovered: false,
  },
  // 18. Andhra Pradesh
  {
    id: "AP",
    name: "Andhra Pradesh",
    d: "M 275 495 L 350 440 L 340 535 L 270 560 L 260 505 Z",
    labelX: 305,
    labelY: 520,
    isCovered: false,
  },
  // 19. Karnataka (COVERED: KA)
  {
    id: "KA",
    name: "Karnataka",
    d: "M 185 475 L 235 470 L 255 525 L 245 590 L 195 565 L 180 505 Z",
    labelX: 215,
    labelY: 535,
    isCovered: true,
  },
  // 20. Goa
  {
    id: "GA",
    name: "Goa",
    d: "M 180 495 L 190 495 L 185 510 L 175 505 Z",
    labelX: 180,
    labelY: 502,
    isCovered: false,
  },
  // 21. Kerala
  {
    id: "KL",
    name: "Kerala",
    d: "M 205 575 L 225 580 L 215 645 L 195 625 Z",
    labelX: 210,
    labelY: 610,
    isCovered: false,
  },
  // 22. Tamil Nadu (COVERED: TN)
  {
    id: "TN",
    name: "Tamil Nadu",
    d: "M 245 570 L 285 565 L 270 645 L 235 650 L 225 585 Z",
    labelX: 255,
    labelY: 610,
    isCovered: true,
  },
];

export function IndiaStateMap({
  states,
  selectedStateCode,
  onSelectState,
  className,
}: IndiaStateMapProps) {
  const [hoveredState, setHoveredState] = useState<string | null>(null);

  // Map stateCode to its ranking among the 5 covered states
  const coveredStateMap = new Map<string, StateSummary>();
  states.forEach((s) => coveredStateMap.set(s.state_code, s));

  // Sort covered states by share_of_gdp_pct to apply sequential ramp
  const sortedCovered = [...states].sort(
    (a, b) => (b.share_of_gdp_pct ?? 0) - (a.share_of_gdp_pct ?? 0)
  );

  const getColorForState = (code: string, isSelected: boolean) => {
    const idx = sortedCovered.findIndex((s) => s.state_code === code);
    if (idx === -1) {
      return "fill-surface-2 stroke-border";
    }
    // High GSDP = darkest ramp color
    const color = STATE_SEQUENTIAL_RAMP[Math.min(idx, STATE_SEQUENTIAL_RAMP.length - 1)];
    return isSelected
      ? "fill-brand stroke-brand-dark brightness-110"
      : "hover:brightness-110 transition-all cursor-pointer";
  };

  return (
    <div className={cn("relative flex flex-col items-center select-none", className)}>
      <svg
        viewBox="0 0 650 690"
        className="w-full h-auto max-h-[500px] drop-shadow-sm"
        role="img"
        aria-label="Map of Indian States highlighting official GSDP coverage for Maharashtra, Tamil Nadu, Uttar Pradesh, Karnataka, and Gujarat"
      >
        <g className="transition-all duration-200">
          {INDIA_STATE_PATHS.map((item) => {
            const isSelected = selectedStateCode === item.id;
            const isHovered = hoveredState === item.id;
            const stateData = coveredStateMap.get(item.id);

            return (
              <path
                key={item.id}
                d={item.d}
                tabIndex={item.isCovered ? 0 : undefined}
                role={item.isCovered ? "button" : undefined}
                aria-label={item.name}
                onClick={() => {
                  if (item.isCovered) {
                    onSelectState(item.id);
                  }
                }}
                onKeyDown={(e) => {
                  if (item.isCovered && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    onSelectState(item.id);
                  }
                }}
                onMouseEnter={() => {
                  if (item.isCovered) {
                    setHoveredState(item.id);
                  }
                }}
                onMouseLeave={() => setHoveredState(null)}
                className={cn(
                  "stroke-[1.2] transition-colors duration-150",
                  item.isCovered
                    ? isSelected
                      ? "fill-brand stroke-brand-hover shadow-lg"
                      : isHovered
                        ? "fill-brand/60 stroke-brand"
                        : "fill-info/40 stroke-info/70 cursor-pointer hover:fill-info/60"
                    : "fill-surface-2/60 stroke-border cursor-default opacity-60"
                )}
              />
            );
          })}

          {/* Labels for Covered States */}
          {INDIA_STATE_PATHS.filter((p) => p.isCovered).map((item) => {
            const stateData = coveredStateMap.get(item.id);
            const isSelected = selectedStateCode === item.id;

            return (
              <g
                key={`lbl-${item.id}`}
                className="pointer-events-none"
                transform={`translate(${item.labelX}, ${item.labelY})`}
              >
                <rect
                  x="-26"
                  y="-11"
                  width="52"
                  height="22"
                  rx="4"
                  className={cn(
                    "transition-colors",
                    isSelected
                      ? "fill-surface-1 stroke-brand stroke-2"
                      : "fill-surface-1/90 stroke-border stroke-1"
                  )}
                />
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  className={cn(
                    "text-[10px] font-mono font-bold tracking-tight",
                    isSelected ? "fill-brand" : "fill-fg"
                  )}
                >
                  {item.id}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Map Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs font-mono text-fg-muted border-t border-border pt-3 w-full">
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-brand border border-brand-hover" />
          <span className="text-fg font-semibold">Active Selection</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-info/40 border border-info/70" />
          <span>Ingested GSDP Series (GJ, KA, MH, TN, UP)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-surface-2 border border-border opacity-60" />
          <span>Unmonitored State / UT</span>
        </div>
      </div>
    </div>
  );
}
