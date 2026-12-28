// Trace: "Flip the switch and it lights before you blink, so what got here that fast?"
// Same bedroom: "flip" the hand pushes the toggle up; "lights" the lamp comes on and the room warms over a few frames;
// "blink" the viewer's own eyelids sweep shut and open over a room that is already lit; "what" the camera eases in on the
// cable as a yellow push races down it past the ringed electron, which stays rocking on its spot; "fast" the push runs again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { BSW, Bedroom, CAB, Hand, Pulse, RING, cabDot, cam } from "./props";

const Trace: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const flip = m.at("flip", 4), sw = m.at("switch", 14), li = m.at("lights", 26), bl = m.at("blink", 44), what = m.at("what", 56), fast = m.at("fast", 76);
  const [rx, ry] = cabDot(RING);
  const on = m.lerp([li - 4, li + 10], [0, 1]);
  const run = (a: number) => m.lerp([a, a + 16], [0, 1]);
  const p1 = run(what), p2 = run(fast);
  const pu = p2 > 0 && p2 < 1 ? p2 : p1;
  const live = pu > 0 && pu < 1;
  const c = cam(m, [{ f: 0, z: 1.04, cx: 530, cy: 800 }, { f: what - 6, z: 1.22, cx: rx + 80, cy: ry + 120 }], 30);
  const lid = m.pulse(bl + 5, 5);
  return (
    <Stage p={p} bg="#36416a">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Bedroom t={f} lamp={on} sw={m.lerp([sw - 2, sw + 4], [0, 1])} amp={7} wave={live ? pu : -1} waveK={live ? 1 : 0}>
          <Hand x={BSW[0] + 30} y={BSW[1] - 24 * m.lerp([flip, sw], [0, 1])} k={0.8 + 0.2 * m.lerp([flip, sw], [0, 1])} />
          {live ? <Pulse x={CAB.x} y={CAB.y0 + CAB.len * pu} r={26} /> : null}
          <Alive x={rx} y={ry} hit={what + 8} ring="#ffffff" ringR={48}><circle cx={rx + 7 * Math.sin(f / 2.2)} cy={ry} r={44} fill="none" stroke="#ffffff" strokeWidth={6} /></Alive>
        </Bedroom>
      </View>
      {lid > 0 ? (
        <g>
          <path d={`M-20,-20 H1100 V${960 * lid - 40} Q540,${960 * lid + 60} -20,${960 * lid - 40} Z`} fill="#1a1426" />
          <path d={`M-20,1940 H1100 V${1920 - 960 * lid + 40} Q540,${1920 - 960 * lid - 60} -20,${1920 - 960 * lid + 40} Z`} fill="#1a1426" />
        </g>
      ) : null}
    </Stage>
  );
};
export default Trace;
