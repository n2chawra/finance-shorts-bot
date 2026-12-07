// Payoff: "And the coach never stops on the ramp: it rolls across in seconds, at just {fact5} kilometres an hour."
// The whole ramp in its shed from high above (wide): "never": the coach rolls in on the narrow track; "stops": its
// wheels keep turning; "ramp": the ramp lights; "rolls": across, each bogie widening as it passes the guide rails;
// "seconds" (medium): off onto the wide track; "just" (close): the speed sign by the ramp lights, its figure counting.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, ChangeRamp, direct, FigLabel3D, GAUGE, gaugeAt, glow, mat, PanoramaCoach, Stage3D } from "../../three/index";
import { FOG, k01, Over, SHED } from "./props";

type Params = { fig?: { speed?: string } };
const SIGN: [number, number, number] = [-GAUGE.rampL / 2 - 1.5, 0, 2.6];

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const ramp = m.at("ramp", 30);
  const seconds = m.at("seconds", 60);
  const just = m.at("just", 72);
  const end = Math.max(m.end, just + 30);
  const cx = -9 + (24 * f) / end;
  const fx = cx + GAUGE.bogieX, rx = cx - GAUGE.bogieX;
  const keys = direct({}, [
    { at: 0, move: "push", look: [-2, 1.0, 0], dir: [-0.6, 0.55, 0.58], from: 21, to: 20, dur: 20, fov: 40 },
    { at: seconds, move: "push", look: [5, 1.2, 0], dir: [-0.6, 0.42, 0.68], from: 20, to: 17, dur: 20 },
    { at: just, move: "push", look: [SIGN[0], 2.4, SIGN[2]], dir: [0.3, 0.2, 0.93], from: 18, to: 7, dur: 18 },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SHED} floor={false} bloom={1} dof={0} blur={1} shadowBox={16} fog={{ ...FOG, far: 80 }} overlay={<Over p={p} />}>
        <Camera3D keys={keys} seed="v0721-payoff" />
        <ChangeRamp f={f} hit={[ramp]} support={k01(f, ramp, 10)} guide={k01(f, ramp, 10) * 0.6} unlockRail={k01(f, ramp, 10) * 0.5} shed={false} />
        <PanoramaCoach f={f} hit={[m.at("stops", 12), m.at("rolls", 44), m.at("across", 50), seconds, m.at("hour", 90)]} position={[cx, 0, 0]} spin={cx * 2.6} widenFront={gaugeAt(fx)} widenRear={gaugeAt(rx)} lit={0.9}
          carried={Math.abs(fx) < GAUGE.rampL / 2 - 1 || Math.abs(rx) < GAUGE.rampL / 2 - 1 ? 1 : 0} />
        {/* the speed sign by the ramp's entrance */}
        <group position={SIGN} rotation-y={0.3}>
          <mesh position={[0, 1.4, 0]} material={mat("brushed", "#3a404c")}>
            <cylinderGeometry args={[0.06, 0.06, 2.8, 10]} />
          </mesh>
          <mesh position={[0, 3.0, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat("white", "#e9edf4")}>
            <cylinderGeometry args={[0.55, 0.55, 0.06, 32]} />
          </mesh>
          <mesh position={[0, 3.0, 0.035]} material={Math.abs(f - m.at("kilometres", just + 12) - 3) < 4 ? glow("#ff3b30", 1) : mat("glossy", "#d42a20")}>
            <torusGeometry args={[0.5, 0.07, 12, 40]} />
          </mesh>
        </group>
        {fig.speed && <FigLabel3D fig={fig.speed} caption="km/h" at={[SIGN[0], 3.0, SIGN[2] + 0.3]} start={just} count={14} px={86} color="#ff3b30" />}
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
