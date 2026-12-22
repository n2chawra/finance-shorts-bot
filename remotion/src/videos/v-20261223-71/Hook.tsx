// Hook: "जयपुर की ये सीढ़ी कहीं नहीं जाती, फिर घड़ी क्यों है?"
// Frame 0 flashes forward to the turn (story.json first_ten): the giant curved scale fills the frame, its cut lines
// racing past as the gnomon's shadow edge sweeps across them like a clock hand, a gold trail behind it. Then, on
// "सीढ़ी", the story starts at the foot of the staircase: low at the foot of the giant staircase, the camera rising with the steps toward the sky
// ("सीढ़ी"); "कहीं": it reaches the top, the stairs ending at the little pavilion and empty sky, nowhere to go; "घड़ी":
// it swings over the wall and down onto the curved scale, where the gnomon's shadow edge sweeps over the hour lines
// like a clock hand, each hour line it reaches flashing white and staying gold.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { C0, CamNow, camPath, edgeAt, k01, motion, SamratYantra, scaleAt, SY, thOf, World } from "./props";
import { ArcTrail, box, EdgeBead, STEPS_VIEW, haFor } from "./shots";

const HR = Math.PI / 12;

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sidhi = m.at("सीढ़ी", 37);
  const kahin = m.at("कहीं", 46);
  // the flash-forward ends just before "सीढ़ी"
  const FL = Math.max(18, sidhi - 6);
  if (f < FL) {
    const thF = 0.62 + 0.011 * f;
    const v = { pos: [C0[0] - 4.2, C0[1] + 0.6, C0[2] + 1.2] as [number, number, number], look: scaleAt(-1, 0.78), fov: 58 };
    const fp = camPath(f, [{ at: 0, ...v }], 8, 0.1, FL);
    return (
      <World f={f + 900} look={fp.look} ha={haFor(thF)} shadowBox={16} shadowAt={fp.look}>
        <CamNow pose={fp} />
        <SamratYantra />
        <ArcTrail th0={0.6} th1={thF} k={0.85} col="#ffb000" s={0.9} lift={0.03} />
        <EdgeBead th={thF} f={f} hit={0} s={0.2} />
      </World>
    );
  }
  const ghadi = m.at("घड़ी", 83);
  // the sun in time-lapse, speeding up once the scale is on screen
  const haF = (x: number) => -1.12 + 0.002 * x + 0.008 * Math.max(0, x - ghadi + 12);
  const ha = haF(f);
  const thNow = thOf(ha);
  const top = edgeAt(SY.H);
  const from: [number, number, number] = [C0[0] - 3.6, C0[1] + 1.4, C0[2] + 1.6];
  const sv = { pos: from, look: scaleAt(-1, 0.86), fov: 62 };
  const pose = camPath(f, [
    { at: FL, ...STEPS_VIEW },
    { at: FL, pos: [5.4, 9.5, edgeAt(9.5)[2] + 6.2], look: edgeAt(15), fov: 46, glide: Math.max(20, kahin - FL - 2) },
    { at: kahin - 8, pos: [6.2, top[1] + 2.6, top[2] + 9.5], look: [0, top[1] + 3.2, top[2] - 6], fov: 46, glide: 28 },
    { at: ghadi - 16, pos: sv.pos, look: sv.look, fov: sv.fov, glide: 30 },
  ], 22, 0.03, 126);
  const on = k01(f, ghadi - 10, 8);
  const th0 = thOf(haF(ghadi - 10));
  const flashAt = (th: number) => {
    if (th <= th0 || th > thNow) return 0;
    let x = ghadi - 10; while (x < f && thOf(haF(x)) < th) x++;
    return Math.exp(-(f - x) / 9);
  };
  return (
    <World f={f} look={pose.look} ha={haFor(Math.PI / 2 - Math.abs(ha))} shadowBox={f > kahin ? 30 : box(pose)} shadowAt={pose.look}>
      <CamNow pose={pose} />
      <SamratYantra />
      {/* the hour lines are the clock's numerals: each one lights gold as the shadow edge, the clock's hand, reaches it */}
      {[2, 3, 4, 5].map((h) => {
        const g = flashAt(h * HR);
        const lit = thNow >= h * HR && h * HR > th0;
        return (
          <React.Fragment key={h}>
            <ArcTrail th0={h * HR - 0.006} th1={h * HR + 0.006} k={on * (lit ? 1 : 0.35)} col={lit ? "#ffb000" : "#fff3d0"} s={1.0} lift={0.03} />
            {g > 0.02 && <ArcTrail th0={h * HR - 0.006 - 0.02 * g} th1={h * HR + 0.006 + 0.02 * g} k={0.8 * g} col="#ffffff" s={1.08} lift={0.04} />}
          </React.Fragment>
        );
      })}
      <EdgeBead th={thNow} f={f} hit={ghadi} s={0.18} k={on} />
    </World>
  );
};
export default Hook;
