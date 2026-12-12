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
import { ZyrafLogoSvg } from "../components/ZyrafIcons";
import { ZyrafSidepanelUI } from "../components/ZyrafSidepanelUI";
import { COLORS, SCENES, UI_FONT_FAMILY } from "../theme";

const CHECKLIST_ITEMS = [
  {
    title: "Konteks Halaman & Seleksi",
    desc: "Baca isi tab aktif & teks pilihan secara otomatis",
    accent: COLORS.stageCyan,
  },
  {
    title: "Analisis Screenshot (SS)",
    desc: "Pahami error, UI, & soal langsung dari tangkapan layar",
    accent: COLORS.stageGold,
  },
  {
    title: "Quick Chips 1-Klik",
    desc: "Ringkas, Jelaskan, Jawab Soal, hingga Terjemahkan",
    accent: COLORS.stageCyan,
  },
  {
    title: "Streaming Cepat & Lokal",
    desc: "Respons real-time dengan API Key tersimpan aman",
    accent: COLORS.stageGold,
  },
];

export const Scene5Checklist: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = SCENES.checklist.duration; // 240 frames (4s -> 17-21s)

  const cardEnter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.85 },
  });
  const exitFade = interpolate(frame, [duration - 14, duration], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const tiltX = interpolate(cardEnter, [0, 1], [12, 3]);
  const tiltY = Math.sin(frame * 0.03) * 3.5;

  return (
    <AbsoluteFill style={{ opacity: exitFade }}>
      <KineticBackdrop cyanIntensity={0.28} goldIntensity={0.2} />

      {/* Subtle blurred UI depth layer */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          opacity: 0.22,
          filter: "blur(12px)",
          transform:
            "perspective(1200px) rotateY(16deg) rotateX(8deg) scale(2.1) translateX(-80px)",
        }}
      >
        <ZyrafSidepanelUI
          activeMode="zyraf"
          topbarGradId="s5TopGrad"
          heroGradId="s5HeroGrad"
        />
      </AbsoluteFill>

      {/* Main Staggered Checklist Card */}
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
            width: 890,
            padding: "44px 42px",
            borderRadius: 34,
            background:
              "linear-gradient(160deg, rgba(18, 27, 46, 0.92) 0%, rgba(11, 17, 30, 0.95) 100%)",
            border: "1.5px solid rgba(56, 189, 248, 0.3)",
            boxShadow:
              "0 38px 100px rgba(0, 0, 0, 0.78), 0 0 60px rgba(34, 211, 238, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.12)",
            backdropFilter: "blur(20px)",
            opacity: cardEnter,
            transform: `perspective(1200px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(${(1 - cardEnter) * 60}px) scale(${0.92 + cardEnter * 0.08})`,
          }}
        >
          {/* Card Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 34,
              paddingBottom: 24,
              borderBottom: `1px solid ${COLORS.borderSubtle}`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 16,
                  background: "rgba(34, 211, 238, 0.1)",
                  border: "1px solid rgba(34, 211, 238, 0.3)",
                  display: "grid",
                  placeItems: "center",
                  filter: "drop-shadow(0 0 12px rgba(34, 211, 238, 0.35))",
                }}
              >
                <ZyrafLogoSvg size={42} gradId="s5CardLogo" />
              </div>
              <div>
                <div
                  style={{
                    fontSize: 36,
                    fontWeight: 800,
                    color: "#ffffff",
                    letterSpacing: "-0.02em",
                  }}
                >
                  Keunggulan Zyraf Mate
                </div>
                <div style={{ fontSize: 21, color: COLORS.textSecondary }}>
                  Semua fitur AI esensial dalam satu side panel
                </div>
              </div>
            </div>

            <div
              style={{
                padding: "8px 18px",
                borderRadius: 999,
                background: "rgba(16, 185, 129, 0.14)",
                border: "1px solid rgba(16, 185, 129, 0.45)",
                color: "#34d399",
                fontSize: 19,
                fontWeight: 700,
              }}
            >
              4 Fitur Inti
            </div>
          </div>

          {/* 4 Staggered Rows */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {CHECKLIST_ITEMS.map((item, idx) => {
              const rowDelay = 16 + idx * 18;
              const rowSpring = spring({
                frame: Math.max(0, frame - rowDelay),
                fps,
                config: { damping: 14, stiffness: 190, mass: 0.7 },
              });
              const checkDraw = interpolate(
                frame,
                [rowDelay + 8, rowDelay + 24],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );

              return (
                <div
                  key={item.title}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 22,
                    padding: "22px 24px",
                    borderRadius: 22,
                    background: "rgba(23, 34, 56, 0.76)",
                    border: `1px solid ${
                      rowSpring > 0.7
                        ? `${item.accent}55`
                        : "rgba(148, 163, 184, 0.16)"
                    }`,
                    boxShadow:
                      rowSpring > 0.7
                        ? `0 10px 30px rgba(0, 0, 0, 0.35), 0 0 22px ${item.accent}18`
                        : "none",
                    opacity: rowSpring,
                    transform: `translateX(${(1 - rowSpring) * 48}px) scale(${0.95 + rowSpring * 0.05})`,
                  }}
                >
                  {/* Animated Check Badge */}
                  <div
                    style={{
                      width: 54,
                      height: 54,
                      borderRadius: 16,
                      background: `${item.accent}20`,
                      border: `2px solid ${item.accent}`,
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                      boxShadow: `0 0 18px ${item.accent}44`,
                    }}
                  >
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M5 13l4.5 4.5L19 7"
                        stroke={item.accent}
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray="28"
                        strokeDashoffset={28 * (1 - checkDraw)}
                      />
                    </svg>
                  </div>

                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: 30,
                        fontWeight: 700,
                        color: "#ffffff",
                        marginBottom: 4,
                      }}
                    >
                      {item.title}
                    </div>
                    <div
                      style={{
                        fontSize: 22,
                        color: COLORS.textSecondary,
                        lineHeight: 1.35,
                      }}
                    >
                      {item.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>

      <SafeZoneCaption
        durationFrames={duration}
        delayFrames={8}
        segments={[
          { text: "Lebih cepat, lebih " },
          { text: "cerdas", highlight: "gold" },
          { text: ", lebih " },
          { text: "praktis", highlight: "cyan" },
        ]}
        subtext="Dirancang khusus untuk workflow harian di Chrome"
      />
    </AbsoluteFill>
  );
};
