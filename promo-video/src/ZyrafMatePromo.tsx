import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { COLORS, SCENES } from "./theme";
import { Scene1Intro } from "./scenes/Scene1Intro";
import { Scene2FloatingPills } from "./scenes/Scene2FloatingPills";
import { Scene3MacroModeAndChat } from "./scenes/Scene3MacroModeAndChat";
import { Scene4ScreenshotAndSend } from "./scenes/Scene4ScreenshotAndSend";
import { Scene5Checklist } from "./scenes/Scene5Checklist";
import { Scene6MontageAndOutro } from "./scenes/Scene6MontageAndOutro";

export const ZyrafMatePromo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.stageBg }}>
      <Sequence from={SCENES.intro.from} durationInFrames={SCENES.intro.duration}>
        <Scene1Intro />
      </Sequence>

      <Sequence from={SCENES.pills.from} durationInFrames={SCENES.pills.duration}>
        <Scene2FloatingPills />
      </Sequence>

      <Sequence
        from={SCENES.macroChat.from}
        durationInFrames={SCENES.macroChat.duration}
      >
        <Scene3MacroModeAndChat />
      </Sequence>

      <Sequence
        from={SCENES.screenshot.from}
        durationInFrames={SCENES.screenshot.duration}
      >
        <Scene4ScreenshotAndSend />
      </Sequence>

      <Sequence
        from={SCENES.checklist.from}
        durationInFrames={SCENES.checklist.duration}
      >
        <Scene5Checklist />
      </Sequence>

      <Sequence from={SCENES.outro.from} durationInFrames={SCENES.outro.duration}>
        <Scene6MontageAndOutro />
      </Sequence>
    </AbsoluteFill>
  );
};
