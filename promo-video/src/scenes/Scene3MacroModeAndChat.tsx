import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KineticBackdrop } from "../components/KineticBackdrop";
import { SafeZoneCaption } from "../components/SafeZoneCaption";
import {
  ChatMessageItem,
  ZyrafMode,
  ZyrafSidepanelUI,
} from "../components/ZyrafSidepanelUI";
import { SCENES } from "../theme";

export const Scene3MacroModeAndChat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = SCENES.macroChat.duration; // 360 frames (6s -> 06-12s)

  // Camera phases:
  // 0..95f: Macro zoom on "Halaman" mode button
  // 95..185f: Pan across mode bar to "Seleksi" button
  // 185..360f: Pull back + pan to Chat Viewport for User + AI streaming bubble

  const enterFade = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitFade = interpolate(frame, [duration - 14, duration], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Camera scale, X/Y offset, 3D tilt, and DoF rack-focus blur
  const panToSeleksi = interpolate(frame, [88, 122], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const pullToChat = interpolate(frame, [175, 222], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const scale =
    interpolate(frame, [0, 26], [2.4, 3.35], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }) -
    pullToChat * 1.1; // 3.35 -> 2.25 during chat view

  // Mode bar sits near top of 760px panel (~y: 80px from top, center y is 380 -> +300 offset)
  const tx =
    interpolate(panToSeleksi, [0, 1], [150, -65]) * (1 - pullToChat);
  const ty =
    interpolate(pullToChat, [0, 1], [760, -40]);

  const rotY =
    interpolate(panToSeleksi, [0, 1], [14, -10]) * (1 - pullToChat * 0.5);
  const rotX = interpolate(pullToChat, [0, 1], [12, 5]);
  const rotZ = interpolate(panToSeleksi, [0, 1], [-2, 1.5]) * (1 - pullToChat);

  // Brief rack-focus DoF blur during rapid camera transitions
  const dofTransition1 = Math.sin(
    interpolate(frame, [88, 122], [0, Math.PI], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const dofTransition2 = Math.sin(
    interpolate(frame, [175, 222], [0, Math.PI], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const blurPx = (dofTransition1 * 3.5 + dofTransition2 * 4.5);

  // Active mode & neon bounding-box target
  const isSeleksiPhase = frame >= 102;
  const activeMode: ZyrafMode = isSeleksiPhase ? "seleksi" : "halaman";
  const neonTarget: ZyrafMode | null =
    frame < 198 ? (isSeleksiPhase ? "seleksi" : "halaman") : null;
  const neonPulse = (frame % 45) / 45;

  // Chat bubbles animation (from frame 195 onwards)
  const view: "welcome" | "chat" = frame >= 190 ? "chat" : "welcome";

  const userBubbleSpring = spring({
    frame: Math.max(0, frame - 196),
    fps,
    config: { damping: 15, stiffness: 200, mass: 0.7 },
  });

  const aiBubbleSpring = spring({
    frame: Math.max(0, frame - 224),
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.8 },
  });

  const aiFullText =
    "Teks yang kamu seleksi membahas Context Window Caching:\n\n• Menghemat token berulang hingga 65%\n• Respons streaming 2x lebih cepat\n• Tetap akurat mengikuti halaman aktif";
  const visibleChars = Math.floor(
    interpolate(frame, [232, 342], [0, aiFullText.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  const messages: ChatMessageItem[] = [];
  if (frame >= 196) {
    messages.push({
      id: "u1",
      role: "user",
      text: "Jelaskan maksud paragraf yang saya seleksi ini",
      opacity: userBubbleSpring,
      scale: 0.88 + userBubbleSpring * 0.12,
    });
  }
  if (frame >= 224) {
    messages.push({
      id: "a1",
      role: "assistant",
      text: aiFullText,
      visibleChars,
      opacity: aiBubbleSpring,
      scale: 0.9 + aiBubbleSpring * 0.1,
    });
  }

  return (
    <AbsoluteFill style={{ opacity: enterFade * exitFade }}>
      <KineticBackdrop cyanIntensity={0.32} goldIntensity={0.14} />

      {/* 3D Camera Stage */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingBottom: 140,
        }}
      >
        <div
          style={{
            transform: `translate(${tx}px, ${ty}px) perspective(1400px) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg) scale(${scale})`,
            filter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
            transformStyle: "preserve-3d",
          }}
        >
          <ZyrafSidepanelUI
            activeMode={activeMode}
            neonTarget={neonTarget}
            neonPulse={neonPulse}
            view={view}
            messages={messages}
            topbarGradId="s3TopGrad"
            heroGradId="s3HeroGrad"
          />
        </div>
      </AbsoluteFill>

      {/* Safe Zone Captions (two beats matching 06-09s and 09-12s) */}
      {frame < 185 ? (
        <SafeZoneCaption
          key="cap-mode"
          durationFrames={185}
          delayFrames={4}
          segments={[
            { text: "Pilih mode " },
            { text: "Halaman", highlight: "cyan" },
            { text: " atau " },
            { text: "Seleksi", highlight: "gold" },
          ]}
          subtext="AI langsung membaca konteks tab aktif"
        />
      ) : (
        <SafeZoneCaption
          key="cap-chat"
          durationFrames={175}
          delayFrames={188}
          segments={[
            { text: "Jawaban AI " },
            { text: "akurat & real-time", highlight: "cyan" },
          ]}
          subtext="Penjelasan rapi tanpa pindah tab"
        />
      )}
    </AbsoluteFill>
  );
};
