import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const KEY = "alu.experience";

export const EXPERIENCE_LEVELS = ["new", "some", "pro"];

const ExperienceContext = createContext(null);

export function ExperienceProvider({ children }) {
  const [level, setLevelState] = useState(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(KEY);
      if (stored) setLevelState(stored);
    } catch {
      // storage unavailable: stay on the default
    }
    setIsReady(true);
  }, []);

  const setLevel = useCallback((next) => {
    try {
      window.localStorage.setItem(KEY, next);
    } catch {
      // storage unavailable: the choice still applies for this session
    }
    setLevelState(next);
  }, []);

  const value = useMemo(() => ({ level, setLevel, isReady }), [level, setLevel, isReady]);
  return <ExperienceContext.Provider value={value}>{children}</ExperienceContext.Provider>;
}

export function useExperience() {
  const ctx = useContext(ExperienceContext);
  if (!ctx) throw new Error("useExperience must be used inside ExperienceProvider");
  return ctx;
}