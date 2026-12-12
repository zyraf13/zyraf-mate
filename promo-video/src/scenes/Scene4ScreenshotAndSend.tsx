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
  ZyrafSidepanelUI,
} from "../components/ZyrafSidepanelUI";
import { SCENES } from "../theme";

export const Scene4ScreenshotAndSend: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = SCENES.screenshot.duration; // 300 frames (5s -> 12-17s)

  const enterFade = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitFade = interpolate(frame, [duration - 14, duration], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Phase 1 (0..88f): Macro focus on "SS" button on mode bar
  // Phase 2 (88..300f): Pan down to composer dock -> attachment card appears -> type prompt -> cursor clicks Kirim
  const panToComposer = interpolate(frame, [84, 126], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const scale = interpolate(panToComposer, [0, 1], [3.35, 2.55]);
  const tx = interpolate(panToComposer, [0, 1], [-185, -18]);
  const ty = interpolate(panToComposer, [0, 1], [760, -490]);

  const rotY = interpolate(panToComposer, [0, 1], [-12, 8]);
  const rotX = interpolate(panToComposer, [0, 1], [11, -7]);

  // DoF blur during pan
  const panBlur =
    Math.sin(
      interpolate(frame, [84, 126], [0, Math.PI], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    ) * 4.5;

  // Attachment card appears after frame 118
  const showAttachment = frame >= 118 && frame < 268;
  const attachmentProgress = spring({
    frame: Math.max(0, frame - 118),
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.7 },
  });

  // Prompt typing (142..205f)
  const fullPrompt = "Jelaskan error di screenshot ini";
  const typedLen = Math.floor(
    interpolate(frame, [142, 204], [0, fullPrompt.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const promptText =
    frame >= 142 && frame < 268 ? fullPrompt.slice(0, typedLen) : "";

  // Cursor glides to Kirim button (panel coords: ~362, ~682)
  const cursorMove = interpolate(frame, [186, 232], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const cursorX = interpolate(cursorMove, [0, 1], [150, 368]);
  const cursorY = interpolate(cursorMove, [0, 1], [590, 686]);
  const cursorOpacity = interpolate(
    frame,
    [182, 196, 275, 292],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Click happens at frame 242..258
  const isClicking = frame >= 242 && frame <= 258;
  const sendPress =
    frame >= 242 && frame <= 258
      ? Math.sin(
          interpolate(frame, [242, 258], [0, Math.PI], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        )
      : 0;
  const sendGlow =
    frame >= 230 && frame <= 275
      ? interpolate(frame, [230, 248, 275], [0, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // Sent message bubble appears at frame 266
  const sentSpring = spring({
    frame: Math.max(0, frame - 266),
    fps,
    config: { damping: 14, stiffness: 190, mass: 0.7 },
  });
  const messages: ChatMessageItem[] =
    frame >= 266
      ? [
          {
            id: "ss-msg",
            role: "user",
            text: "Jelaskan error di screenshot ini",
            showImage: true,
            opacity: sentSpring,
            scale: 0.9 + sentSpring * 0.1,
          },
        ]
      : [];

  // Subtle shutter flash on SS highlight
  const ssFlash =
    frame >= 36 && frame <= 54
      ? Math.sin(
          interpolate(frame, [36, 54], [0, Math.PI], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        ) * 0.25
      : 0;

  return (
    <AbsoluteFill style={{ opacity: enterFade * exitFade }}>
      <KineticBackdrop cyanIntensity={0.3} goldIntensity={0.22} />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingBottom: 140,
        }}
      >
        <div
          style={{
            transform: `translate(${tx}px, ${ty}px) perspective(1400px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${scale})`,
            filter: panBlur > 0.15 ? `blur(${panBlur.toFixed(2)}px)` : undefined,
            transformStyle: "preserve-3d",
          }}
        >
          <ZyrafSidepanelUI
            activeMode="ss"
            neonTarget={frame < 105 ? "ss" : null}
            neonPulse={(frame % 40) / 40}
            view={frame >= 266 ? "chat" : "welcome"}
            messages={messages}
            showAttachment={showAttachment}
            attachmentProgress={attachmentProgress}
            promptText={promptText}
            sendPress={sendPress}
            sendGlow={sendGlow}
            cursor={
              frame >= 182
                ? {
                    x: cursorX,
                    y: cursorY,
                    opacity: cursorOpacity,
                    clicking: isClicking,
                  }
                : null
            }
            topbarGradId="s4TopGrad"
            heroGradId="s4HeroGrad"
          />
        </div>
      </AbsoluteFill>

      {/* Camera shutter flash */}
      {ssFlash > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#22d3ee",
            opacity: ssFlash,
            pointerEvents: "none",
          }}
        />
      )}

      <SafeZoneCaption
        durationFrames={duration}
        delayFrames={6}
        segments={[
          { text: "Tangkap " },
          { text: "SS", highlight: "cyan" },
          { text: " & lampirkan gambar, lalu " },
          { text: "Kirim", highlight: "gold" },
        ]}
        subtext="Analisis error, grafik, atau soal dari tangkapan layar"
      />
    </AbsoluteFill>
  );
};
