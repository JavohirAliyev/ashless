"use client";

import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
} from "react";
import { DEFAULT_PROFILE, type Profile } from "./health";

export type CravingLog = { t: number; intensity: number; trigger: string; survived: boolean };

export type AppState = {
  profile: Profile;
  onboarded: boolean;
  cravings: CravingLog[];
  breathSessions: number;
  quizScore: number | null;
  badges: string[];
};

const KEY = "ashless.state.v1";

const INITIAL: AppState = {
  profile: DEFAULT_PROFILE,
  onboarded: false,
  cravings: [],
  breathSessions: 0,
  quizScore: null,
  badges: [],
};

type Ctx = {
  state: AppState;
  hydrated: boolean;
  setProfile: (p: Partial<Profile>) => void;
  completeOnboarding: (p: Profile) => void;
  logCraving: (c: CravingLog) => void;
  addBreathSession: () => void;
  setQuizScore: (n: number) => void;
  award: (badge: string) => void;
  reset: () => void;
};

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(INITIAL);
  const [hydrated, setHydrated] = useState(false);
  const loaded = useRef(false);

  // Deliberately a post-mount read: pulling localStorage into the initial state instead
  // would make the server HTML and the first client render disagree.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- see note above
      if (raw) setState({ ...INITIAL, ...JSON.parse(raw) });
    } catch {}
    loaded.current = true;
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  }, [state]);

  const setProfile = useCallback((p: Partial<Profile>) => {
    setState((s) => ({ ...s, profile: { ...s.profile, ...p } }));
  }, []);

  const completeOnboarding = useCallback((p: Profile) => {
    setState((s) => ({ ...s, profile: p, onboarded: true, badges: [...new Set([...s.badges, "first-step"])] }));
  }, []);

  const logCraving = useCallback((c: CravingLog) => {
    setState((s) => {
      const cravings = [c, ...s.cravings].slice(0, 200);
      const badges = new Set(s.badges);
      if (c.survived) badges.add("craving-slayer");
      if (cravings.filter((x) => x.survived).length >= 5) badges.add("five-down");
      return { ...s, cravings, badges: [...badges] };
    });
  }, []);

  const addBreathSession = useCallback(() => {
    setState((s) => {
      const n = s.breathSessions + 1;
      const badges = new Set(s.badges);
      badges.add("first-breath");
      if (n >= 5) badges.add("deep-diver");
      return { ...s, breathSessions: n, badges: [...badges] };
    });
  }, []);

  const setQuizScore = useCallback((n: number) => {
    setState((s) => ({ ...s, quizScore: n, badges: [...new Set([...s.badges, "know-thyself"])] }));
  }, []);

  const award = useCallback((badge: string) => {
    setState((s) => (s.badges.includes(badge) ? s : { ...s, badges: [...s.badges, badge] }));
  }, []);

  const reset = useCallback(() => {
    setState({ ...INITIAL, profile: { ...DEFAULT_PROFILE, quitDate: new Date().toISOString() } });
  }, []);

  const value = useMemo(
    () => ({ state, hydrated, setProfile, completeOnboarding, logCraving, addBreathSession, setQuizScore, award, reset }),
    [state, hydrated, setProfile, completeOnboarding, logCraving, addBreathSession, setQuizScore, award, reset],
  );

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore must be used inside <StoreProvider>");
  return c;
}

/**
 * Re-renders every `ms` so live counters tick. Starts at 0 rather than Date.now() so the
 * server render and the first client render agree — the real clock arrives after mount.
 */
export function useTick(ms = 1000) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- deliberate: see above
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}
