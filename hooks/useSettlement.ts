"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  PHASE_DURATIONS,
  TOTAL_ANIMATION_MS,
  MAX_TIMEOUT_MS,
} from "@/lib/animation-config";
import {
  STABLECOIN_FEE_JPY,
  generateTxHash,
} from "@/lib/mock-data";

export type Phase = "idle" | "zoom" | "arc" | "landing" | "zoomIn" | "settled";

export interface SettlementState {
  phase: Phase;
  elapsed: number;
  arcProgress: number;
  zoomInProgress: number;
  fee: number;
  txHash: string;
  amountJpy: number;
  amountTwd: number;
  rate: number;
}

export interface UseSettlementReturn extends SettlementState {
  start: (amountJpy: number, amountTwd: number, rate: number) => void;
  reset: () => void;
}

const INITIAL_STATE: SettlementState = {
  phase: "idle",
  elapsed: 0,
  arcProgress: 0,
  zoomInProgress: 0,
  fee: STABLECOIN_FEE_JPY,
  txHash: "",
  amountJpy: 0,
  amountTwd: 0,
  rate: 0,
};

export function useSettlement(): UseSettlementReturn {
  const [state, setState] = useState<SettlementState>(INITIAL_STATE);
  const startTimeRef = useRef<number>(0);
  const rafRef = useRef<number>(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const cleanup = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  const forceSettle = useCallback(() => {
    cleanup();
    setState((prev) => ({
      ...prev,
      phase: "settled",
      elapsed: TOTAL_ANIMATION_MS,
      arcProgress: 1,
      zoomInProgress: 1,
    }));
  }, [cleanup]);

  const tick = useCallback(() => {
    const now = performance.now();
    const elapsed = now - startTimeRef.current;

    const zoomEnd = PHASE_DURATIONS.zoom;
    const arcEnd = zoomEnd + PHASE_DURATIONS.arc;
    const landingEnd = arcEnd + PHASE_DURATIONS.landing;
    const zoomInEnd = landingEnd + PHASE_DURATIONS.zoomIn;

    let phase: Phase;
    let arcProgress = 0;
    let zoomInProgress = 0;

    if (elapsed < zoomEnd) {
      phase = "zoom";
    } else if (elapsed < arcEnd) {
      phase = "arc";
      // Ease-in curve: starts slow, accelerates toward the end
      const linear = (elapsed - zoomEnd) / PHASE_DURATIONS.arc;
      arcProgress = linear * linear * (3 - 2 * linear); // smoothstep — slow→fast→snap
    } else if (elapsed < landingEnd) {
      phase = "landing";
      arcProgress = 1;
    } else if (elapsed < zoomInEnd) {
      phase = "zoomIn";
      arcProgress = 1;
      zoomInProgress = (elapsed - landingEnd) / PHASE_DURATIONS.zoomIn;
    } else {
      cleanup();
      setState((prev) => ({
        ...prev,
        phase: "settled",
        elapsed: TOTAL_ANIMATION_MS,
        arcProgress: 1,
        zoomInProgress: 1,
      }));
      return;
    }

    setState((prev) => ({
      ...prev,
      phase,
      elapsed: Math.min(elapsed, TOTAL_ANIMATION_MS),
      arcProgress: Math.min(arcProgress, 1),
      zoomInProgress: Math.min(zoomInProgress, 1),
    }));

    rafRef.current = requestAnimationFrame(tick);
  }, [cleanup]);

  const start = useCallback(
    (amountJpy: number, amountTwd: number, rate: number) => {
      cleanup();
      const txHash = generateTxHash();
      startTimeRef.current = performance.now();

      setState({
        ...INITIAL_STATE,
        phase: "zoom",
        txHash,
        amountJpy,
        amountTwd,
        rate,
      });

      rafRef.current = requestAnimationFrame(tick);
      timeoutRef.current = setTimeout(forceSettle, MAX_TIMEOUT_MS);
    },
    [cleanup, tick, forceSettle]
  );

  const reset = useCallback(() => {
    cleanup();
    setState(INITIAL_STATE);
  }, [cleanup]);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return { ...state, start, reset };
}
