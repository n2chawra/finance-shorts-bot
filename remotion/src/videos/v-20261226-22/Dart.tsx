// Dart: "from {fact1} degrees, wide open, to {fact2}, a dart, and no one in the cockpit picks the angle."
// Straight above the jet over the sea, a protractor arc on the left wing's pivot. "from": the wings swing out wide and
// the arc's track lies round the left wing; "degrees": the first angle's figure lands on the arc at its start; "open":
// the wings settle wide, the jet a broad cross, the start spoke flashing; "dart" (medium): the wings sweep back along
// the arc to the second angle, the arc lighting behind the tip, the jet an arrowhead, the second figure lands at the
// arc's end; "cockpit" (close on the canopy): the two crew sit still under a "?" as the swept jet flies on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, Label3D, TECH, type V3 } from "../../three/index";
import { SweepDial } from "../../three/Tomcat";
import { A, camKeys, IllTag, Jet, k01, lerp, pulse, SeaStage, TOMCAT, tomcatPoint, travel } from "./props";

type Params = { fig?: { open?: string; swept?: string } };

const R = 7.8, Y = 0.4;
/** a point on the left wing's arc at sweep angle a (degrees), radius r */
const onArc = (a: number, r = R): V3 => [TOMCAT.pivot[0] - r * Math.sin((a * Math.PI) / 180), Y, -(TOMCAT.pivot[2] + r * Math.cos((a * Math.PI) / 180))];

const Dart: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const from = m.at("from", 0);
  const degrees = m.at("degrees", 17);
  const open = m.at("open", 34);
  const dart = m.at("dart", 76);
  const cockpit = m.at("cockpit", 126);
  const out = k01(f, from, 16, (t) => 1 - Math.pow(1 - t, 3));
  const back = k01(f, dart - 4, 34);
  const sweep = lerp(lerp(68, 20, out), 68, back) + 0.8 * Math.sin((f - open) / 4) * Math.exp(-Math.max(0, f - open) / 10) * (f > open ? 1 : 0);
  const k = (sweep - 20) / 48;
  return (
    <SeaStage f={f} s={travel(f + 300, 2.2)} overlay={<><IllTag /><SourceLine p={p} y={250} /></>}>
      <Camera3D keys={camKeys(p)} seed="v2622-dart" />
      <Focus at={[-3, 0, 0]} range={30} />
      <Jet f={f} sweep={sweep} burn={0.7} gear={0} hit={[open, dart, cockpit]} />
      <group position={[TOMCAT.pivot[0], Y, -TOMCAT.pivot[2]]}>
        <SweepDial r={R} from={20} to={68} k={k} side={-1} w={0.62} lit={0.8 + 0.4 * pulse(f, open + 3, 8)} track={f >= from} />
      </group>
      {fig.open && <FigLabel3D fig={fig.open} caption="degrees" at={onArc(20, R - 2.2)} start={degrees} count={10} end={cockpit} px={84} color={TECH.cyan} />}
      {fig.swept && <FigLabel3D fig={fig.swept} caption="degrees" at={onArc(68, R - 1.6)} start={dart + 26} count={12} px={84} color={TECH.amber} />}
      <Label3D at={tomcatPoint("canopy")} offset={[-2.2, 1.6, -2.6]} text="?" sub="who picks?" start={cockpit} px={96} color={TECH.amber} dot={0.12} />
    </SeaStage>
  );
};
export default Dart;
