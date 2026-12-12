export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;
export const VIDEO_FPS = 60;
export const VIDEO_DURATION_SECONDS = 26;
export const VIDEO_DURATION_FRAMES = VIDEO_FPS * VIDEO_DURATION_SECONDS; // 1560

// Scene frame boundaries (60fps)
export const SCENES = {
  intro: { from: 0, duration: 180 },        // 00 - 03s
  pills: { from: 180, duration: 180 },      // 03 - 06s
  macroChat: { from: 360, duration: 360 },  // 06 - 12s
  screenshot: { from: 720, duration: 300 }, // 12 - 17s
  checklist: { from: 1020, duration: 240 }, // 17 - 21s
  outro: { from: 1260, duration: 300 },     // 21 - 26s
} as const;

// Exact Zyraf Mate sidepanel.css palette + Kinetic Dark-UI Showcase palette
export const COLORS = {
  // Showcase stage
  stageBg: "#080c16",
  stageCyan: "#22d3ee",
  stageGold: "#facc15",
  stageGoldDeep: "#f59e0b",

  // sidepanel.css :root exact tokens
  bgBase: "#0b111e",
  bgElevated: "#121b2e",
  bgCard: "rgba(23, 34, 56, 0.72)",
  bgCardHover: "rgba(30, 45, 72, 0.92)",
  bgInput: "#0e1626",
  borderSubtle: "rgba(148, 163, 184, 0.14)",
  borderActive: "#38bdf8",
  textPrimary: "#f1f5f9",
  textSecondary: "#94a3b8",
  textMuted: "#64748b",
  accentCyan: "#38bdf8",
  accentGold1: "#facc15",
  accentGold2: "#f59e0b",
  statusGreen: "#10b981",
  dangerRed: "#ef4444",
} as const;

export const UI_FONT_FAMILY =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif';
export const MONO_FONT_FAMILY =
  '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
