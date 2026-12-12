import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KineticBackdrop, LightStreak } from "../components/KineticBackdrop";
import { SafeZoneCaption } from "../components/SafeZoneCaption";
import { ZyrafLogoSvg } from "../components/ZyrafIcons";
import { ZyrafSidepanelUI } from "../components/ZyrafSidepanelUI";
import { COLORS, SCENES, UI_FONT_FAMILY } from "../theme";

const CUT_FRAMES = 42; // 0.7s * 60fps = 42 frames per cut
const MONTAGE_END = CUT_FRAMES * 3; // 126 frames (2.1s)

export const Scene6MontageAndOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = SCENES.outro.duration; // 300 frames (5s -> 21-26s)

  const inMontage = frame < MONTAGE_END;
  const cutIndex = Math.min(2, Math.floor(frame / CUT_FRAMES));
  const cutFrame = frame - cutIndex * CUT_FRAMES;
  const cutProgress = cutFrame / CUT_FRAMES;

  // Outro starts at frame 126 (23.1s -> 26.0s)
  const outroFrame = Math.max(0, frame - MONTAGE_END);
  const outroSpring = spring({
    frame: outroFrame,
    fps,
    config: { damping: 14, stiffness: 135, mass: 0.85 },
  });
  const ctaSpring = spring({
    frame: Math.max(0, outroFrame - 24),
    fps,
    config: { damping: 13, stiffness: 165, mass: 0.75 },
  });
  const streakOut = interpolate(outroFrame, [0, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Shimmer sweep across CTA pill
  const shimmerX = interpolate(outroFrame, [45, 115], [-260, 520], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.ease),
  });
  const ctaPulse = 1 + Math.sin(outroFrame * 0.1) * 0.025;

  // Dynamic camera transforms for the 3 rapid montage angles (0.7s each)
  const renderMontageAngle = () => {
    if (cutIndex === 0) {
      // Angle 1: Low-angle sweeping across Welcome Cards
      const panY = interpolate(cutProgress, [0, 1], [80, -40]);
      const sc = interpolate(cutProgress, [0, 1], [2.2, 2.45]);
      return (
        <div
          style={{
            transform: `translate(20px, ${panY}px) perspective(1100px) rotateX(18deg) rotateY(-16deg) rotateZ(-4deg) scale(${sc})`,
          }}
        >
          <ZyrafSidepanelUI
            activeMode="zyraf"
            view="welcome"
            topbarGradId="s6Cut1Top"
            heroGradId="s6Cut1Hero"
          />
        </div>
      );
    }

    if (cutIndex === 1) {
      // Angle 2: Macro angled shot on Quick Chips + Attachment + Gold Kirim Button
      const panX = interpolate(cutProgress, [0, 1], [90, -70]);
      const sc = interpolate(cutProgress, [0, 1], [2.65, 2.9]);
      return (
        <div
          style={{
            transform: `translate(${panX}px, -420px) perspective(1100px) rotateX(-10deg) rotateY(15deg) rotateZ(3deg) scale(${sc})`,
          }}
        >
          <ZyrafSidepanelUI
            activeMode="ss"
            showAttachment
            attachmentProgress={1}
            highlightChipIndex={2}
            promptText="Bahas poin penting halaman ini"
            sendGlow={0.9}
            topbarGradId="s6Cut2Top"
            heroGradId="s6Cut2Hero"
          />
        </div>
      );
    }

    // Angle 3: High-angle sweep over Topbar + Mode Bar + Active Chat
    const panX = interpolate(cutProgress, [0, 1], [-80, 60]);
    const sc = interpolate(cutProgress, [0, 1], [2.35, 2.55]);
    return (
      <div
        style={{
          transform: `translate(${panX}px, 140px) perspective(1100px) rotateX(14deg) rotateY(14deg) rotateZ(-3deg) scale(${sc})`,
        }}
      >
        <ZyrafSidepanelUI
          activeMode="halaman"
          neonTarget="halaman"
          neonPulse={cutProgress}
          view="chat"
          messages={[
            {
              id: "m1",
              role: "user",
              text: "Ringkas artikel ini dalam 3 poin",
            },
            {
              id: "m2",
              role: "assistant",
              text: "1. AI berjalan langsung di Chrome side panel\n2. Mendukung teks seleksi & screenshot\n3. Cepat, ringan, dan bebas pindah tab",
            },
          ]}
          topbarGradId="s6Cut3Top"
          heroGradId="s6Cut3Hero"
        />
      </div>
    );
  };

  // Brief flash on each montage cut boundary
  const cutFlash =
    inMontage && cutFrame < 6
      ? interpolate(cutFrame, [0, 6], [0.22, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <AbsoluteFill>
      <KineticBackdrop
        cyanIntensity={inMontage ? 0.32 : 0.38}
        goldIntensity={inMontage ? 0.2 : 0.26}
      />

      {inMontage ? (
        <>
          <AbsoluteFill
            style={{
              justifyContent: "center",
              alignItems: "center",
              paddingBottom: 140,
            }}
          >
            {renderMontageAngle()}
          </AbsoluteFill>

          {cutFlash > 0 && (
            <AbsoluteFill
              style={{
                backgroundColor: "#ffffff",
                opacity: cutFlash,
                pointerEvents: "none",
              }}
            />
          )}

          <SafeZoneCaption
            durationFrames={MONTAGE_END}
            delayFrames={0}
            segments={[
              { text: "Satu asisten, " },
              { text: "tanpa batas", highlight: "cyan" },
              { text: " produktivitas", highlight: "gold" },
            ]}
          />
        </>
      ) : (
        <>
          <LightStreak
            progress={streakOut}
            y={740}
            angleDeg={-15}
            color="gold"
            thickness={5}
          />

          {/* Final Outro Brand Lockup + CTA Pill */}
          <AbsoluteFill
            style={{
              justifyContent: "center",
              alignItems: "center",
              paddingBottom: 150,
              fontFamily: UI_FONT_FAMILY,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                opacity: outroSpring,
                transform: `translateY(${(1 - outroSpring) * 44}px) scale(${0.88 + outroSpring * 0.12})`,
              }}
            >
              {/* Winged Z Logo Emblem */}
              <div
                style={{
                  width: 240,
                  height: 240,
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  marginBottom: 30,
                  background:
                    "radial-gradient(circle, rgba(34, 211, 238, 0.18) 0%, rgba(11, 17, 30, 0.72) 65%)",
                  border: "1.5px solid rgba(56, 189, 248, 0.35)",
                  boxShadow:
                    "0 0 64px rgba(34, 211, 238, 0.28), 0 0 32px rgba(250, 204, 21, 0.14)",
                }}
              >
                <ZyrafLogoSvg
                  size={175}
                  variant="hero"
                  gradId="s6OutroLogo"
                  style={{
                    filter: "drop-shadow(0 0 22px rgba(34, 211, 238, 0.5))",
                  }}
                />
              </div>

              {/* Brand Title */}
              <div
                style={{
                  fontSize: 94,
                  fontWeight: 900,
                  letterSpacing: "-0.03em",
                  lineHeight: 1.05,
                  background:
                    "linear-gradient(120deg, #ffffff 25%, #22d3ee 72%, #facc15 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  filter: "drop-shadow(0 10px 28px rgba(34, 211, 238, 0.25))",
                }}
              >
                Zyraf Mate
              </div>

              <div
                style={{
                  marginTop: 14,
                  fontSize: 32,
                  fontWeight: 600,
                  color: COLORS.textSecondary,
                }}
              >
                Asisten AI Cerdas di Chrome
              </div>

              {/* Pill CTA: "Gratis untuk Chrome" */}
              <div
                style={{
                  marginTop: 52,
                  position: "relative",
                  overflow: "hidden",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 16,
                  padding: "24px 52px",
                  borderRadius: 999,
                  background: `linear-gradient(135deg, ${COLORS.stageGold} 0%, ${COLORS.stageGoldDeep} 100%)`,
                  color: "#0f172a",
                  fontSize: 40,
                  fontWeight: 900,
                  letterSpacing: "-0.01em",
                  boxShadow:
                    "0 20px 55px rgba(250, 204, 21, 0.42), 0 0 30px rgba(34, 211, 238, 0.25)",
                  opacity: ctaSpring,
                  transform: `scale(${(0.82 + ctaSpring * 0.18) * ctaPulse})`,
                }}
              >
                {/* Shimmer highlight */}
                <div
                  style={{
                    position: "absolute",
                    top: -20,
                    bottom: -20,
                    left: shimmerX,
                    width: 90,
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.65), transparent)",
                    transform: "skewX(-24deg)",
                    pointerEvents: "none",
                  }}
                />
                {/* Chrome mini ring icon */}
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="9.5" stroke="#0f172a" strokeWidth="2.4" />
                  <circle cx="12" cy="12" r="4" fill="#0f172a" />
                  <path d="M12 8h8.5M8.5 14L4.2 6.6M15.5 14l-4.2 7.4" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
                <span>Gratis untuk Chrome</span>
              </div>
            </div>
          </AbsoluteFill>

          <SafeZoneCaption
            key="outro-cap"
            durationFrames={duration - MONTAGE_END}
            delayFrames={10}
            segments={[
              { text: "Install " },
              { text: "Zyraf Mate", highlight: "cyan" },
              { text: " sekarang!" },
            ]}
            subtext="Tanya apa saja langsung di tab browser kamu"
          />
        </>
      )}
    </AbsoluteFill>
  );
};
