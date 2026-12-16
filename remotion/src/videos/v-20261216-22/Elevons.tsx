// Elevons: "Most jets fix that with a tail wing. Concorde has none, only hinged edges on its wing, and holding them bent
// at Mach {fact3} adds drag that burns the fuel it needs to cross the Atlantic."
// The rear view (from behind the tail and above: the fin, the delta wing's back edge across the frame). "jets": a
// normal jet's tailplane fades in behind the fin as a glowing ghost; "fix": its edge lights; "tail": it tilts and the
// nose lifts; "Concorde": it flickers; "none": it is gone, the bare fin alone; "hinged": hinge lines glow along the wing's
// back edge; "edges": the camera pushes in on them as the elevons light; "holding"/"bent": they swing up and hold;
// "drag": back to the whole plane as red drag streaks pour off them, the Mach figure beside it; "burns": the streaks
// thicken; "needs": the skin goes see-through and the front tanks drain.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CONC, FigLabel3D, Focus, Label3D, TECH, type CamKey } from "../../three/index";
import { IllTag, k01, pose, pulse, REAR, Sky } from "./props";

type Params = { fig?: { mach?: string } };

const Elevons: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const jets = m.at("jets", 18);
  const fix = m.at("fix", 28);
  const tail = m.at("tail", 48);
  const conc = m.at("concorde", 78);
  const none = m.at("none", 100);
  const hinged = m.at("hinged", 126);
  const edges = m.at("flaps", 138);
  const holding = m.at("holding", 177);
  const bent = m.at("bent", 195);
  const drag = m.at("drag", 230);
  const burns = m.at("burns", 247);
  const needs = m.at("needs", 274);
  const flicker = conc <= f && f < none ? 0.55 + 0.45 * Math.cos((f - conc) * 1.3) : 1;
  const ghost = k01(f, jets, 12) * (1 - k01(f, none, 12)) * flicker;
  const fov = 38;
  const E = pose([CONC.elevonX - 0.2, -0.3, 1.2], REAR.dir, REAR.d * 0.5);
  const keys: CamKey[] = [
    { f: 0, ...pose(REAR.look, REAR.dir, REAR.d), fov },
    { f: edges - 4, ...pose(REAR.look, REAR.dir, REAR.d), fov },
    { f: edges + 30, ...E, fov },
    { f: drag - 6, ...E, fov },
    { f: drag + 30, ...pose(REAR.look, REAR.dir, REAR.d), fov },
  ];
  const up = 0.35 * k01(f, holding, 12) + 0.65 * k01(f, bent, 14);
  return (
    <Freeze frame={f}>
      <Sky f={f} hit={[jets, tail, none, edges, bent, drag]} high speed={1.6}
        pitch={-0.02 + 0.05 * k01(f, tail, 14) * (1 - k01(f, none, 14)) + 0.03 * k01(f, bent, 16)}
        plane={{ ghostTail: ghost, ghostTilt: 0.1 * k01(f, fix, 8) + 0.2 * k01(f, tail, 12), elevonLit: Math.max(0.5 * k01(f, hinged, 6) * (1 - k01(f, edges, 6)), k01(f, edges, 8) * (0.8 + 0.2 * pulse(f, bent + 6, 8))),
          elevon: up, drag: k01(f, drag, 10) * (0.8 + 0.6 * k01(f, burns, 12)),
          see: k01(f, needs, 12), front: 0.95 - 0.45 * k01(f, needs, Math.max(20, m.end - needs)), rear: 0.08, shock: 0.35, burn: 1 }}
        overlay={<IllTag />}>
        <Camera3D keys={keys} seed="v1622-elevons" />
        <Focus at={[CONC.elevonX, 0, 0.8]} range={10} />
        <Label3D at={[-5.0, 0.3, -1.4]} offset={[0, 0.4, -1.6]} text="TAILPLANE" start={jets + 6} end={none + 4} px={56} color={TECH.cyan} />
        <Label3D at={[CONC.elevonX - 0.2, -0.1, 1.5]} offset={[1.4, 0.6, 0.2]} text="ELEVONS" start={edges + 4} end={drag} px={56} color="#ffe08a" />
        {fig.mach && <FigLabel3D fig={fig.mach} caption="Mach" at={[-2.4, 0.4, 2.8]} start={drag} count={0} px={96} color={TECH.white} />}
      </Sky>
    </Freeze>
  );
};
export default Elevons;
