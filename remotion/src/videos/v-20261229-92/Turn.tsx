// Turn: "So do your own electrons race up to the lamp? No."
// Back in the bedroom, the cable cut open in the wall from the switch up to the ceiling and over to the lamp: "electrons"
// the camera eases onto the cable and its electrons, one ringed; "race" a ghost of it shoots up the cable, across the
// ceiling run toward the lamp, an arrow drawing on behind it; "lamp" the lamp end glows; "No" the ghost snaps back onto
// its own spot and a NO stamp slams over the arrow.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FlowArrow, Glow, INK, Stamp, Stage, View, motion } from "../../flat/kit";
import { BLAMP, Bedroom, CAB, RING, along, cabDot, cam } from "./props";

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const el = m.at("electrons", 4), ra = m.at("race", 18), la = m.at("lamp", 34), no = m.at("no", 50);
  const [rx, ry] = cabDot(RING);
  const route: [number, number][] = [[rx, ry], [CAB.x, 120], [BLAMP[0], 120], [BLAMP[0], BLAMP[1] - 110]];
  const c = cam(m, [{ f: 0, z: 1.0, cx: 560, cy: 820 }, { f: el, z: 1.12, cx: 560, cy: 640 }], 30);
  const out = m.lerp([ra, la + 6], [0, 1]);
  const back = m.lerp([no, no + 8], [0, 1], (x) => 1 - Math.pow(1 - x, 3));
  const [gx, gy] = along(route, out * (1 - back));
  return (
    <Stage p={p} bg="#36416a">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Bedroom t={f} amp={5} lamp={0.15}>
          <Glow x={BLAMP[0]} y={BLAMP[1] - 30} r={200} color="#ffe2a0" o={0.6 * m.lerp([la, la + 8], [0, 1]) * (1 - m.lerp([no, no + 10], [0, 1]))} />
          <FlowArrow from={[CAB.x + 110, ry]} to={[CAB.x + 110, 300]} k={m.lerp([ra, ra + 14], [0, 1])} color="#ffd23a" width={44} hit={no} out={no + 16} />
          {out * (1 - back) > 0.01 ? (
            <g>
              <circle cx={gx} cy={gy} r={22} fill="#ffd23a" stroke={INK} strokeWidth={4} strokeDasharray="7 5" opacity={0.9} />
              <line x1={gx - 10} y1={gy} x2={gx + 10} y2={gy} stroke={INK} strokeWidth={5} strokeLinecap="round" />
            </g>
          ) : null}
          <Stamp x={CAB.x + 230} y={620} text="NO" size={110} w={260} h={160} k={m.pop(no)} />
        </Bedroom>
      </View>
    </Stage>
  );
};
export default Turn;
