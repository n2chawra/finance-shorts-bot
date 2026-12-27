// Turn: "the other turns it to one letter."
// Straight above the ball over the platen. "other": a pull runs along the upper (rotate) tape into the carrier, the tape
// glowing amber; "turns": the ball spins on its post, the lit band sweeping past the paper and slowing; "letter": one
// letter stops facing the ribbon, ringed in light, and the ball strikes it onto the page.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlowLine, Label3D, TECH } from "../../three/index";
import { ballAim, ballSpot, charCarrierX, Selectric } from "../../three/Selectric";
import { anchors, camKeys, DeskStage, k01, lerp, LINE0, pulse, selectricPoint, tapePath, TapePulse } from "./props";

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const other = m.at("other", 8);
  const turns = m.at("turns", 14);
  const letter = m.at("letter", 37);
  const cx = charCarrierX(LINE0 + 4);
  const A = anchors(cx);
  const path = tapePath("rotate", cx);
  const from = ballAim("c", 0)!;
  const to = ballAim("s", from.rotate)!;
  const spot = ballSpot("s");
  const rotate = lerp(from.rotate, to.rotate, k01(f, turns - 2, letter - turns + 2, Easing.out(Easing.cubic)));
  const ball = selectricPoint("ball", { carrierX: cx });
  return (
    <DeskStage f={f}>
      <Camera3D keys={camKeys(p, A)} seed="v2722-turn" />
      <Focus at={A.top!.look} range={0.9} />
      <Selectric f={f} see={0.7} printed={LINE0 + 4 + (f >= letter + 6 ? 1 : 0)} lines={3} carrierX={cx} tilt={to.tilt} rotate={rotate}
        litRow={to.tilt} litChar={spot && f >= letter ? spot : null} strike={pulse(f, letter + 6, 4)} hit={[letter + 6]} />
      <GlowLine points={path} color={TECH.amber} width={7} k={k01(f, other - 4, 10)} dashed flow={-f * 0.06} />
      <TapePulse path={path} u={(f - other + 2) / 14} />
      <Label3D at={ball} offset={[0.45, 0.3, 0.25]} text="TURN" sub="to one letter" start={other + 2} px={56} color={TECH.amber} dot={0.012} />
    </DeskStage>
  );
};
export default Turn;
