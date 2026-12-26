// Drives: "then drives one actuator in each wing, sweeping {fact5} degrees every second."
// Straight above the jet over the sea, its skin see-through over the wing box. "drives": a pulse runs down the wire
// from the computer to the box; "actuator" (close on the right one): the actuator glows and its ram starts to slide
// out; "wing": the wing turns about its pivot as the ram pushes on its root horn; "sweeping" (medium): a rate dial on
// the actuator turns and the rate figure lands on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, Dots3D, FigLabel3D, Focus, GlowLine, Label3D, TECH, type CamAnchor, type V3 } from "../../three/index";
import { SweepDial } from "../../three/Tomcat";
import { A, camKeys, IllTag, Jet, k01, lerp, SeaStage, TOMCAT, tomcatPoint, travel } from "./props";
import { wire } from "./Who";

type Params = { fig?: { rate?: string } };

/** a point `u` (0..1) along a polyline */
export function along(pts: V3[], u: number): V3 {
  const n = pts.length - 1, x = Math.min(0.9999, Math.max(0, u)) * n, i = Math.floor(x), t = x - i;
  const a = pts[i]!, b = pts[i + 1]!;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/** close on the right actuator, far enough back that the glove, the wing root and the pivot read as a wing */
const AN: Record<string, CamAnchor> = { ...A, actuator: { look: [-1.2, 0, 2.6], dir: [-0.3, 1, 0.3], d: 28 } };

const Drives: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const drives = m.at("drives", 8);
  const actuator = m.at("actuator", 28);
  const wing = m.at("wing", 54);
  const sweeping = m.at("sweeping", 69);
  // the ram pushes on "actuator" and the wing turns on "wing"; from "sweeping" it runs at the line's steady rate
  const sweep = 24 + 4 * k01(f, actuator, 16) + 6 * k01(f, wing, 14) + Math.max(0, f - sweeping) * 0.27;
  const w = [...wire(1, sweep)];
  const pul = k01(f, drives, 18, (t) => t);
  const act = tomcatPoint("actuatorR", sweep);
  const tip = tomcatPoint("tipR", sweep);
  return (
    <SeaStage f={f} s={travel(f + 900, 2.2)} overlay={<><IllTag /><SourceLine p={p} y={250} /></>}>
      <Camera3D keys={camKeys(p, AN)} seed="v2622-drives" />
      <Focus at={f < actuator || f >= sweeping ? A.box!.look : AN.actuator!.look} range={10} />
      <Jet f={f} sweep={sweep} ghost={1} actLit={k01(f, actuator, 6)} pivotLit={0.6 * k01(f, wing, 8)} boxLit={0.12} cadc={1} burn={0.5} gear={0} hit={[actuator, wing]}>
        <GlowLine points={w} color={TOMCAT.colors.cadc} width={5} k={1} dashed flow={f * 0.05} opacity={0.8} />
        <GlowLine points={wire(-1, sweep)} color={TOMCAT.colors.cadc} width={5} k={1} dashed flow={f * 0.05} opacity={0.8} />
        {pul > 0.01 && pul < 0.99 && <Dots3D points={[along(w, pul), along(wire(-1, sweep), pul)]} color="#eaffef" size={0.8} bright={3} />}
      </Jet>
      {/* the protractor on the right pivot: its bright arc grows as the wing turns, one tick after another */}
        <group position={[TOMCAT.pivot[0], 1.0, TOMCAT.pivot[2]]}>
          <SweepDial r={3.4} from={24} to={68} k={Math.max(0, (sweep - 24) / 44)} side={1} w={0.55} lit={0.6 + 0.6 * k01(f, wing, 8)} track={f >= wing - 4} />
        </group>
      <Label3D at={act} offset={[-1.8, 0.8, 1.5]} text="ACTUATOR" sub="one in each wing" start={actuator + 2} end={sweeping} px={52} color={TECH.amber} dot={0.06} />
      {fig.rate && <FigLabel3D fig={fig.rate} caption="degrees a second" at={[tip[0] + 1.2, 1.0, tip[2] + 0.6]} start={sweeping + 4} count={12} px={88} color={TECH.amber} />}
    </SeaStage>
  );
};
export default Drives;
