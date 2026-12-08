// Split: "Press it, and a third collar in the back picks a gear a little taller, halfway to the next step."
// The splitter gears at the very back of the rear section (medium). "Press": the button sinks on the knob above and a
// lit air line runs from it to the rear box; "third": the splitter collar lights; "collar" (close): labelled;
// "picks": it slides onto its other gear and the output speeds up; "halfway" (medium on the steps): a half-height
// step drops into the gap between two steps; "step": the marker hops onto it.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, GlowLine, glow, Label3D, Stage3D, TRUCKBOX, TruckGearbox, TruckStick, stickTilt, TECH, type V3 } from "../../three/index";
import { BACK, camKeys, FOG, k01, SHAFT, Stairs, STAIRS, STICK_BASE } from "./props";

const Split: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const press = m.at("press", 4);
  const third = m.at("third", 18);
  const collar = m.at("collar", 28);
  const picks = m.at("picks", 44);
  const taller = m.at("taller", 58);
  const halfway = m.at("halfway", 72);
  const step = m.at("step", 92);
  const split = k01(f, picks, 12);
  const T = TRUCKBOX;
  const cx = (T.splitLo.x + T.splitHi.x) / 2;
  const air: V3[] = [[-1.25, 2.85, 0], [-0.6, 2.2, 0.3], [0.4, 1.9, 0.4], [cx, 1.2, 0.3], [cx, 0.45, 0.2]];
  const drop = k01(f, halfway, 12);
  const hop = k01(f, step, 12);
  const sx = STAIRS[0] - 2.45 + (4 + hop) * 0.288;
  const sy = STAIRS[1] + 0.35 + (4 + hop) * 0.13 + 0.25 + 0.3 * Math.sin(hop * Math.PI);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={camKeys(p, m.at)} seed="v0822-split" />
        <TruckStick position={STICK_BASE} tilt={stickTilt(3)} range={1} split={k01(f, press, 6)} splitLit={f >= press ? 1 : 0} />
        <GlowLine points={air} color={TECH.lime} width={5} k={k01(f, press, 14)} flow={f * 0.05} dashed />
        <TruckGearbox f={f} hit={[third, picks]} hitPart="rear" shaft={f * SHAFT * (1 + 0.15 * split)} engaged={3} range={1} split={split}
          splitLit={f >= third ? 0.9 : 0} rangeLit={0.3} frontLit={0.25} />
        <Label3D at={[cx, 0.45, 0.2]} offset={[0.4, -1.2, 0.3]} text="splitter collar" start={collar} end={halfway} px={58} color={TECH.lime} />
        <Stairs f={f} hit={[halfway, step]} show={(j) => (j === 5 ? drop : j % 2 === 0 ? 1 : 0)} lit={(j) => (j === 5 ? 1 : 0.45)} />
        {f >= halfway - 4 && (
          <mesh position={[sx, sy, STAIRS[2]]} material={glow(TECH.white, 1)}>
            <sphereGeometry args={[0.1, 18, 12]} />
          </mesh>
        )}
        <Label3D at={[STAIRS[0] - 2.45 + 5 * 0.288, STAIRS[1] + 1.0, STAIRS[2]]} offset={[0.3, 0.7, 0.2]} text="halfway step" start={halfway} px={56} color={TECH.lime} />
      </Stage3D>
    </Freeze>
  );
};
export default Split;
