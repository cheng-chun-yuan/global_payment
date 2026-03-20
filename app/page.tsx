"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { PaymentForm } from "@/components/PaymentForm";
import { MetricsPanel } from "@/components/MetricsPanel";
import { TransactionResult } from "@/components/TransactionResult";
import { useSettlement } from "@/hooks/useSettlement";

const GlobeView = dynamic(
  () => import("@/components/GlobeView").then((m) => ({ default: m.GlobeView })),
  { ssr: false }
);

type AppState = "form" | "settling" | "result";

const ease = [0.25, 0.1, 0.25, 1.0] as const;

export default function Home() {
  const [appState, setAppState] = useState<AppState>("form");
  const settlement = useSettlement();
  const [globeReady, setGlobeReady] = useState(false);

  // Preload Globe.gl chunk + texture images IMMEDIATELY on mount
  useEffect(() => {
    import("@/components/GlobeView").catch(() => {});
    const textures = [
      "https://unpkg.com/three-globe/example/img/earth-night.jpg",
      "https://unpkg.com/three-globe/example/img/night-sky.png",
    ];
    textures.forEach((url) => {
      const img = new Image();
      img.src = url;
    });
  }, []);

  const handleSubmit = useCallback((amountJpy: number, amountTwd: number, rate: number) => {
    settlement.start(amountJpy, amountTwd, rate);
    setAppState("settling");
  }, [settlement]);

  const handleReset = useCallback(() => {
    settlement.reset();
    setGlobeReady(false);
    setAppState("form");
  }, [settlement]);

  const handleGlobeReady = useCallback(() => {
    setGlobeReady(true);
  }, []);

  // When settled, show result overlay (globe stays behind)
  useEffect(() => {
    if (appState === "settling" && settlement.phase === "settled") {
      const timer = setTimeout(() => setAppState("result"), 400);
      return () => clearTimeout(timer);
    }
  }, [appState, settlement.phase]);

  const isZoomingIn = settlement.phase === "zoomIn" || settlement.phase === "settled";
  const showGlobe = appState === "settling" || appState === "result";

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Form view */}
      <AnimatePresence>
        {appState === "form" && (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.35, ease }}
            className="w-full max-w-4xl z-10"
          >
            <PaymentForm onSubmit={handleSubmit} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Globe layer — persists through settling AND result states */}
      <AnimatePresence>
        {showGlobe && (
          <motion.div
            key="globe"
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease }}
            className="absolute inset-0 z-0"
          >
            <GlobeView
              phase={settlement.phase}
              arcProgress={settlement.arcProgress}
              onReady={handleGlobeReady}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Metrics panel — slides in during arc phase, slides out during zoomIn */}
      <AnimatePresence>
        {showGlobe && !isZoomingIn && globeReady && appState === "settling" && (
          <motion.div
            key="metrics"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.3, ease }}
            className="absolute right-6 top-12 z-20"
          >
            <MetricsPanel
              settlement={settlement}
              onReset={handleReset}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result card — overlays the globe (which is still zoomed into Taipei behind) */}
      <AnimatePresence>
        {appState === "result" && (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.5, ease }}
            className="absolute inset-0 z-10 flex items-center justify-center bg-zinc-950/60 backdrop-blur-md"
          >
            <TransactionResult
              settlement={settlement}
              onReset={handleReset}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
