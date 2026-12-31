// Dry: "Under its catapult, a row of coils lights up one after another,"
// The same bow, the same jet waiting at the catapult's start. "Under": the camera sinks low beside the slot under the
// jet's nose. "catapult": the deck plates over the catapult turn clear as glass, and under them a long row of dark
// copper coils lies in its trough, the shuttle at its start under the nose. "coils": close on the first coils, the
// copper catching the deck lights. "lights": the first coil flares blue. "another": the next and the next light, one
// after another, a blue band starting to run toward the bow.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { statorXs } from "../../three/Emals";
import { camKeys, EMALS, IllTag, J0, Jet, JET_A, k01, NightDeck, pulse, shuttleAt } from "./props";

const SH = shuttleAt(J0);
/** The first coil ahead of the shuttle's middle (index into the stator row) and its deck x. */
const XS = statorXs();
const I0 = XS.findIndex((x) => x > SH + 0.6);
const X0 = XS[I0] ?? SH + 1;
const W = (x: number) => x - J0; // deck x → world (the jet at the origin)

const A: Record<string, CamAnchor> = {
  slot: JET_A.slot!,
  /** low beside the slot under the nose */
  sink: { look: [5.6, 0.5, 0], dir: [0.55, 0.28, -0.79], d: 9 },
  /** the first coils, from behind and above, looking down the clear plates along the row toward the bow */
  coils: { look: [W(X0) + 2.2, -1.15, 0], dir: [-0.62, 0.6, -0.5], d: 9 },
  /** the row running toward the bow (the same line of sight, pulled back) */
  row: { look: [W(X0) + 6, -1.2, 0], dir: [-0.66, 0.56, -0.5], d: 13 },
};

const Dry: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const under = m.at("under", 2);
  const catapult = m.at("catapult", 12);
  const lights = m.at("lights", 52);
  const another = m.at("another", 78);
  const see = k01(f, catapult, 12);
  // one coil after another from "lights" (a segment about every 8 frames, each one seen to flare), then the band
  // gathers speed from "another"
  const run = Math.max(0, f - lights) * 0.2 + Math.max(0, f - another) * Math.max(0, f - another) * 0.012;
  // segment by segment from the first coil ahead of the shuttle: each flares as it is reached and stays lit
  const reach = I0 + run / EMALS.seg;
  const pattern = f >= lights ? (i: number) => { const d = reach - i; return i < I0 || d < 0 ? 0 : d < 1 ? d : 1 - 0.3 * Math.min(1, (d - 1) / 6); } : undefined;
  return (
    <NightDeck f={f} X={J0} overlay={<IllTag />}
      deck={{ tracks: [{ z: 0, pattern, shuttle: SH, see, seeX: [EMALS.x0 - 4, EMALS.x0 + 40], pick: I0, pickK: 1.2 * pulse(f, lights, 10), field: 0.3 * k01(f, another, 10), lamps: 0.8 - 0.5 * see, hit: [lights] }] }}
      >
      <Camera3D keys={camKeys(p, A)} seed="v3122-dry" drift={0.004} />
      <Focus at={f < catapult ? A.sink!.look : f < another ? A.coils!.look : A.row!.look} range={f < catapult ? 10 : 9} />
      <Jet f={f} burn={1} bar={0} x={0.18} dy={-0.08} pitch={-0.015} hit={[under]} />
    </NightDeck>
  );
};
export default Dry;
