// Land: "ऐसी गोलियाँ {fact2} फ़ीट हर सेकंड से भी तेज़ लौट सकती हैं।"
// A family's rooftop at the town's edge: "ऐसी": the red streak comes down out of the sky toward the roof; "फ़ीट": the
// speed board on the roof's lamp post lights and counts up to the figure; "सेकंड": the streak flashes past the board;
// "लौट": it punches into the water tank's lid with a flash, rings of dust and a jolt, nobody standing there. The camera
// makes one move: from the wide roof to the board beside the tank, so the figure and the strike share a frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { AirRing, MuzzleFlash, ROOF, Trail } from "../../three/daylight/baraat";
import type { V3 } from "../../three/daylight/stage";
import { camFlow, k01, Roof } from "./props";

type Params = { fig?: { speed?: string } };

const Land: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig?.speed ?? "";
  const such = m.at("ऐसी", 2);
  const feet = m.at("फ़ीट", 20);
  const sec = m.at("सेकंड", 34);
  const back = m.at("लौट", 48);
  // the streak's head: from high over the far side down onto the tank top, speeding up all the way, arriving on "लौट"
  const u = Math.pow(k01(f, such - 6, Math.max(12, back - such + 6)), 1.7);
  const start: V3 = [-4, 13.5, -5];
  const end = ROOF.tankTop;
  const head: V3 = [start[0] + (end[0] - start[0]) * u, start[1] + (end[1] - start[1]) * u, start[2] + (end[2] - start[2]) * u];
  const dir: V3 = [end[0] - start[0], end[1] - start[1], end[2] - start[2]];
  const L = Math.hypot(...dir);
  const nd: V3 = [dir[0] / L, dir[1] / L, dir[2] / L];
  const count = countText(fig, k01(f, feet - 4, Math.max(10, sec - feet + 8)));
  const flow = camFlow(f, [
    { at: 0, pos: [5.6, 4.0, 8.6], look: [-0.8, 5.4, -2.8], fov: 54 },
    // on "फ़ीट": one slow push to the lit board (left) and the tank (right) side by side, both in frame
    { at: feet - 4, pos: [0.2, 3.1, 6.8], look: [-0.15, 2.05, -0.8], fov: 52 },
  ], 34);
  // the strike jolts the camera, then it settles
  const j = f > back ? Math.exp(-(f - back) / 5) * Math.sin((f - back) * 1.9) * 0.06 : 0;
  const pose = { ...flow, pos: [flow.pos[0], flow.pos[1] + j, flow.pos[2] + j * 0.6] as V3 };
  const hit = f - back;
  return (
    <Roof f={f} pose={pose} text={count} unit="फ़ीट / सेकंड" board={k01(f, feet - 6, 8)} hit={hit}>
      {f < back + 1 && <Trail at={head} dir={nd} len={2 + 4 * u} width={0.1} hot={1} o={1} />}
      <MuzzleFlash at={[end[0], end[1] + 0.08, end[2]]} k={hit} s={1.4} />
      {hit >= 0 && hit < 26 && <AirRing at={[end[0], end[1] + 0.05, end[2]]} k={k01(f, back, 22)} r={0.7} color="#f0e2c8" />}
      {hit >= 0 && hit < 40 && <AirRing at={[end[0], end[1] + 0.05, end[2]]} k={k01(f, back + 5, 30)} r={1.1} color="#cbbca4" />}
    </Roof>
  );
};
export default Land;
