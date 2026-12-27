// Tilt: "one part tilts it to a row,"
// Side-on to the ball on its tilt yoke inside the carrier. "part": a pull runs along the lower (tilt) tape into the
// carrier, the tape glowing cyan; "tilts": the ball and yoke tip forward one band, then another; "row": the band now
// facing the paper lights cyan.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlowLine, Label3D, TECH, type WordCam } from "../../three/index";
import { ballAim, charCarrierX, Selectric } from "../../three/Selectric";
import { anchors, camKeys, DeskStage, k01, LINE0, selectricPoint, tapePath, TapePulse } from "./props";

/** The camera (mirrored in script.json params.camera): one held side-on shot, so the tilt itself is the only motion
 * (the beat is two seconds: a pull back on "row" landed as a jump). */
const CAMS: WordCam[] = [{ sec: 0, size: "close", on: "side" }];

const Tilt: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const part = m.at("part", 10);
  const tilts = m.at("tilts", 19);
  const row = m.at("row", 39);
  const cx = charCarrierX(LINE0 + 4);
  const A = anchors(cx);
  const path = tapePath("tilt", cx);
  const tilt = k01(f, tilts - 2, 8, Easing.out(Easing.back(1.6))) + k01(f, tilts + 9, 8, Easing.out(Easing.back(1.6)));
  const r0 = ballAim("g", 0)!.rotate;
  const ball = selectricPoint("ball", { carrierX: cx });
  return (
    <DeskStage f={f}>
      <Camera3D keys={camKeys(p, A, CAMS)} seed="v2722-tilt" />
      <Focus at={A.side!.look} range={0.9} />
      <Selectric f={f} see={0.7} printed={LINE0 + 4} lines={3} carrierX={cx} tilt={tilt} rotate={r0} litRow={f >= row ? 2 : -1} hit={[tilts, tilts + 11, row]} />
      <GlowLine points={path} color={TECH.cyan} width={7} k={k01(f, part - 4, 10)} dashed flow={-f * 0.06} />
      <TapePulse path={path} u={(f - part + 2) / 14} color={TECH.cyan} />
      <TapePulse path={path} u={(f - part - 8) / 14} color={TECH.cyan} />
      <Label3D at={ball} offset={[0.1, 0.42, 0.3]} text="TILT" sub="band by band" start={part + 2} px={56} color={TECH.cyan} dot={0.012} />
    </DeskStage>
  );
};
export default Tilt;
