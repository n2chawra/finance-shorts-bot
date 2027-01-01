// Hinge: "the outer part of each wing, swinging down on hinges as it closed on Mach {fact2}."
// From behind, above and outboard of the right wing, the whole outer panel and its hinge line in frame, the fuselage
// and the far wing beyond. "outer": the outer panel lights cyan along its surface; "swinging": it swings on down,
// steeply now; "hinges" (close): the joints along the hinge line glow gold, the panel pivoting about them; "Mach" (medium on
// the dial and wing): a Mach dial rises over the wing, its needle climbs to the top and the figure writes on.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, MachMeter3D, TECH, type CamAnchor } from "../../three/index";
import { glideKeys, IllTag, k01, Sky } from "./props";

type Params = { fig?: { mach?: string } };

const Hinge: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const outer = m.at("outer", 4);
  const swinging = m.at("swinging", 14);
  const hinges = m.at("hinges", 30);
  const closed = m.at("closed", 44);
  const mach = m.at("mach", 56);
  const droop = 0.5 + 0.5 * k01(f, swinging, Math.max(30, closed - swinging));
  const dial: [number, number, number] = [-4.6, 0.55, 3.5];
  const anchors: Record<string, CamAnchor> = {
    hinge: { look: [-4.6, -0.6, 2.6], dir: [-0.6, 0.55, 0.85], d: 13.5 },
    meter: { look: [-4.6, 0.1, 3.1], dir: [-0.6, 0.5, 0.85], d: 12 },
  };
  const rise = k01(f, mach - 14, 14, Easing.out(Easing.back(1.6)));
  return (
    <Freeze frame={f}>
      <Sky f={f} speed={2.2}
        plane={{ droop, tipLit: 0.75 * k01(f, outer, 8) * (1 - 0.5 * k01(f, hinges + 20, 20)), hingeLit: k01(f, hinges, 8), burn: 0.8, trail: 0.5 }} hit={[outer, hinges]}
        overlay={<><IllTag /><SourceLine p={p} /></>}>
        <Camera3D keys={glideKeys(p, m.at, anchors, m.end, 30)} seed="v0121-hinge" />
        <Focus at={f < closed ? anchors.hinge!.look : anchors.meter!.look} range={12} />
        {/* the Mach dial rises over the wing, facing the camera */}
        <group position={[dial[0], dial[1] - 0.6 * (1 - rise), dial[2]]} rotation-y={-0.6} scale={0.55 * Math.max(0.001, rise)}>
          <MachMeter3D k={k01(f, mach - 10, 22)} lit={k01(f, mach, 6)} />
        </group>
        {fig.mach && <FigLabel3D fig={fig.mach} caption="MACH" at={[dial[0], dial[1] + 0.95, dial[2]]} start={mach} count={12} px={96} color={TECH.amber} />}
      </Sky>
    </Freeze>
  );
};
export default Hinge;
