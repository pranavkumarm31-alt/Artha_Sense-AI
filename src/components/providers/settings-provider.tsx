"use client";

import { type ReactNode, createContext, useContext, useEffect, useState } from "react";

export type Density = "comfortable" | "compact";

interface SettingsContextType {
  density: Density;
  setDensity: (density: Density) => void;
  reducedMotion: boolean;
  setReducedMotion: (reduced: boolean) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
}

const SettingsContext = createContext<SettingsContextType>({
  density: "comfortable",
  setDensity: () => {},
  reducedMotion: false,
  setReducedMotion: () => {},
  sidebarCollapsed: false,
  setSidebarCollapsed: () => {},
  toggleSidebar: () => {},
});

const SETTINGS_KEY = "artha-sense-client-settings-v1";

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [density, setDensityState] = useState<Density>("comfortable");
  const [reducedMotion, setReducedMotionState] = useState<boolean>(false);
  const [sidebarCollapsed, setSidebarCollapsedState] = useState<boolean>(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.density === "comfortable" || parsed.density === "compact") {
          setDensityState(parsed.density);
          document.documentElement.setAttribute("data-density", parsed.density);
        }
        if (typeof parsed.reducedMotion === "boolean") {
          setReducedMotionState(parsed.reducedMotion);
        }
        if (typeof parsed.sidebarCollapsed === "boolean") {
          setSidebarCollapsedState(parsed.sidebarCollapsed);
        }
      }
    } catch {
      // Ignore
    }
  }, []);

  const saveSettings = (partial: {
    density?: Density;
    reducedMotion?: boolean;
    sidebarCollapsed?: boolean;
  }) => {
    try {
      const existing = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}");
      const next = { ...existing, ...partial };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const setDensity = (newDensity: Density) => {
    setDensityState(newDensity);
    document.documentElement.setAttribute("data-density", newDensity);
    saveSettings({ density: newDensity });
  };

  const setReducedMotion = (reduced: boolean) => {
    setReducedMotionState(reduced);
    saveSettings({ reducedMotion: reduced });
  };

  const setSidebarCollapsed = (collapsed: boolean) => {
    setSidebarCollapsedState(collapsed);
    saveSettings({ sidebarCollapsed: collapsed });
  };

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  return (
    <SettingsContext.Provider
      value={{
        density,
        setDensity,
        reducedMotion,
        setReducedMotion,
        sidebarCollapsed,
        setSidebarCollapsed,
        toggleSidebar,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
