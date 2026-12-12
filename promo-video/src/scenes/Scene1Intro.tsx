import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KineticBackdrop, LightStreak } from "../components/KineticBackdrop";
import { SafeZoneCaption } from "../components/SafeZoneCaption";
import { ZyrafLogoSvg } from "../components/ZyrafIcons";
import { COLORS, SCENES, UI_FONT_FAMILY } from "../theme";

export const Scene1Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = SCENES.intro.duration;

  // Light streaks sweep across early
  const streak1 = interpolate(frame, [0, 48], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const streak2 = interpolate(frame, [10, 60], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const streak3 = interpolate(frame, [20, 72], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Logo SVG stroke draw-on & spring scale
  const drawProgress = interpolate(frame, [14, 64], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const logoSpring = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.9 },
  });

  // Title & subtitle staggered entrance
  const titleSpring = spring({
    frame: Math.max(0, frame - 46),
    fps,
    config: { damping: 15, stiffness: 150, mass: 0.8 },
  });
  const subSpring = spring({
    frame: Math.max(0, frame - 68),
    fps,
    config: { damping: 16, stiffness: 140, mass: 0.8 },
  });

  // Subtle 3D tilt settle
  const tiltX = interpolate(logoSpring, [0, 1], [18, 0]);
  const floatY = Math.sin(frame * 0.06) * 8;
  const ringPulse = 1 + Math.sin(frame * 0.08) * 0.04;

  // Exit transition fade/scale at end of scene
  const exitOpacity = interpolate(frame, [duration - 14, duration], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: exitOpacity }}>
      <KineticBackdrop cyanIntensity={0.34} goldIntensity={0.2} />

      {/* Kinetic Light Streaks */}
      <LightStreak progress={streak1} y={640} angleDeg={-16} color="cyan" thickness={6} />
      <LightStreak progress={streak2} y={780} angleDeg={-16} color="gold" thickness={4} />
      <LightStreak progress={streak3} y={920} angleDeg={-16} color="cyan" thickness={3} opacity={0.7} />

      {/* Center Stage: Winged Z Logo + Title + Subtitle */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingBottom: 170,
          fontFamily: UI_FONT_FAMILY,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: `perspective(1000px) rotateX(${tiltX}deg) translateY(${floatY}px)`,
          }}
        >
          {/* Glowing Halo Ring behind Logo */}
          <div
            style={{
              position: "relative",
              width: 260,
              height: 260,
              display: "grid",
              placeItems: "center",
              marginBottom: 34,
              transform: `scale(${0.65 + logoSpring * 0.35})`,
              opacity: logoSpring,
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: -24,
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(34, 211, 238, 0.25) 0%, rgba(250, 204, 21, 0.08) 45%, transparent 72%)",
                transform: `scale(${ringPulse})`,
                filter: "blur(8px)",
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 10,
                borderRadius: "50%",
                border: "1.5px solid rgba(34, 211, 238, 0.3)",
                boxShadow:
                  "0 0 40px rgba(34, 211, 238, 0.22), inset 0 0 24px rgba(250, 204, 21, 0.08)",
                background: "rgba(11, 17, 30, 0.65)",
              }}
            />
            <div
              style={{
                filter:
                  "drop-shadow(0 0 26px rgba(34, 211, 238, 0.55)) drop-shadow(0 0 10px rgba(250, 204, 21, 0.3))",
              }}
            >
              <ZyrafLogoSvg
                size={190}
                variant="hero"
                gradId="scene1HeroGrad"
                drawProgress={drawProgress}
              />
            </div>
          </div>

          {/* Brand Title */}
          <div
            style={{
              fontSize: 92,
              fontWeight: 900,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              opacity: titleSpring,
              transform: `translateY(${(1 - titleSpring) * 36}px) scale(${0.92 + titleSpring * 0.08})`,
              background: "linear-gradient(120deg, #ffffff 30%, #22d3ee 75%, #facc15 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              filter: "drop-shadow(0 10px 30px rgba(34, 211, 238, 0.28))",
            }}
          >
            Zyraf Mate
          </div>

          {/* Tagline */}
          <div
            style={{
              marginTop: 18,
              padding: "10px 26px",
              borderRadius: 999,
              background: "rgba(18, 27, 46, 0.78)",
              border: "1px solid rgba(56, 189, 248, 0.28)",
              boxShadow: "0 12px 32px rgba(0, 0, 0, 0.45)",
              fontSize: 34,
              fontWeight: 600,
              color: COLORS.textPrimary,
              opacity: subSpring,
              transform: `translateY(${(1 - subSpring) * 26}px)`,
            }}
          >
            Asisten AI cerdas di{" "}
            <span style={{ color: COLORS.stageGold, fontWeight: 700 }}>
              Chrome.
            </span>
          </div>
        </div>
      </AbsoluteFill>

      <SafeZoneCaption
        durationFrames={duration}
        delayFrames={36}
        segments={[
          { text: "Browsing lebih cepat dengan " },
          { text: "Zyraf Mate", highlight: "cyan" },
        ]}
        subtext="Side panel AI langsung di browser kamu"
      />
    </AbsoluteFill>
  );
};
