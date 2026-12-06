// Rockers: "The first cam pushes the valve open. The second swings a rocker that pulls it back shut."
// The side-on slice through the head (medium). "first": the cyan cam's bump rolls up under the top rocker; "pushes":
// the rocker tips and presses the valve down; "open": a cyan glow in the opening; "second": the amber cam comes round;
// "swings"/"rocker" (close): the forked rocker lights and tips, its label; "pulls"/"back": the fork lifts the collar
// and the valve rises; "shut" (medium): the valve seals with a flash at the seat.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, DESMO, DesmoHead, desmoLift, direct, Label3D, Stage3D } from "../../three/index";
import { BACK, FOG, HEAD_DIR, HEAD_LOOK, k01 } from "./props";

const Rockers: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const first = m.at("first", 2);
  const pushes = m.at("pushes", 12);
  const open = m.at("open", 26);
  const second = m.at("second", 40);
  const swings = m.at("swings", 48);
  const rocker = m.at("rocker", 56);
  const pulls = m.at("pulls", 64);
  const back = m.at("back", 72);
  const shut = m.at("shut", 80);
  const end = Math.max(m.end, shut + 16);
  // the cam turns the bump up under the top rocker by "open", holds, then carries on round to close by "shut"
  const angle = -1.5 + 1.5 * k01(f, first, Math.max(8, open - first)) + 1.5 * k01(f, second, Math.max(10, shut - second));
  const L = desmoLift(angle);
  const keys = direct({}, [
    { at: 0, move: "push", look: HEAD_LOOK, dir: HEAD_DIR, from: 7.2, to: 6.6, dur: Math.max(8, rocker), fov: 40 },
    { at: rocker, move: "push", look: [-0.35, -0.1, 0], dir: [0.3, 0.1, 0.95], from: 6.6, to: 4.4, dur: 14 },
    { at: shut, move: "pullback", look: HEAD_LOOK, dir: HEAD_DIR, from: 4.4, to: 6.8, dur: Math.max(12, end - shut) },
  ]);
  const flash = f >= shut ? 1 - k01(f, shut + 4, 18) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={7} fog={FOG}>
        <Camera3D keys={keys} seed="v0621-rockers" />
        <DesmoHead f={f} hit={[pushes, swings, pulls, back]} angle={angle} flash={flash} gap={f >= open - 4 && f < second + 10 ? 1 : 0} piston={0.2 + 0.6 * (L / DESMO.lmax)}
          openLit={f >= first && f < second ? 0.8 : 0.15} closeLit={f >= second ? 0.85 : 0} />
        <Label3D at={[-0.3, DESMO.oY + 0.1, 0.1]} offset={[0, 0.6, 0.2]} text="opening rocker" start={pushes} end={second + 6} px={52} color={DESMO.open} align="center" />
        <Label3D at={[-0.3, DESMO.cY - 0.1, 0]} offset={[-0.2, -0.75, 0.3]} text="closing rocker" start={rocker} px={56} color={DESMO.close} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Rockers;
