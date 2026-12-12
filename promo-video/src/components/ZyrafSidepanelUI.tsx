import React from "react";
import { COLORS, MONO_FONT_FAMILY, UI_FONT_FAMILY } from "../theme";
import {
  AttachPaperclipIcon,
  CloseIcon,
  KeyIcon,
  ModeBaruIcon,
  ModeHalamanIcon,
  ModeSeleksiIcon,
  ModeSSIcon,
  ModeZyrafIcon,
  PopoutIcon,
  RemoveXIcon,
  ScreenshotMockThumb,
  SendPlaneIcon,
  SettingsIcon,
  ZyrafLogoSvg,
} from "./ZyrafIcons";

export type ZyrafMode = "zyraf" | "halaman" | "seleksi" | "ss";

export interface ChatMessageItem {
  id: string;
  role: "user" | "assistant";
  text: string;
  visibleChars?: number;
  showImage?: boolean;
  codeSnippet?: string;
  scale?: number;
  opacity?: number;
}

export interface ZyrafUIProps {
  activeMode?: ZyrafMode;
  neonTarget?: ZyrafMode | null;
  neonPulse?: number; // 0..1
  view?: "welcome" | "chat";
  messages?: ChatMessageItem[];
  showAttachment?: boolean;
  attachmentProgress?: number; // 0..1 entrance
  promptText?: string;
  sendPress?: number; // 0..1 (1 = fully pressed)
  sendGlow?: number; // 0..1
  cursor?: {
    x: number;
    y: number;
    opacity?: number;
    clicking?: boolean;
  } | null;
  highlightChipIndex?: number | null;
  cardStagger?: number[]; // 4 opacities/scales for welcome cards
  heroFloatY?: number;
  width?: number;
  height?: number;
  topbarGradId?: string;
  heroGradId?: string;
}

const STARTER_CARDS = [
  {
    emoji: "📝",
    name: "Ringkas Halaman",
    desc: "Rangkum artikel atau web ini",
  },
  {
    emoji: "🔍",
    name: "Jelaskan Seleksi",
    desc: "Bedah teks yang kamu pilih",
  },
  {
    emoji: "📸",
    name: "Analisis Tangkapan Layar",
    desc: "Tanya dari gambar / SS",
  },
  {
    emoji: "💡",
    name: "Jawab & Bahas",
    desc: "Pecahkan soal & terjemahkan",
  },
];

const QUICK_CHIPS = [
  "⚡ Ringkas",
  "🔍 Jelaskan",
  "📝 Jawab soal",
  "💬 Bahas",
  "🌐 Terjemahkan",
];

const NeonBoundingBox: React.FC<{ pulse?: number }> = ({ pulse = 1 }) => {
  const glow = 0.65 + 0.35 * Math.sin(pulse * Math.PI * 2);
  return (
    <div
      style={{
        position: "absolute",
        inset: -4,
        borderRadius: 11,
        border: `2px solid ${COLORS.stageCyan}`,
        boxShadow: `0 0 ${16 + glow * 10}px rgba(34, 211, 238, 0.85), inset 0 0 12px rgba(34, 211, 238, 0.35)`,
        pointerEvents: "none",
        zIndex: 5,
      }}
    >
      {/* 4 corner tactical brackets */}
      {(
        [
          { top: -3, left: -3, borderTop: "2.5px solid #ffffff", borderLeft: "2.5px solid #ffffff" },
          { top: -3, right: -3, borderTop: "2.5px solid #ffffff", borderRight: "2.5px solid #ffffff" },
          { bottom: -3, left: -3, borderBottom: "2.5px solid #ffffff", borderLeft: "2.5px solid #ffffff" },
          { bottom: -3, right: -3, borderBottom: "2.5px solid #ffffff", borderRight: "2.5px solid #ffffff" },
        ] as React.CSSProperties[]
      ).map((pos, idx) => (
        <div
          key={idx}
          style={{
            position: "absolute",
            width: 7,
            height: 7,
            ...pos,
          }}
        />
      ))}
    </div>
  );
};

export const ZyrafSidepanelUI: React.FC<ZyrafUIProps> = ({
  activeMode = "zyraf",
  neonTarget = null,
  neonPulse = 0.5,
  view = "welcome",
  messages = [],
  showAttachment = false,
  attachmentProgress = 1,
  promptText = "",
  sendPress = 0,
  sendGlow = 0,
  cursor = null,
  highlightChipIndex = null,
  cardStagger,
  heroFloatY = 0,
  width = 420,
  height = 760,
  topbarGradId = "zyrafTopGrad",
  heroGradId = "zyrafHeroGrad",
}) => {
  const modes: {
    id: ZyrafMode | "baru";
    label: string;
    icon: (active: boolean) => React.ReactNode;
  }[] = [
    {
      id: "zyraf",
      label: "ZYRAF",
      icon: (a) => (
        <ModeZyrafIcon color={a ? COLORS.accentCyan : COLORS.textSecondary} />
      ),
    },
    {
      id: "halaman",
      label: "Halaman",
      icon: (a) => (
        <ModeHalamanIcon color={a ? COLORS.accentCyan : COLORS.textSecondary} />
      ),
    },
    {
      id: "seleksi",
      label: "Seleksi",
      icon: (a) => (
        <ModeSeleksiIcon color={a ? COLORS.accentCyan : COLORS.textSecondary} />
      ),
    },
    {
      id: "ss",
      label: "SS",
      icon: (a) => (
        <ModeSSIcon color={a ? COLORS.accentCyan : COLORS.textSecondary} />
      ),
    },
    {
      id: "baru",
      label: "Baru",
      icon: () => <ModeBaruIcon color={COLORS.textSecondary} />,
    },
  ];

  const sendScale = 1 - sendPress * 0.08;

  return (
    <div
      style={{
        width,
        height,
        position: "relative",
        display: "flex",
        flexDirection: "column",
        fontFamily: UI_FONT_FAMILY,
        fontSize: 13.5,
        lineHeight: 1.5,
        color: COLORS.textPrimary,
        background: `radial-gradient(circle at 50% 42%, rgba(34, 211, 238, 0.09) 0%, rgba(11, 17, 30, 0) 62%), ${COLORS.bgBase}`,
        borderRadius: 18,
        border: "1px solid rgba(56, 189, 248, 0.22)",
        boxShadow:
          "0 36px 100px rgba(0, 0, 0, 0.8), 0 0 48px rgba(34, 211, 238, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
        overflow: "hidden",
        WebkitFontSmoothing: "antialiased",
        userSelect: "none",
      }}
    >
      {/* TOP HEADER */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 14px",
          background: "rgba(15, 23, 42, 0.88)",
          borderBottom: `1px solid ${COLORS.borderSubtle}`,
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 30,
              height: 30,
              display: "grid",
              placeItems: "center",
              filter: "drop-shadow(0 0 8px rgba(56, 189, 248, 0.35))",
            }}
          >
            <ZyrafLogoSvg size={28} variant="topbar" gradId={topbarGradId} />
          </div>
          <div>
            <div
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: COLORS.textPrimary,
                letterSpacing: "-0.01em",
              }}
            >
              Zyraf Mate{" "}
              <span style={{ fontWeight: 400, color: COLORS.textSecondary }}>
                — tanya apa saja
              </span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 11,
                color: COLORS.textSecondary,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: COLORS.statusGreen,
                  boxShadow: "0 0 8px rgba(16, 185, 129, 0.7)",
                  display: "inline-block",
                }}
              />
              <span>Connected</span>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {[
            <PopoutIcon key="pop" />,
            <SettingsIcon key="set" />,
            <CloseIcon key="cls" />,
          ].map((ic, idx) => (
            <div
              key={idx}
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                color: COLORS.textSecondary,
                display: "grid",
                placeItems: "center",
              }}
            >
              {ic}
            </div>
          ))}
        </div>
      </header>

      {/* MODE & ACTION BAR */}
      <nav
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: "9px 12px",
          borderBottom: `1px solid ${COLORS.borderSubtle}`,
          background: "rgba(13, 20, 36, 0.7)",
          flexShrink: 0,
          position: "relative",
        }}
      >
        {modes.map((m) => {
          const isActive = m.id === activeMode;
          const isNeon = m.id === neonTarget;
          return (
            <div
              key={m.id}
              style={{
                position: "relative",
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "5px 10px",
                borderRadius: 8,
                border: `1px solid ${
                  isActive ? COLORS.borderActive : COLORS.borderSubtle
                }`,
                background: isActive
                  ? "rgba(56, 189, 248, 0.14)"
                  : COLORS.bgCard,
                color: isActive ? "#e0f2fe" : COLORS.textSecondary,
                fontSize: 11.5,
                fontWeight: isActive ? 600 : 500,
                whiteSpace: "nowrap",
                boxShadow: isActive
                  ? "0 0 12px rgba(56, 189, 248, 0.25)"
                  : "none",
              }}
            >
              {m.icon(isActive)}
              <span>{m.label}</span>
              {isNeon && <NeonBoundingBox pulse={neonPulse} />}
            </div>
          );
        })}
      </nav>

      {/* MAIN CHAT / WELCOME AREA */}
      <main
        style={{
          flex: 1,
          padding: "16px 14px",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {view === "welcome" ? (
          <section
            style={{
              margin: "auto 0",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              padding: "8px 4px",
            }}
          >
            <div
              style={{
                width: 66,
                height: 66,
                marginBottom: 12,
                filter: "drop-shadow(0 0 18px rgba(56, 189, 248, 0.42))",
                transform: `translateY(${heroFloatY}px)`,
              }}
            >
              <ZyrafLogoSvg size={66} variant="hero" gradId={heroGradId} />
            </div>

            <h1
              style={{
                fontSize: 16.5,
                fontWeight: 700,
                color: COLORS.textPrimary,
                marginBottom: 4,
              }}
            >
              Halo! Mau tanya apa saja hari ini? 👋✨
            </h1>
            <p
              style={{
                fontSize: 12.5,
                color: COLORS.textSecondary,
                marginBottom: 20,
              }}
            >
              Zyraf Mate — asisten AI browsing cerdas di Chrome
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: 9,
                width: "100%",
              }}
            >
              {STARTER_CARDS.map((card, idx) => {
                const p = cardStagger ? cardStagger[idx] ?? 1 : 1;
                return (
                  <div
                    key={card.name}
                    style={{
                      textAlign: "left",
                      padding: "11px 12px",
                      borderRadius: 12,
                      border: `1px solid ${COLORS.borderSubtle}`,
                      background: COLORS.bgCard,
                      opacity: p,
                      transform: `translateY(${(1 - p) * 14}px) scale(${0.96 + p * 0.04})`,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        marginBottom: 4,
                      }}
                    >
                      <span style={{ fontSize: 13 }}>{card.emoji}</span>
                      <span
                        style={{
                          fontSize: 12.5,
                          fontWeight: 600,
                          color: COLORS.textPrimary,
                        }}
                      >
                        {card.name}
                      </span>
                    </div>
                    <p
                      style={{
                        fontSize: 11,
                        color: COLORS.textSecondary,
                        lineHeight: 1.35,
                      }}
                    >
                      {card.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        ) : (
          <section
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
              justifyContent: "flex-end",
              flex: 1,
            }}
          >
            {messages.map((msg) => {
              const shownText =
                msg.visibleChars !== undefined
                  ? msg.text.slice(0, msg.visibleChars)
                  : msg.text;
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  style={{
                    maxWidth: "88%",
                    alignSelf: isUser ? "flex-end" : "flex-start",
                    padding: "10px 13px",
                    borderRadius: 12,
                    borderBottomRightRadius: isUser ? 4 : 12,
                    borderBottomLeftRadius: isUser ? 12 : 4,
                    background: isUser
                      ? "linear-gradient(135deg, #1d4ed8, #2563eb)"
                      : COLORS.bgCard,
                    border: isUser
                      ? "1px solid rgba(96, 165, 250, 0.35)"
                      : `1px solid ${COLORS.borderSubtle}`,
                    color: isUser ? "#ffffff" : COLORS.textPrimary,
                    fontSize: 12.5,
                    lineHeight: 1.5,
                    boxShadow: isUser
                      ? "0 8px 24px rgba(37, 99, 235, 0.25)"
                      : "0 8px 24px rgba(0, 0, 0, 0.22)",
                    opacity: msg.opacity ?? 1,
                    transform: `scale(${msg.scale ?? 1})`,
                    transformOrigin: isUser ? "bottom right" : "bottom left",
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {msg.showImage && (
                    <div style={{ marginBottom: 7 }}>
                      <ScreenshotMockThumb
                        width={170}
                        height={92}
                        borderRadius={8}
                      />
                    </div>
                  )}
                  <div>{shownText}</div>
                  {msg.codeSnippet && (
                    <div
                      style={{
                        background: "rgba(0, 0, 0, 0.38)",
                        border: `1px solid ${COLORS.borderSubtle}`,
                        borderRadius: 6,
                        padding: "7px 9px",
                        marginTop: 7,
                        fontFamily: MONO_FONT_FAMILY,
                        fontSize: 11,
                        color: "#38bdf8",
                      }}
                    >
                      {msg.codeSnippet}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        )}
      </main>

      {/* COMPOSER & DOCK */}
      <footer
        style={{
          padding: "10px 12px 11px",
          background: "rgba(13, 20, 36, 0.94)",
          borderTop: `1px solid ${COLORS.borderSubtle}`,
          display: "flex",
          flexDirection: "column",
          gap: 8,
          flexShrink: 0,
        }}
      >
        {/* ATTACHMENT PREVIEW CARD */}
        {showAttachment && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "7px 10px",
              borderRadius: 12,
              background: COLORS.bgCard,
              border: `1px solid rgba(56, 189, 248, ${0.22 + attachmentProgress * 0.25})`,
              boxShadow: "0 8px 24px rgba(34, 211, 238, 0.12)",
              opacity: attachmentProgress,
              transform: `translateY(${(1 - attachmentProgress) * 14}px) scale(${0.95 + attachmentProgress * 0.05})`,
            }}
          >
            <ScreenshotMockThumb width={38} height={38} borderRadius={6} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: COLORS.textPrimary,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                Lampiran: screenshot.png
              </div>
              <div style={{ fontSize: 11, color: COLORS.textSecondary }}>
                320 KB
              </div>
            </div>
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: "50%",
                background: COLORS.dangerRed,
                color: "#fff",
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              <RemoveXIcon />
            </div>
          </div>
        )}

        {/* QUICK PROMPT CHIPS */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            overflow: "hidden",
          }}
        >
          {QUICK_CHIPS.map((chip, idx) => {
            const hl = highlightChipIndex === idx;
            return (
              <div
                key={chip}
                style={{
                  padding: "4px 10px",
                  borderRadius: 999,
                  border: `1px solid ${
                    hl ? COLORS.accentCyan : COLORS.borderSubtle
                  }`,
                  background: hl ? COLORS.bgCardHover : COLORS.bgCard,
                  color: hl ? COLORS.textPrimary : COLORS.textSecondary,
                  fontSize: 11.5,
                  whiteSpace: "nowrap",
                  boxShadow: hl ? "0 0 12px rgba(56, 189, 248, 0.25)" : "none",
                }}
              >
                {chip}
              </div>
            );
          })}
        </div>

        {/* INPUT BOX */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: 8,
            padding: "7px 8px",
            borderRadius: 12,
            background: COLORS.bgInput,
            border: `1px solid ${
              promptText ? COLORS.borderActive : COLORS.borderSubtle
            }`,
            boxShadow: promptText
              ? "0 0 0 2px rgba(56, 189, 248, 0.15)"
              : "none",
          }}
        >
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              color: showAttachment ? COLORS.accentCyan : COLORS.textSecondary,
              background: showAttachment
                ? "rgba(56, 189, 248, 0.12)"
                : "transparent",
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >
            <AttachPaperclipIcon />
          </div>

          <div
            style={{
              flex: 1,
              minHeight: 30,
              padding: "5px 0",
              fontSize: 13,
              lineHeight: 1.4,
              color: promptText ? COLORS.textPrimary : COLORS.textMuted,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {promptText || "Tanya apa saja..."}
          </div>

          <div
            style={{
              position: "relative",
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              padding: "7px 13px",
              borderRadius: 8,
              background: `linear-gradient(135deg, ${COLORS.accentGold1}, ${COLORS.accentGold2})`,
              color: "#0f172a",
              fontSize: 12.5,
              fontWeight: 700,
              flexShrink: 0,
              transform: `scale(${sendScale})`,
              boxShadow:
                sendGlow > 0
                  ? `0 0 ${16 + sendGlow * 22}px rgba(250, 204, 21, ${0.4 + sendGlow * 0.5})`
                  : "0 2px 10px rgba(250, 204, 21, 0.2)",
            }}
          >
            <SendPlaneIcon />
            <span>Kirim</span>
          </div>
        </div>

        {/* BOTTOM STATUS BAR */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 2,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "3px 9px",
              borderRadius: 999,
              background: "rgba(23, 34, 56, 0.65)",
              border: `1px solid ${COLORS.borderSubtle}`,
              fontSize: 11,
              color: COLORS.textSecondary,
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: COLORS.statusGreen,
                boxShadow: "0 0 8px rgba(16, 185, 129, 0.7)",
                display: "inline-block",
              }}
            />
            <span>Tersambung</span>
          </div>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              padding: "3px 9px",
              borderRadius: 999,
              background: "rgba(23, 34, 56, 0.65)",
              border: `1px solid ${COLORS.borderSubtle}`,
              color: COLORS.accentGold1,
              fontSize: 11,
              fontWeight: 500,
            }}
          >
            <KeyIcon />
            <span>Set API Key</span>
          </div>
        </div>
      </footer>

      {/* ANIMATED CURSOR OVERLAY (panel coordinate space) */}
      {cursor && (cursor.opacity ?? 1) > 0 && (
        <div
          style={{
            position: "absolute",
            left: cursor.x,
            top: cursor.y,
            opacity: cursor.opacity ?? 1,
            pointerEvents: "none",
            zIndex: 30,
            transform: `translate(-4px, -4px) scale(${cursor.clicking ? 0.84 : 1})`,
            filter: "drop-shadow(0 6px 14px rgba(0, 0, 0, 0.65))",
          }}
        >
          {cursor.clicking && (
            <div
              style={{
                position: "absolute",
                left: -12,
                top: -12,
                width: 34,
                height: 34,
                borderRadius: "50%",
                border: `2px solid ${COLORS.stageGold}`,
                boxShadow: `0 0 18px ${COLORS.stageGold}`,
              }}
            />
          )}
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 2L19.5 11.5L12.2 13.4L9.2 20.5L4 2Z"
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </div>
  );
};
