import React from "react";

interface LogoProps {
  size?: number;
  variant?: "topbar" | "hero";
  gradId?: string;
  drawProgress?: number; // 0..1 for stroke animation
  style?: React.CSSProperties;
}

export const ZyrafLogoSvg: React.FC<LogoProps> = ({
  size = 28,
  variant = "topbar",
  gradId = "zyrafLogoGrad",
  drawProgress = 1,
  style,
}) => {
  const wingStroke = variant === "hero" ? 2.8 : 3.2;
  const zStroke = variant === "hero" ? 3.4 : 3.8;
  const dashLen = 140;
  const dashOffset = dashLen * (1 - Math.max(0, Math.min(1, drawProgress)));

  const strokeAnim: React.CSSProperties =
    drawProgress < 1
      ? {
          strokeDasharray: dashLen,
          strokeDashoffset: dashOffset,
        }
      : {};

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      style={style}
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="6"
          y1="12"
          x2="58"
          y2={variant === "hero" ? "52" : "50"}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset={variant === "hero" ? "50%" : "55%"} stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#fbbf24" />
        </linearGradient>
      </defs>
      {/* Left Wing */}
      <path
        d="M20 24C13 21 8 17 6 13C7 19 10 23 16 26C11 26 8 28 7 31C11 31 15 30 18 28"
        stroke={`url(#${gradId})`}
        strokeWidth={wingStroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={strokeAnim}
      />
      {/* Right Wing */}
      <path
        d="M44 24C51 21 56 17 58 13C57 19 54 23 48 26C53 26 56 28 57 31C53 31 49 30 46 28"
        stroke={`url(#${gradId})`}
        strokeWidth={wingStroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={strokeAnim}
      />
      {/* Z Monogram */}
      <path
        d="M23 20H41L23 44H41"
        stroke={`url(#${gradId})`}
        strokeWidth={zStroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={strokeAnim}
      />
      {/* Hero Bottom Accent */}
      {variant === "hero" && (
        <path
          d="M28 49L32 52L36 49"
          stroke={`url(#${gradId})`}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={strokeAnim}
        />
      )}
    </svg>
  );
};

export const PopoutIcon: React.FC<{ size?: number }> = ({ size = 15 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

export const SettingsIcon: React.FC<{ size?: number }> = ({ size = 15 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

export const CloseIcon: React.FC<{ size?: number }> = ({ size = 15 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

export const ModeZyrafIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 13,
  color = "currentColor",
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z" />
  </svg>
);

export const ModeHalamanIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 13,
  color = "currentColor",
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

export const ModeSeleksiIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 13,
  color = "currentColor",
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8">
    <path d="M5 3a2 2 0 0 0-2 2" />
    <path d="M19 3a2 2 0 0 1 2 2" />
    <path d="M21 19a2 2 0 0 1-2 2" />
    <path d="M5 21a2 2 0 0 1-2-2" />
    <path d="M9 3h1" />
    <path d="M9 21h1" />
    <path d="M14 3h1" />
    <path d="M14 21h1" />
    <path d="M3 9v1" />
    <path d="M21 9v1" />
    <path d="M3 14v1" />
    <path d="M21 14v1" />
  </svg>
);

export const ModeSSIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 13,
  color = "currentColor",
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
);

export const ModeBaruIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 13,
  color = "currentColor",
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

export const AttachPaperclipIcon: React.FC<{ size?: number }> = ({ size = 17 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
  </svg>
);

export const SendPlaneIcon: React.FC<{ size?: number }> = ({ size = 13 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

export const KeyIcon: React.FC<{ size?: number }> = ({ size = 12 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
  </svg>
);

export const RemoveXIcon: React.FC<{ size?: number }> = ({ size = 12 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

/** Crisp vector thumbnail representing screenshot.png (pure SVG/JSX, no static image) */
export const ScreenshotMockThumb: React.FC<{
  width?: number;
  height?: number;
  borderRadius?: number;
}> = ({ width = 38, height = 38, borderRadius = 6 }) => (
  <div
    style={{
      width,
      height,
      borderRadius,
      overflow: "hidden",
      border: "1px solid rgba(255, 255, 255, 0.14)",
      background: "linear-gradient(145deg, #0f172a 0%, #1e293b 100%)",
      flexShrink: 0,
      display: "flex",
      flexDirection: "column",
      padding: Math.max(3, Math.round(width * 0.1)),
      gap: Math.max(2, Math.round(height * 0.08)),
    }}
  >
    {/* Mini browser bar */}
    <div style={{ display: "flex", gap: 2, alignItems: "center" }}>
      <div style={{ width: 3, height: 3, borderRadius: "50%", background: "#ef4444" }} />
      <div style={{ width: 3, height: 3, borderRadius: "50%", background: "#facc15" }} />
      <div style={{ width: 3, height: 3, borderRadius: "50%", background: "#10b981" }} />
      <div
        style={{
          flex: 1,
          height: 3,
          borderRadius: 2,
          background: "rgba(148,163,184,0.28)",
          marginLeft: 2,
        }}
      />
    </div>
    {/* Mini chart / error highlight */}
    <div
      style={{
        flex: 1,
        borderRadius: 3,
        background: "rgba(34, 211, 238, 0.12)",
        border: "1px solid rgba(34, 211, 238, 0.35)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 3px",
        gap: 2,
      }}
    >
      <div style={{ width: "80%", height: 2.5, borderRadius: 2, background: "#22d3ee" }} />
      <div style={{ width: "55%", height: 2.5, borderRadius: 2, background: "#facc15" }} />
      <div style={{ width: "68%", height: 2.5, borderRadius: 2, background: "rgba(241,245,249,0.5)" }} />
    </div>
  </div>
);
