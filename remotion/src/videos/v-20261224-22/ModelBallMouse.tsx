// Turntable: Apple's ball mouse whole from four sides (shell see-through on the top view), then close-ups of the works
// (shell lifted away: the steel ball on its two shafts, the sprung idler, the slotted wheels in their detector blocks)
// and of one detector block with the light on and its two sensors.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { BallMouse, mousePt, mousePart } from "../../three/BallMouse";

const ModelBallMouse: React.FC = () => {
  const f = useCurrentFrame();
  const wx = mousePart("beamX");
  const ball = mousePart("ball");
  return (
    <ModelTurntable size={[112 * 0.04, 36 * 0.04, 62 * 0.04]} at={[0, 0, 0]}
      close={[
        { look: mousePt(ball[0] + 6, ball[1], ball[2] + 4), from: mousePt(ball[0] + 40, ball[1] + 55, ball[2] + 60) },
        { look: mousePt(wx[0], wx[1], wx[2]), from: mousePt(wx[0] + 12, wx[1] + 8, wx[2] + 22) },
      ]}>
      <BallMouse see={f === 3 ? 0.8 : 0} works={f >= 4} cable={f < 4} beam={f === 5 ? 1 : 0} travel={[f === 5 ? 0.12 : 0, 0]} />
    </ModelTurntable>
  );
};
export default ModelBallMouse;
