"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import type { Phase } from "@/hooks/useSettlement";
import { TOKYO, TAIPEI, SWIFT_HOPS } from "@/lib/mock-data";
import { GLOBE_CONFIG, ARC_COLORS, MARKER_COLORS, PHASE_DURATIONS } from "@/lib/animation-config";

interface GlobeViewProps {
  phase: Phase;
  arcProgress: number;
  onReady?: () => void;
}

export function GlobeView({ phase, arcProgress, onReady }: GlobeViewProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const globeContainerRef = useRef<HTMLDivElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const globeRef = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const prevPhaseRef = useRef<Phase>("idle");
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const initGlobe = useCallback(async () => {
    if (!wrapperRef.current || globeRef.current) return;

    const container = document.createElement("div");
    container.style.width = "100%";
    container.style.height = "100%";
    wrapperRef.current.appendChild(container);
    globeContainerRef.current = container;

    const GlobeGL = (await import("globe.gl")).default;

    const globe = new GlobeGL(container)
      .globeImageUrl(GLOBE_CONFIG.globeImageUrl)
      .backgroundImageUrl(GLOBE_CONFIG.backgroundImageUrl)
      .atmosphereColor(GLOBE_CONFIG.atmosphereColor)
      .atmosphereAltitude(GLOBE_CONFIG.atmosphereAltitude)
      .pointOfView({ lat: 30, lng: 130, altitude: 2.5 }, 0)
      .pointsData([
        { ...TOKYO, color: MARKER_COLORS.sender, size: 0.5 },
        { ...TAIPEI, color: MARKER_COLORS.receiver, size: 0.5 },
      ])
      .pointLat("lat")
      .pointLng("lng")
      .pointColor("color")
      .pointAltitude(0.01)
      .pointRadius("size")
      .labelsData([
        { ...TOKYO, text: "Tokyo", color: "rgba(255,255,255,0.9)" },
        { ...TAIPEI, text: "Taipei", color: "rgba(255,255,255,0.9)" },
      ])
      .labelLat("lat")
      .labelLng("lng")
      .labelText("text")
      .labelColor("color")
      .labelSize(1.2)
      .labelDotRadius(0.3)
      .labelAltitude(0.015)
      .ringsData([])
      .ringLat("lat")
      .ringLng("lng")
      .ringColor("color")
      .ringMaxRadius("maxRadius")
      .ringPropagationSpeed("propagationSpeed")
      .ringRepeatPeriod("repeatPeriod");

    const controls = globe.controls();
    controls.autoRotate = false;
    controls.enableZoom = false;

    globeRef.current = globe;
    setReady(true);
    onReadyRef.current?.();

    const handleResize = () => {
      if (container.parentElement) {
        globe.width(container.clientWidth);
        globe.height(container.clientHeight);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    initGlobe();
    return () => {
      if (globeRef.current) {
        try {
          const renderer = globeRef.current.renderer();
          if (renderer) { renderer.dispose(); renderer.forceContextLoss(); }
          const scene = globeRef.current.scene();
          if (scene) scene.clear();
        } catch { /* safe */ }
        globeRef.current = null;
      }
      if (globeContainerRef.current && globeContainerRef.current.parentElement) {
        globeContainerRef.current.parentElement.removeChild(globeContainerRef.current);
        globeContainerRef.current = null;
      }
      setReady(false);
    };
  }, [initGlobe]);

  // Camera animation — only trigger on phase *change*
  useEffect(() => {
    if (!globeRef.current || !ready) return;
    const prev = prevPhaseRef.current;
    prevPhaseRef.current = phase;

    if (phase === "zoom" && prev !== "zoom") {
      // Initial zoom to show Japan + Taiwan
      globeRef.current.pointOfView(
        { lat: 30, lng: 130, altitude: 1.8 },
        1000
      );
    }

    if (phase === "zoomIn" && prev !== "zoomIn") {
      // Stage 1: Zoom to Taiwan (island fills screen)
      globeRef.current.pointOfView(
        { lat: TAIPEI.lat, lng: TAIPEI.lng, altitude: 0.25 },
        800
      );
      // Stage 2: After pause, dive into Taipei city lights
      setTimeout(() => {
        if (globeRef.current) {
          globeRef.current.pointOfView(
            { lat: TAIPEI.lat, lng: TAIPEI.lng, altitude: 0.08 },
            700
          );
        }
      }, 1100); // 800ms zoom + 300ms pause
    }
  }, [phase, ready]);

  // Arc + ring animation — update on phase change + mid-arc speed boost
  useEffect(() => {
    if (!globeRef.current || !ready) return;

    const isAnimating =
      phase === "arc" || phase === "landing" || phase === "zoomIn" || phase === "settled";

    if (!isAnimating) {
      globeRef.current.arcsData([]);
      globeRef.current.ringsData([]);
      return;
    }

    const arrived = phase === "landing" || phase === "zoomIn" || phase === "settled";
    let speedBoostTimer: ReturnType<typeof setTimeout> | undefined;

    const setArcs = (dashSpeed: number, glowSpeed: number, coreStroke: number) => {
      if (!globeRef.current) return;
      const arcs = [
        // Stablecoin core arc
        {
          startLat: TOKYO.lat, startLng: TOKYO.lng,
          endLat: TAIPEI.lat, endLng: TAIPEI.lng,
          color: [ARC_COLORS.stablecoin.start, ARC_COLORS.stablecoin.end],
          stroke: arrived ? 1.2 : coreStroke,
          dashLength: 0.4,
          dashGap: 0.1,
          dashAnimateTime: arrived ? 0 : dashSpeed,
          altitude: 0.35,
        },
        // Stablecoin glow trail
        {
          startLat: TOKYO.lat, startLng: TOKYO.lng,
          endLat: TAIPEI.lat, endLng: TAIPEI.lng,
          color: ["rgba(0, 212, 255, 0.2)", "rgba(14, 165, 233, 0.1)"],
          stroke: arrived ? 3.5 : 2.5,
          dashLength: 0.5,
          dashGap: 0.05,
          dashAnimateTime: arrived ? 0 : glowSpeed,
          altitude: 0.35,
        },
        // SWIFT ghost arc
        {
          startLat: TOKYO.lat, startLng: TOKYO.lng,
          endLat: SWIFT_HOPS[0].lat, endLng: SWIFT_HOPS[0].lng,
          color: [ARC_COLORS.swift.start, ARC_COLORS.swift.end],
          stroke: 0.5,
          dashLength: 0.08,
          dashGap: 0.2,
          dashAnimateTime: arrived ? 0 : 8000,
          altitude: 0.1,
        },
      ];

      globeRef.current
        .arcsData(arcs)
        .arcStartLat("startLat").arcStartLng("startLng")
        .arcEndLat("endLat").arcEndLng("endLng")
        .arcColor("color").arcStroke("stroke")
        .arcDashLength("dashLength").arcDashGap("dashGap")
        .arcDashAnimateTime("dashAnimateTime")
        .arcAltitude("altitude");
    };

    if (phase === "arc") {
      // Start: slow dash flow
      setArcs(2000, 2400, 0.5);
      // After 50% of arc duration: speed up
      speedBoostTimer = setTimeout(() => {
        setArcs(800, 1000, 0.8);
      }, PHASE_DURATIONS.arc * 0.5);
    } else {
      // Landing / zoomIn / settled — solid arcs
      setArcs(0, 0, 1.2);
    }

    // Rings on landing
    if (arrived) {
      globeRef.current.ringsData([
        {
          lat: TAIPEI.lat, lng: TAIPEI.lng,
          color: () => MARKER_COLORS.receiver,
          maxRadius: 5, propagationSpeed: 3, repeatPeriod: 800,
        },
      ]);
      globeRef.current.pointsData([
        { ...TOKYO, color: MARKER_COLORS.sender, size: 0.5 },
        { ...TAIPEI, color: MARKER_COLORS.receiver, size: 1.0 },
      ]);
    } else {
      globeRef.current.ringsData([]);
    }

    return () => {
      if (speedBoostTimer) clearTimeout(speedBoostTimer);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, ready]);

  return (
    <div ref={wrapperRef} className="w-full h-full relative">
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="h-8 w-8 mx-auto mb-3 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin" />
            <p className="text-sm text-zinc-500">
              Initializing settlement network...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
