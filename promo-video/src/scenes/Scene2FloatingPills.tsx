import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KineticBackdrop } from "../components/KineticBackdrop";
import { SafeZoneCaption } from "../components/SafeZoneCaption";
import {
  ModeHalamanIcon,
  ModeSeleksiIcon,
  ModeSSIcon,
} from "../components/ZyrafIcons";
import { ZyrafSidepanelUI } from "../components/ZyrafSidepanelUI";
import { COLORS, SCENES, UI_FONT_FAMILY } from "../theme";

interface GlassPillConfig {
  label: string;
  desc: string;
  accent: "cyan" | "gold";
  icon: React.ReactNode;
  enterFrame: number;
  exitFrame: number;
}

export const Scene2FloatingPills: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = SCENES.pills.duration;

  // Background UI moves diagonally with depth-of-field blur
  const diagX = interpolate(frame, [0, duration], [180, -180]);
  const diagY = interpolate(frame, [0, duration], [-140, 140]);
  const bgFade = interpolate(
    frame,
    [0, 18, duration - 16, duration],
    [0, 0.65, 0.65, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const pills: GlassPillConfig[] = [
    {
      label: "Ringkas Halaman",
      desc: "Pahami artikel panjang dalam hitungan detik",
      accent: "cyan",
      icon: <ModeHalamanIcon size={38} color={COLORS.stageCyan} />,
      enterFrame: 6,
      exitFrame: 66,
    },
    {
      label: "Jelaskan Seleksi",
      desc: "Sorot teks apa pun & dapatkan penjelasan instan",
      accent: "gold",
      icon: <ModeSeleksiIcon size={38} color={COLORS.stageGold} />,
      enterFrame: 58,
      exitFrame: 122,
    },
    {
      label: "Analisis SS",
      desc: "Tangkap layar dan tanyakan langsung ke AI",
      accent: "cyan",
      icon: <ModeSSIcon size={38} color={COLORS.stageCyan} />,
      enterFrame: 114,
      exitFrame: 180,
    },
  ];

  return (
    <AbsoluteFill>
      <KineticBackdrop cyanIntensity={0.28} goldIntensity={0.18} />

      {/* Diagonal Blurred 3D Background UI */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          opacity: bgFade,
          filter: "blur(8px) saturate(0.95)",
          transform: `translate(${diagX}px, ${diagY}px) perspective(1200px) rotateX(14deg) rotateY(-18deg) rotateZ(-8deg) scale(2.15)`,
        }}
      >
        <ZyrafSidepanelUI
          activeMode="zyraf"
          topbarGradId="s2TopGrad"
          heroGradId="s2HeroGrad"
        />
      </AbsoluteFill>

      {/* Center Foreground: Alternating Floating Glass Pills */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingBottom: 150,
          fontFamily: UI_FONT_FAMILY,
        }}
      >
        {pills.map((pill) => {
          const enter = spring({
            frame: Math.max(0, frame - pill.enterFrame),
            fps,
            config: { damping: 14, stiffness: 190, mass: 0.7 },
          });
          const exit = interpolate(
            frame,
            [pill.exitFrame - 14, pill.exitFrame],
            [1, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );
          const visible =
            frame >= pill.enterFrame && frame <= pill.exitFrame + 2;
          if (!visible) return null;

          const opacity = enter * exit;
          const yShift =
            interpolate(enter, [0, 1], [65, 0]) -
            interpolate(exit, [1, 0], [0, 50]);
          const scale =
            interpolate(enter, [0, 1], [0.82, 1]) *
            interpolate(exit, [1, 0], [1, 0.9]);
          const isGold = pill.accent === "gold";
          const accentHex = isGold ? COLORS.stageGold : COLORS.stageCyan;
          const glowRgba = isGold
            ? "rgba(250, 204, 21, 0.36)"
            : "rgba(34, 211, 238, 0.36)";

          return (
            <div
              key={pill.label}
              style={{
                position: "absolute",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 20,
                opacity,
                transform: `translateY(${yShift}px) scale(${scale})`,
              }}
            >
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 24,
                  padding: "28px 48px",
                  borderRadius: 999,
                  background: "rgba(15, 23, 42, 0.78)",
                  backdropFilter: "blur(18px)",
                  border: `2px solid ${accentHex}`,
                  boxShadow: `0 24px 70px rgba(0, 0, 0, 0.65), 0 0 42px ${glowRgba}, inset 0 1px 0 rgba(255, 255, 255, 0.2)`,
                }}
              >
                <div
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: "50%",
                    background: isGold
                      ? "rgba(250, 204, 21, 0.14)"
                      : "rgba(34, 211, 238, 0.14)",
                    border: `1.5px solid ${accentHex}`,
                    display: "grid",
                    placeItems: "center",
                    boxShadow: `0 0 24px ${glowRgba}`,
                  }}
                >
                  {pill.icon}
                </div>
                <span
                  style={{
                    fontSize: 52,
                    fontWeight: 800,
                    letterSpacing: "-0.02em",
                    color: "#ffffff",
                    textShadow: `0 0 24px ${glowRgba}`,
                    whiteSpace: "nowrap",
                  }}
                >
                  {pill.label}
                </span>
              </div>

              <div
                style={{
                  padding: "10px 26px",
                  borderRadius: 999,
                  background: "rgba(11, 17, 30, 0.72)",
                  border: "1px solid rgba(148, 163, 184, 0.22)",
                  fontSize: 27,
                  fontWeight: 600,
                  color: "#e2e8f0",
                }}
              >
                {pill.desc}
              </div>
            </div>
          );
        })}
      </AbsoluteFill>

      <SafeZoneCaption
        durationFrames={duration}
        delayFrames={4}
        segments={[
          { text: "Satu klik untuk " },
          { text: "Ringkas", highlight: "cyan" },
          { text: ", " },
          { text: "Jelaskan", highlight: "gold" },
          { text: ", & " },
          { text: "Analisis", highlight: "cyan" },
        ]}
        subtext="Konteks halaman langsung terbaca otomatis"
      />
    </AbsoluteFill>
  );
};
