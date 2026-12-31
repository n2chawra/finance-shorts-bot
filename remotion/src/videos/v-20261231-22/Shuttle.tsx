// Shuttle: "And the Super Hornet? Its nose wheel is hooked to that shuttle, so it rides along."
// The slot from above and below at once: the deck plates there still clear, the shuttle's tow block standing out of
// the slot under the jet's nose, the blue band glowing in the trough below it. "Hornet": the launch bar on the jet's
// nose leg starts swinging down. "nose": the bar comes down in front of the nose wheel, glowing. "hooked": it drops over
// the shuttle's tow block with a jolt and a flash. "shuttle": the shuttle tugs forward on the wave, the nose leg
// squats under the pull. "rides": the whole jet races down the deck with the blue wave running under it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { Crew } from "./Hook";
import { camKeys, EMALS, Flash, IllTag, J0, Jet, JET_A, k01, NightDeck, pulse, runX, shuttleAt } from "./props";

const A: Record<string, CamAnchor> = {
  bar: { look: [6.1, 0.05, 0], dir: [0.5, 0.42, -0.76], d: 7.5 },
  shuttle: { look: [6.5, -0.5, 0], dir: [0.36, 0.5, -0.79], d: 10 },
  jet: JET_A.jet!,
  /** pulled back high beside the jet: the whole Hornet riding down the deck on the shuttle, the band under it */
  ride: { look: [4, 0.3, 0], dir: [0.5, 0.55, -0.67], d: 15 },
};

const Shuttle: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hornet = m.at("hornet", 18);
  const nose = m.at("nose", 30);
  const hooked = m.at("hooked", 46);
  const shuttle = m.at("shuttle", 62);
  const rides = m.at("rides", 84);
  const tug = 0.35 * k01(f, shuttle, 8);
  const X = f < rides ? J0 + tug : runX(f - rides) + tug;
  const S = shuttleAt(X);
  const bar = 0.6 * k01(f, hornet, 12) + 0.4 * k01(f, hooked - 2, 4);
  const squat = k01(f, shuttle, 6);
  return (
    <NightDeck f={f} X={X} overlay={<><IllTag /><Flash k={0.35 * pulse(f, hooked, 4)} color="255,220,150" /></>}
      deck={{ tracks: [{ z: 0, head: S + 2.5, band: 8, shuttle: S, field: 0.5 + 0.4 * squat, see: 1, seeX: [EMALS.x0 - 4, EMALS.x1 + 2], lamps: 0.4, hit: [hooked, shuttle] }] }}
      under={<Crew f={f} crouch={1} point={1} near={false} />}>
      <Camera3D keys={camKeys(p, A)} seed="v3122-shuttle" drift={0.004} />
      <Focus at={f < rides ? A.bar!.look : A.ride!.look} range={f < rides ? 4 : 18} />
      <Jet f={f} burn={1} bar={bar} barLit={0.6 * k01(f, nose, 6) * (1 - k01(f, hooked + 6, 10)) + pulse(f, hooked, 8)} x={0.18} dy={-0.08 - 0.08 * squat} pitch={-0.015 - 0.02 * squat}
        hit={[hooked, shuttle]} wheelSpin={-Math.max(0, f - rides) * 0.4} />
    </NightDeck>
  );
};
export default Shuttle;
