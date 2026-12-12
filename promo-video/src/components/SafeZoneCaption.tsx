import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, UI_FONT_FAMILY } from "../theme";

export interface CaptionSegment {
  text: string;
  highlight?: "cyan" | "gold";
}

interface SafeZoneCaptionProps {
  segments: CaptionSegment[];
  subtext?: string;
  durationFrames: number;
  delayFrames?: number;
}

/**
 * 9:16 Safe Zone (Bottom 22% = bottom ~422px of 1920px height).
 * Positioned comfortably inside bottom 22% (bottom: 120px to ~360px)
 * with bold white sans-serif typography and cyan/gold keyword highlights.
 */
export const SafeZoneCaption: React.FC<SafeZoneCaptionProps> = ({
  segments,
  subtext,
  durationFrames,
  delayFrames = 6,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: { damping: 16, stiffness: 180, mass: 0.7 },
  });

  const exitOpacity = interpolate(
    frame,
    [Math.max(delayFrames + 1, durationFrames - 16), durationFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const y = interpolate(enter, [0, 1], [32, 0]);
  const opacity = enter * exitOpacity;

  return (
    <>
      {/* Bottom dark scrim to keep captions razor sharp */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 440,
          background:
            "linear-gradient(to top, rgba(8, 12, 22, 0.94) 0%, rgba(8, 12, 22, 0.72) 55%, rgba(8, 12, 22, 0) 100%)",
          pointerEvents: "none",
          zIndex: 40,
        }}
      />

      {/* Safe Zone Container: strictly within bottom 22% (422px) */}
      <div
        style={{
          position: "absolute",
          left: 64,
          right: 64,
          bottom: 125,
          maxHeight: 280,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          zIndex: 50,
          opacity,
          transform: `translateY(${y}px)`,
          fontFamily: UI_FONT_FAMILY,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontSize: 48,
            fontWeight: 800,
            lineHeight: 1.2,
            letterSpacing: "-0.02em",
            color: "#ffffff",
            textShadow: "0 6px 28px rgba(0, 0, 0, 0.85)",
          }}
        >
          {segments.map((seg, i) => {
            if (seg.highlight === "cyan") {
              return (
                <span
                  key={i}
                  style={{
                    color: COLORS.stageCyan,
                    textShadow: "0 0 24px rgba(34, 211, 238, 0.45)",
                  }}
                >
                  {seg.text}
                </span>
              );
            }
            if (seg.highlight === "gold") {
              return (
                <span
                  key={i}
                  style={{
                    color: COLORS.stageGold,
                    textShadow: "0 0 24px rgba(250, 204, 21, 0.45)",
                  }}
                >
                  {seg.text}
                </span>
              );
            }
            return <span key={i}>{seg.text}</span>;
          })}
        </div>

        {subtext && (
          <div
            style={{
              marginTop: 12,
              fontSize: 26,
              fontWeight: 600,
              color: "#cbd5e1",
              letterSpacing: "0.01em",
              textShadow: "0 4px 16px rgba(0, 0, 0, 0.8)",
            }}
          >
            {subtext}
          </div>
        )}
      </div>
    </>
  );
};
