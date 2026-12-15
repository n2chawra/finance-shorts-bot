// Engines: "Under its skirt sit {fact1} engines. Coming home, only the middle ones fire, and {fact2} of them can swivel."
// Below the booster's lower body, the skirt and bells in view (medium on "base"). "Under": the booster slides in
// overhead; "skirt": the skirt turns to glass; "sit": the camera glides under the rings (close on "rings") and the
// inner ones glow; "engines": every engine lights, ring by ring, the count sign beside them; "coming": the outer ring
// goes dark; "middle": the middle thirteen glow blue; "fire": the camera glides back out (medium) as their flames light;
// "swivel": the thirteen tilt the flames side to side, the second count sign on them.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, TECH, type CamAnchor } from "../../three/index";
import { glideKeys, IllTag, k01, Pad } from "./props";

type Params = { fig?: { engines?: string; centre?: string } };
const Y = 12;

const Engines: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const under = m.at("under", 0);
  const skirt = m.at("skirt", 2);
  const sit = m.at("sit", 6);
  const engines = m.at("engines", 10);
  const coming = m.at("coming", 40);
  const home = m.at("home", 46);
  const only = m.at("only", 50);
  const middle = m.at("middle", 52);
  const fire = m.at("fire", 60);
  const them = m.at("them", 84);
  const swivel = m.at("swivel", 90);
  // the inner ring lights on "sit", then all 33 sweep on ring by ring from "engines"; the outer ring goes on a beat later
  const inner = Math.max(0.7 * k01(f, sit + 4, 10), k01(f, engines - 4, 8));
  const outer = k01(f, engines + 4, 10) * (1 - k01(f, coming, 14));
  const centre = Math.max(inner * (1 - 0.6 * k01(f, only, 8)), k01(f, middle, 8));
  const sway = 1.2 * (0.35 * k01(f, them, 10) + 0.65 * k01(f, swivel, 10)) * Math.sin((f - them) / 9);
  const A: Record<string, CamAnchor> = {
    base: { look: [0, Y - 0.3, 0], dir: [1, -0.3, 0.85], d: 15 },
    rings: { look: [0, Y + 0.3, 0], dir: [0.5, -0.8, 0.55], d: 15 },
  };
  return (
    <Freeze frame={f}>
      <Pad f={f} at={[1.2 * (1 - k01(f, under, 24, (t) => 1 - (1 - t) ** 3)), Y - 0.5 * k01(f, home, 40), 0]} tilt={0.025 * k01(f, home, 30)} close={0} see={k01(f, skirt, 14)}
        engines={f >= fire ? "centre" : "none"} plume={0.6 * k01(f, fire, 12)} gimbal={sway}
        centreLit={centre} outerLit={outer} hit={[sit, engines, middle, swivel]} overlay={<><IllTag /><SourceLine p={p} /></>} dof={0.25}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end)} seed="v1522-engines" />
        <Focus at={[0, Y, 0]} range={7} />
        {/* pad floodlight from below so the bells read under the skirt from the first frame */}
        <pointLight position={[1.5, Y - 4, 2.5]} intensity={160} distance={14} color="#cfe0ff" />
        {fig.engines && <FigLabel3D fig={fig.engines} caption="engines" at={[1.2, Y - 2.4, 1.3]} start={engines} count={20} end={middle} px={110} color={TECH.amber} />}
        {fig.centre && <FigLabel3D fig={fig.centre} caption="can swivel" at={[1.4, Y - 1.5, -1.0]} start={them} count={14} px={110} color={TECH.cyan} />}
      </Pad>
    </Freeze>
  );
};
export default Engines;
