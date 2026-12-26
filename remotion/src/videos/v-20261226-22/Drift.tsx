// Drift: "Yet two wings on two actuators could drift out of step, and uneven wings would roll the jet,"
// Straight above the jet over the sea, both actuators glowing through the see-through skin. "wings": both actuators
// light, one each side of the wing box; "drift" (medium on both wings): the right wing sweeps on while the left lags
// behind, the two out of line; "step": a red arc opens on the left pivot between where the left wing is and where it
// should be; "roll" (wide, from behind): the jet tips over onto its right wing, then starts to come back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, type CamAnchor } from "../../three/index";
import { SweepDial } from "../../three/Tomcat";
import { A, camKeys, IllTag, Jet, k01, SeaStage, TOMCAT, tomcatPoint, travel } from "./props";

/** The two wings' sweeps through the drift (the payoff starts from where this ends). */
export function driftSweeps(f: number, drift: number): { L: number; R: number } {
  const base = 30 + 0.04 * f;
  return { R: base + 22 * k01(f, drift, 40), L: base + 5 * k01(f, drift, 40) };
}

/** "roll" pulls out to the whole jet from behind and above, big in frame */
const AN: Record<string, CamAnchor> = { ...A, jet: { look: [-2.4, 0, 0.4], dir: [-0.8, 1, 0.3], d: 25 } };

const Drift: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wings = m.at("wings", 22);
  const drift = m.at("drift", 66);
  const step = m.at("step", 92);
  const roll = m.at("roll", 137);
  const { L, R } = driftSweeps(f, drift);
  const rk = k01(f, roll, 18, (t) => 1 - Math.pow(1 - t, 2));
  const bank = 24 * rk - 6 * k01(f, roll + 20, 20);
  const gap = k01(f, step, 10);
  return (
    <SeaStage f={f} s={travel(f + 1200, 2.0)} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, AN)} seed="v2622-drift" />
      <Focus at={f < roll ? A.wings!.look : AN.jet!.look} range={30} />
      <Jet f={f} sweepL={L} sweepR={R} roll={bank} ghost={1} actLit={k01(f, wings, 8)} boxLit={0.1} burn={0.5} gear={0} hit={[wings, drift, roll]}>
      </Jet>
      {/* the red gap on the left pivot between where the lagging wing is and where it should be */}
      {gap > 0.02 && rk < 0.3 && (
        <group position={[TOMCAT.pivot[0], 0.9, -TOMCAT.pivot[2]]}>
          <SweepDial r={5.2} from={L} to={R} k={gap} side={-1} w={1.3} color="#ff3b3b" lit={1} track={false} step={50} />
        </group>
      )}
      <Label3D at={tomcatPoint("gloveL")} offset={[2.5, 1.5, -1.5]} text="OUT OF STEP" start={step + 4} end={roll + 6} px={56} color="#ff6b6b" dot={0.1} />
      <Label3D at={tomcatPoint("tipR", 20, { sweepR: R, roll: bank })} offset={[0, 3, 2]} text="ROLLS" start={roll + 6} px={60} color="#ff6b6b" dot={0.1} />
    </SeaStage>
  );
};
export default Drift;
