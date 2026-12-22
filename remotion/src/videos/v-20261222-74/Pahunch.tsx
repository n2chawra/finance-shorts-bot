// Pahunch: "पास खड़े हो, तो परछाईं आँखों के सामने सरकती है।"
// A visitor steps up close on the walkway beside the giant scale (on "पास") and lays his palm flat on the marble in the
// shade; "परछाईं": the camera comes in over the stone to the straight shadow edge lying across the marks just ahead of
// his fingers; "आँखों": he bends his face down to it; "सरकती": the edge slides on toward him, the marks it uncovers
// flashing one after another, until the sunlight reaches his hand.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { ShadeOverlay, Punch, Cam, camAt, edgeTh, EdgeTicks, haEdge, Hand, handElbow, k01, motion, polar, SamratYantra, scaleAt, scaleFrame, SY, Visitor, World } from "./props";

type V = [number, number, number];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const STEPW = Math.PI / 2 / 44;
const TILT = 0.75;

const Pahunch: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pas = m.at("पास", 9);
  const par = m.at("परछाईं", 37);
  const aankh = m.at("आँखों", 48);
  const sar = m.at("सरकती", 69);
  const thV = (Math.floor((edgeTh(-0.9) + 0.03) / STEPW) + 0.5) * STEPW;
  const fr = scaleFrame(thV);
  // he stands on the lower walkway step (the band's south side), facing up the band
  const top = scaleAt(-1, thV, SY.R + 0.1, -1.75)[1];
  const base = scaleAt(-1, thV, SY.R + 0.1, -1.52);
  const at: V = [base[0], top, base[2]];
  const feet: [V, V] = [[base[0] - 0.12, top + 0.06, base[2] + 0.02], [base[0] + 0.12, top + 0.06, base[2] - 0.06]];
  const fwd = polar;
  const yaw = Math.atan2(-fwd[2], fwd[0] === 0 ? 1e-6 : fwd[0]);
  // his right palm on the marble just above the band's lower edge, fingers pointing up the band
  const palm = scaleAt(-1, thV - 0.004, SY.R, -0.86);
  const lay = k01(f, pas - 2, 16);
  const lift = 0.18 * (1 - lay);
  const elbow = handElbow(palm, fr.n, polar, 1.05, TILT, lift);
  const head: V = [at[0], top + 1.45, at[2]];
  const mid = (k: number): V => [palm[0] + (head[0] - palm[0]) * k, palm[1] + (head[1] - palm[1]) * k, palm[2] + (head[2] - palm[2]) * k];
  const tipTh = thV - 0.004 - 0.005;
  const e = tipTh - 0.04 + 0.05 * k01(f, 0, m.end + 4);
  const ha = haEdge(e);
  const lean = 0.25 + 0.35 * k01(f, aankh - 6, 16);
  const pose = camAt(f, [
    { at: 0, pos: add(scaleAt(-1, thV - 0.09, SY.R - 1.4, 0.7), [0, 0.6, 0]), look: mid(0.55), fov: 50 },
    { at: pas, pos: add(scaleAt(-1, thV - 0.085, SY.R - 1.35, 0.65), [0, 0.55, 0]), look: mid(0.55), fov: 50 },
    { at: par - 6, pos: add(scaleAt(-1, thV - 0.05, SY.R - 0.95, 0.2), [0, 0.35, 0]), look: mid(0.35), fov: 48 },
    { at: aankh + 2, pos: scaleAt(-1, thV - 0.045, SY.R - 0.8, -0.2), look: mid(0.3), fov: 54 },
  ], 24);
  return (
    <World f={f} look={pose.look} ha={ha} shadowBox={5} contrast={0.3}>
      <Cam pose={pose} />
      <Punch f={f} hit={sar} at={pose.look} amt={0.002}><SamratYantra /></Punch>
      <ShadeOverlay edge={edgeTh(ha)} k={0.9} />
      <Visitor at={at} yaw={yaw} feet={feet} lean={lean} look={scaleAt(-1, e, SY.R, -0.6)} who={0}
        hands={[palm, scaleAt(-1, thV + 0.025, SY.R - 0.05, -1.08)]} elbows={[elbow, null]} blink={f > 60 && f < 64 ? 1 : 0} />
      <Hand at={palm} n={fr.n} along={polar} s={1.05} lift={lift} curl={0.6 * (1 - lay)} sleeve="#2f6f73" tilt={TILT} />
      <EdgeTicks edge={e} k={k01(f, par - 4, 10)} span={0.02} />
    </World>
  );
};
export default Pahunch;
