import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS } from "../theme";

interface KineticBackdropProps {
  cyanIntensity?: number;
  goldIntensity?: number;
  floorYPercent?: number;
  gridOpacity?: number;
}

export const KineticBackdrop: React.FC<KineticBackdropProps> = ({
  cyanIntensity = 0.28,
  goldIntensity = 0.16,
  floorYPercent = 82,
  gridOpacity = 0.14,
}) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame * 0.025) * 28;
  const goldDrift = Math.cos(frame * 0.02) * 35;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.stageBg, overflow: "hidden" }}>
      {/* Ambient top-left cyan atmospheric glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 90% 45% at 50% ${floorYPercent}%, rgba(34, 211, 238, ${cyanIntensity}) 0%, rgba(34, 211, 238, 0.06) 45%, rgba(8, 12, 22, 0) 75%)`,
        }}
      />

      {/* Gold accent bloom */}
      <div
        style={{
          position: "absolute",
          left: `${54 + goldDrift * 0.08}%`,
          top: "18%",
          width: 780,
          height: 780,
          transform: "translate(-50%, -50%)",
          background: `radial-gradient(circle, rgba(250, 204, 21, ${goldIntensity}) 0%, rgba(250, 204, 21, 0) 68%)`,
          filter: "blur(30px)",
        }}
      />

      {/* Cyan core bloom */}
      <div
        style={{
          position: "absolute",
          left: `${42 + drift * 0.1}%`,
          top: "48%",
          width: 820,
          height: 820,
          transform: "translate(-50%, -50%)",
          background: `radial-gradient(circle, rgba(34, 211, 238, ${cyanIntensity * 0.7}) 0%, rgba(34, 211, 238, 0) 70%)`,
          filter: "blur(36px)",
        }}
      />

      {/* Subtle 3D perspective floor grid */}
      <div
        style={{
          position: "absolute",
          left: "-25%",
          right: "-25%",
          bottom: "-8%",
          height: 760,
          opacity: gridOpacity,
          transform: "perspective(700px) rotateX(68deg)",
          transformOrigin: "bottom center",
          backgroundImage: `
            linear-gradient(to right, rgba(34, 211, 238, 0.25) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(34, 211, 238, 0.22) 1px, transparent 1px)
          `,
          backgroundSize: "72px 72px",
          maskImage:
            "radial-gradient(ellipse 75% 75% at 50% 60%, black 20%, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 75% at 50% 60%, black 20%, transparent 80%)",
        }}
      />

      {/* Subtle floating tech specks */}
      {[
        { x: 140, y: 310, r: 3, c: COLORS.stageCyan, speed: 0.04 },
        { x: 920, y: 420, r: 4, c: COLORS.stageGold, speed: 0.03 },
        { x: 240, y: 1180, r: 3, c: COLORS.stageGold, speed: 0.035 },
        { x: 880, y: 1020, r: 3.5, c: COLORS.stageCyan, speed: 0.045 },
        { x: 520, y: 220, r: 2.5, c: COLORS.stageCyan, speed: 0.025 },
      ].map((dot, idx) => {
        const yOff = Math.sin(frame * dot.speed + idx * 1.4) * 24;
        const op = interpolate(
          Math.sin(frame * dot.speed * 1.2 + idx),
          [-1, 1],
          [0.25, 0.8]
        );
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: dot.x,
              top: dot.y + yOff,
              width: dot.r * 2,
              height: dot.r * 2,
              borderRadius: "50%",
              background: dot.c,
              opacity: op,
              boxShadow: `0 0 12px ${dot.c}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

interface LightStreakProps {
  progress: number; // 0..1
  angleDeg?: number;
  y?: number;
  color?: "cyan" | "gold";
  thickness?: number;
  opacity?: number;
}

export const LightStreak: React.FC<LightStreakProps> = ({
  progress,
  angleDeg = -18,
  y = 820,
  color = "cyan",
  thickness = 5,
  opacity = 1,
}) => {
  const xPos = interpolate(progress, [0, 1], [-1400, 1600]);
  const fade = interpolate(progress, [0, 0.15, 0.85, 1], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const hex = color === "cyan" ? COLORS.stageCyan : COLORS.stageGold;
  const rgba =
    color === "cyan" ? "rgba(34, 211, 238, 0.9)" : "rgba(250, 204, 21, 0.9)";

  return (
    <div
      style={{
        position: "absolute",
        left: xPos,
        top: y,
        width: 1100,
        height: thickness,
        borderRadius: 999,
        background: `linear-gradient(90deg, transparent 0%, ${rgba} 48%, #ffffff 55%, ${rgba} 62%, transparent 100%)`,
        boxShadow: `0 0 32px ${hex}, 0 0 64px ${hex}`,
        transform: `rotate(${angleDeg}deg)`,
        opacity: fade * opacity,
        pointerEvents: "none",
      }}
    />
  );
};
