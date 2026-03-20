// Phase durations in milliseconds
export const PHASE_DURATIONS = {
  zoom: 800,
  arc: 4000,
  landing: 800,
  zoomIn: 1800, // Two-stage: 800ms to 0.25 + 300ms pause + 700ms to 0.08
} as const;

// Total animation time before "settled"
export const TOTAL_ANIMATION_MS =
  PHASE_DURATIONS.zoom +
  PHASE_DURATIONS.arc +
  PHASE_DURATIONS.landing +
  PHASE_DURATIONS.zoomIn;

// Safety timeout: force-complete if animation stalls
export const MAX_TIMEOUT_MS = 15000;

// Globe style
export const GLOBE_CONFIG = {
  globeImageUrl: "//unpkg.com/three-globe/example/img/earth-night.jpg",
  backgroundImageUrl: "//unpkg.com/three-globe/example/img/night-sky.png",
  atmosphereColor: "#3a82f7",
  atmosphereAltitude: 0.25,
} as const;

// Arc colors
export const ARC_COLORS = {
  stablecoin: {
    start: "#00d4ff",
    end: "#0ea5e9",
  },
  swift: {
    start: "rgba(239, 68, 68, 0.3)",
    end: "rgba(239, 68, 68, 0.15)",
  },
} as const;

// Marker colors
export const MARKER_COLORS = {
  sender: "#00d4ff",
  receiver: "#22c55e",
} as const;
