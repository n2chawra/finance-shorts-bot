// Steady: "आम धूपघड़ी पर घंटे छोटे-बड़े होते हैं, यहाँ परछाई हर घंटे बराबर चलती है।"
// "आम": looking down on the brass garden dial on its pedestal, the sun in time-lapse; "छोटे-बड़े": as the style's shadow
// sweeps across the hour lines, each hour it has crossed fills with a gold or amber wedge: wide in the early morning,
// thin near noon, the gaps plainly unequal; "परछाई": cut to the giant quadrant, seen from beside its centre: the edge
// sweeps the curved scale; "बराबर": each hour it crosses fills with the same gold and amber bands, every one the same.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { BrassSundial, CamNow, camPath, C0, k01, motion, SamratYantra, scaleAt, thOf, World } from "./props";
import { ArcTrail, box, DIAL, DialGaps, EdgeBead, haFor } from "./shots";

const HR = Math.PI / 12;

const Steady: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const aam = m.at("आम", 11);
  const chhote = m.at("छोटे-बड़े", 43);
  const parchhai = m.at("परछाई", 82);
  const barabar = m.at("बराबर", 105);
  const giant = f >= parchhai - 4;
  // fast motion: on the brass dial the sun runs from early morning to past noon; on the giant scale it starts again
  const ha = giant ? -1.33 + 0.014 * (f - parchhai + 4) : -1.5 + 0.026 * Math.max(0, f - aam + 6);
  const dt: [number, number, number] = [DIAL[0], DIAL[1] + 1.0, DIAL[2] + 0.03];
  const from: [number, number, number] = [C0[0] - 3.6, C0[1] + 1.2, C0[2] + 1.5];
  const pose = giant
    ? camPath(f, [
      { at: 0, pos: from, look: scaleAt(-1, 0.62), fov: 64 },
      { at: barabar - 10, pos: [from[0] - 0.4, from[1] + 0.6, from[2] + 0.6], look: scaleAt(-1, 0.7), fov: 70, glide: 34 },
    ], 22, 0.02, 143)
    : camPath(f, [
      { at: 0, pos: [dt[0] + 0.55, dt[1] + 0.8, dt[2] + 0.75], look: dt, fov: 42 },
      { at: aam, pos: [dt[0] + 0.05, dt[1] + 1.0, dt[2] + 0.4], look: [dt[0], dt[1], dt[2] - 0.03], fov: 42, glide: 36 },
    ], 22, 0.03, 143);
  // brass dial: the gap the shadow is in, and how far through it
  const cur = (ha + Math.PI / 2) / HR;
  const gap = (i: number) => (giant ? 0 : k01(f, chhote - 10, 6) * Math.min(1, Math.max(0, (cur - i) * 1.3)));
  const thNow = thOf(ha);
  return (
    <World f={f} look={pose.look} ha={giant ? haFor(Math.PI / 2 - Math.abs(ha)) : ha} shadowBox={giant ? 30 : box(pose)} shadowAt={pose.look}>
      <CamNow pose={pose} />
      <SamratYantra />
      <BrassSundial at={DIAL} />
      {!giant && <DialGaps at={DIAL} k={gap} />}
      {giant && [1, 2, 3, 4, 5].map((k) => {
        const a = k * HR, b = (k + 1) * HR;
        if (thNow <= a) return null;
        return <ArcTrail key={k} th0={a} th1={Math.min(b, thNow)} k={0.88 * k01(f, parchhai - 2, 8)} col={k % 2 ? "#ffb000" : "#ff5a1e"} s={0.8} lift={0.01} />;
      })}
      <EdgeBead th={thNow} f={f} hit={barabar} s={0.16} k={giant ? 1 : 0} />
    </World>
  );
};
export default Steady;
