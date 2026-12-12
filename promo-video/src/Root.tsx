import React from "react";
import { Composition } from "remotion";
import { ZyrafMatePromo } from "./ZyrafMatePromo";
import {
  VIDEO_DURATION_FRAMES,
  VIDEO_FPS,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
} from "./theme";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ZyrafMatePromo"
      component={ZyrafMatePromo}
      durationInFrames={VIDEO_DURATION_FRAMES}
      fps={VIDEO_FPS}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
    />
  );
};
